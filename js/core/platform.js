'use strict';
/* ═══════════ V3. 平台流程：和 CaveDuck 一樣用 DOMPurify 3.4.17 ＋ marked（breaks 開啟、GFM），照各頁面的處理順序 ═══════════ */
const CD_INFO_TAGS=['a','b','p','i','span','br','hr','strong','em','img','div'];
const CD_MD_TAGS=['h1','h2','h3','h4','h5','h6','ul','ol','li','blockquote','code','pre','del','table','thead','tbody','tr','th','td'];
const CD_CHAT_FORBID=['a','img','style'];
const CD_WIDGET_TAGS=['div','span','p','br','hr','section','article','header','footer','nav','aside','figure','figcaption',
  'h1','h2','h3','h4','h5','h6','strong','em','b','i','u','s','small','sub','sup','mark',
  'ul','ol','li','table','thead','tbody','tfoot','tr','th','td','blockquote','pre','code','dl','dt','dd','details','summary'];
/* DOMPurify 刪掉這些標籤時，裡面的內容也一起刪（DOMPurify 預設 FORBID_CONTENTS） */
const CD_FORBID_CONTENTS=new Set(['annotation-xml','audio','colgroup','desc','foreignobject','head','iframe','math','mi','mn','mo','ms','mtext','noembed','noframes','noscript','plaintext','script','style','svg','template','thead','title','video','xmp']);
/* 角色介面直接寫會被刪、但可以用 Markdown 寫出來的標籤 */
const CD_MD_ONLY=new Set(CD_MD_TAGS);

function cdEsc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }
/* 平台的 Markdown 圖片：<img class="cursor-pointer" src alt title> */
const cdMdRenderer=new marked.Renderer();
cdMdRenderer.image=function(t){ return '<img class="cursor-pointer" src="'+cdEsc(t.href)+'" alt="'+cdEsc(t.text||'')+'"'+(t.title?' title="'+cdEsc(t.title)+'"':'')+'>'; };
marked.use({breaks:true,renderer:cdMdRenderer});

/* 排版室用來對應「預覽元素 ↔ code」的記號，過濾時一律保留（平台沒有這個屬性，不影響結果） */
let cdKeepMarks=false;
DOMPurify.addHook('uponSanitizeAttribute',(node,data)=>{
  if(cdKeepMarks&&(data.attrName==='data-cdbuid'||data.attrName==='data-cdbvar')) data.forceKeepAttr=true;
});
/* CaveDuck 的過濾函式：結果裡有換行時，把「標籤裡面」的換行換成空格（文字裡的換行不動） */
function cdTagNewlines(h){
  if(h.indexOf('\n')<0) return h;
  let out='',i=0;
  while(i<h.length){
    const lt=h.indexOf('<',i);
    if(lt<0){ out+=h.slice(i); break; }
    out+=h.slice(i,lt);
    let j=lt+1,q=null;
    for(;j<h.length;j++){ const c=h[j]; if(q){ if(c===q) q=null; } else if(c==='"'||c==="'") q=c; else if(c==='>') break; }
    out+=h.slice(lt,j+1).replace(/\n/g,' ');
    i=j+1;
  }
  return out;
}
function cdPurify(html,cfg,rep){
  const out=cdTagNewlines(DOMPurify.sanitize(html,cfg));
  if(rep){
    const gone=new Set(DOMPurify.removed.filter(r=>r.element).map(r=>r.element));
    for(const r of DOMPurify.removed){
      if(r.element&&r.element.nodeType===1){ const t=r.element.nodeName.toLowerCase(); if(t!=='body'&&t!=='html') rep.tags[t]=(rep.tags[t]||0)+1; }
      else if(r.attribute&&r.from&&!gone.has(r.from)){ const k=r.from.nodeName.toLowerCase()+'['+r.attribute.name+']'; if(r.attribute.name!=='data-cdbuid') rep.attrs[k]=(rep.attrs[k]||0)+1; }
    }
  }
  return out;
}

/* 角色介面：YouTube 嵌入（平台唯一允許的 iframe，最多 4 個） */
const CD_YT=/^https?:\/\/(?:www\.)?(?:youtube|youtube-nocookie)\.com\/embed\/([\w-]{11})/i;
function cdWithEmbeds(text,fn){
  const embeds=[];
  let t=text.replace(/CDKEMBED(\d+)CDKEND/g,'').replace(/<iframe\b[\s\S]*?<\/iframe>/gi,m=>{
    if(embeds.length>=4) return '';
    const tag=(m.match(/<iframe\b[^>]*>/i)||[''])[0];
    const src=((tag.match(/[\s"']src\s*=\s*["']([^"']+)["']/i)||[])[1])||'';
    const id=(src.match(CD_YT)||[])[1]; if(!id) return '';
    embeds.push('<iframe class="aspect-video rounded-lg w-full max-w-2xl" src="https://www.youtube-nocookie.com/embed/'+id+'?playsinline=1&amp;rel=0" title="YouTube video player" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>');
    return 'CDKEMBED'+(embeds.length-1)+'CDKEND';
  });
  t=fn(t);
  return t.replace(/CDKEMBED(\d+)CDKEND/g,(m,i)=>embeds[+i]||'');
}
/* {{char}}／{{user}} → 平台的名字顏色（排版室裡名字照原樣顯示） */
function cdColorize(h,mark){
  const v=(cls,m)=>'<span class="'+cls+'"'+(mark?' data-cdbvar="'+m+'"':'')+'>'+m+'</span>';
  return h.replace(/\{\{\s*char\s*\}\}/g,m=>v('text-char-name',m)).replace(/\{\{\s*user\s*\}\}/g,m=>v('text-asker-name',m));
}
function cdWidgetStyle(css){
  return css.replace(/url\s*\([^)]*\)/gi,'').replace(/expression\s*\([^)]*\)/gi,'').replace(/-moz-binding\s*:[^;]*/gi,'').replace(/@import\b[^;]*/gi,'');
}

/* ── 聊天室：先把訊息切成片段，每段各自過濾（2026-12-25 照平台程式的規則寫，並和平台的函式逐項比對過）──
   ``` 或 ~~~ 包起來＝Markdown 片段，裡面照原樣；" 開關台詞、* 開關敘述；沒包起來的換行一律變成 <br> */
const CD_TAG_RE=/<\/?[A-Za-z][A-Za-z0-9-]*(?=[\s/>])(?:[^"'<>]|"[^"]*"|'[^']*')*>/y;
const CD_INVIS='[\\u00ad\\u034f\\u061c\\u180e\\u200b-\\u200f\\u202a-\\u202e\\u2060-\\u2069\\ufeff]';
const CD_INV_A=new RegExp(CD_INVIS+'+(<br>)','g'), CD_INV_B=new RegExp('(<br>)'+CD_INVIS+'+','g'), CD_INV_ALL=new RegExp('^'+CD_INVIS+'+$');
function cdChatSegments(text){
  text=text.replace(/:[\w\-_]+:/g,'');
  const out=[], stack=[]; let buf='', cur={state:'',type:'dialogue'}, i=0;
  const MARK={'*':{state:'*',type:'description'},'"':{state:'"',type:'dialogue'},'```':{state:'md',type:'markdown'},'~~~':{state:'md',type:'markdown'}};
  const flush=()=>{ if(buf){ out.push({text:buf,type:cur.type}); buf=''; } };
  while(i<text.length){
    if(text[i]==='<'){ CD_TAG_RE.lastIndex=i; const m=CD_TAG_RE.exec(text); if(m){ buf+=m[0]; i+=m[0].length; continue; } }
    const t3=text.substr(i,3), tk=(t3==='```'||t3==='~~~')?t3:(text.substr(i,2)==='**'?'**':text[i]);
    i+=tk.length;
    const mk=MARK[tk];
    if(!mk||(mk.state!=='md'&&cur.state==='md')){ buf+=tk; continue; }
    flush();
    if(mk.state===cur.state) cur=stack.pop(); else{ stack.push(cur); cur=mk; }
  }
  flush();
  return out.map(x=>x.type==='markdown'?x:{type:x.type,text:x.text.replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>').replace(/\*\*/g,'').replace(/\r?\n/g,'<br>').replace(CD_INV_A,'$1').replace(CD_INV_B,'$1')})
    .filter(x=>!CD_INV_ALL.test(x.text));
}
function cdChatHTML(text,rep){
  const cfg={FORBID_TAGS:CD_CHAT_FORBID};
  return cdChatSegments(text.replace(/<!--[\s\S]*?-->/g,'')).map(x=>{
    if(x.type!=='markdown') return '<span class="cd-seg cd-'+x.type+'">'+cdPurify(x.text,cfg,rep)+'</span>';
    const t=x.text.replace(/^html/,'').replace(/(>)\n\s*(<)/g,'$1\n$2');
    return '<article class="cd-seg cd-md">'+marked.parse(cdPurify(t,cfg,rep))+'</article>';
  }).join('');
}

/* ── 創作者介面（個人簡介、貼文的 HTML 分頁）：平台不用 DOMPurify，是自己的轉換器 ── */
const CD_CREATOR_TAGS=['p','div','h1','h2','h3','h4','h5','h6','blockquote','ul','ol','li','pre','hr','table','thead','tbody','tfoot','tr','th','td','br','b','strong','i','em','u','s','strike','a','img','code','span','video'];
const CD_CREATOR_DROP=new Set(['script','style','noscript','template','textarea','iframe','object','embed','svg','math']);
const CD_CREATOR_CLASS=/^(?:(?:notice|language|hljs)-[a-z0-9_-]+|hljs|text-(?:left|right|center|start|end|justify)|font-(?:bold|semibold|normal)|italic|underline)$/;
const CD_CREATOR_ATTR={a:['href','title'],img:['src','alt','width','height'],ol:['start'],video:['src']};
function cdCreatorStyle(css){
  return splitDecls(css).filter(d=>{
    const i=d.indexOf(':'); if(i<1) return false;
    const p=d.slice(0,i).trim().toLowerCase(), v=d.slice(i+1);
    if(!/^(?:--[-\w\u0080-\uffff]+|-?[a-z][a-z0-9-]*)$/.test(p)||/^(?:behavior|-moz-binding)$/.test(p)) return false;
    return !/\b(?:url|src|image|(?:-webkit-)?image-set)\s*\(/i.test(v)&&!/\bexpression\s*\(/i.test(v)&&!/[\\\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(v);
  }).join(';');
}
function cdCreatorUrl(u,kind){
  u=(u||'').trim(); if(/[\u0000-\u001f\u007f]/.test(u)||/^\/\//.test(u)) return false;
  const m=/^([a-z][a-z0-9+.-]*):/i.exec(u);
  if(!m) return kind!=='video';
  return /^https?$/i.test(m[1])||(kind==='a'&&/^mailto$/i.test(m[1]));
}
function cdCreatorWalk(root,rep){
  const ok=new Set(CD_CREATOR_TAGS), hit=(o,k)=>{ if(rep) o[k]=(o[k]||0)+1; };
  (function walk(node){
    for(const c of [...node.childNodes]){
      if(c.nodeType===8){ c.remove(); continue; }
      if(c.nodeType!==1) continue;
      const t=c.localName;
      if(CD_CREATOR_DROP.has(t)){ hit(rep&&rep.tags,t); c.remove(); continue; }
      walk(c);
      if(!ok.has(t)){ hit(rep&&rep.tags,t); c.replaceWith(...c.childNodes); continue; }
      for(const a of [...c.attributes]){
        const n=a.name;
        if(cdKeepMarks&&(n==='data-cdbuid'||n==='data-cdbvar')) continue;
        if(n==='class'){ const k=a.value.split(/\s+/).filter(x=>CD_CREATOR_CLASS.test(x)); if(k.length) c.setAttribute(n,k.join(' ')); else c.removeAttribute(n); continue; }
        if(n==='style'){ const v=cdCreatorStyle(a.value); if(v) c.setAttribute(n,v); else c.removeAttribute(n); continue; }
        let good=(CD_CREATOR_ATTR[t]||[]).includes(n);
        if(good&&(n==='href'||n==='src')) good=cdCreatorUrl(a.value,t)||(t==='img'&&cdIsPlaceholder(a.value));
        if(good&&(n==='width'||n==='height'||n==='start')) good=/^\s*-?\d+\s*$/.test(a.value);
        if(!good){ c.removeAttribute(n); hit(rep&&rep.attrs,t+'['+n+']'); }
      }
      if(t==='video'){ c.setAttribute('controls',''); c.setAttribute('preload','metadata'); } // 平台用自己的播放器，這裡用瀏覽器內建的代替
    }
  })(root);
}
/* 排版室內建的示範圖（data: 圖）：平台會刪，但預覽要看得到位置 */
function cdIsPlaceholder(u){ return typeof PH_ALL!=='undefined'&&PH_ALL.includes(u)||(typeof isDemoImg==='function'&&isDemoImg(u)); }

/* 照目前頁面跑一次平台流程。src 可以是字串或 DOM（DocumentFragment）；回傳 HTML 字串。
   part＝部件縮圖：只過濾，不切段（插進訊息時會放在 ``` 裡面） */
function cdPlatformHTML(src,m,rep,mark,part){
  m=m||mode;
  let html;
  if(typeof src==='string'){ const t=document.createElement('template'); t.innerHTML=src; src=t.content; }
  const box=document.createElement('div'); box.appendChild(src.cloneNode(true));
  /* 小工具：style 裡的 {{變數}} 先換成示意值（平台會換成狀態值） */
  if(m==='widget') box.querySelectorAll('[style]').forEach(el=>{ const s=el.getAttribute('style'); if(s.indexOf('{{')>=0) el.setAttribute('style',s.replace(/\{\{[^{}]+\}\}/g,'60')); });
  html=box.innerHTML;
  cdKeepMarks=!!mark;
  try{
    if(m==='chat'){
      html=part?cdPurify(html,{FORBID_TAGS:CD_CHAT_FORBID},rep):cdChatHTML(typeof codeEl!=='undefined'&&/&gt;/.test(codeEl.value)?html:html.replace(/&gt;/g,'>'),rep);   // 瀏覽器會把 > 寫成 &gt;，還原成使用者寫的樣子
    }else if(m==='creator'){
      cdCreatorWalk(box,rep); html=box.innerHTML;
    }else if(m==='widget'){
      html=cdPurify(html,{ALLOWED_TAGS:CD_WIDGET_TAGS,ALLOWED_ATTR:['class','style'],ALLOW_DATA_ATTR:false},rep);
      html=html.replace(/style="([^"]*)"/gi,(x,css)=>'style="'+cdWidgetStyle(css)+'"');
    }else{
      html=cdWithEmbeds(html,t=>{
        const a=cdPurify(t,{ALLOWED_TAGS:CD_INFO_TAGS},rep);
        const b=cdPurify(marked.parse(a),{ALLOWED_TAGS:CD_INFO_TAGS.concat(CD_MD_TAGS)},rep2(rep));
        return cdColorize(b,mark);
      });
    }
  }finally{ cdKeepMarks=false; }
  return html;
}
/* 第二次過濾刪掉的東西（Markdown 產生的），另外記 */
function rep2(rep){ if(!rep) return null; rep.md=rep.md||{tags:{},attrs:{}}; return rep.md; }

/* 給編輯器用：帶記號跑平台流程，回傳預覽用的 DocumentFragment */
function cdPlatformRender(model,els){
  const box=document.createElement('template');
  box.content.appendChild(model.cloneNode(true));
  const cEls=[...box.content.querySelectorAll('*')];
  cEls.forEach((el,i)=>el.setAttribute('data-cdbuid',i));
  const rep={tags:{},attrs:{}};
  const html=cdPlatformHTML(box.content,mode,rep,true);
  const t=document.createElement('template'); t.innerHTML=html;
  const frag=t.content;
  /* 被平台改掉的屬性：原值記在 data-cdbraw-*，雙擊改字時還原，不會寫進 code */
  frag.querySelectorAll('[data-cdbuid]').forEach(c=>{
    const mEl=els[+c.getAttribute('data-cdbuid')]; if(!mEl) return;
    for(const a of mEl.attributes){ if(c.getAttribute(a.name)!==a.value) c.setAttribute('data-cdbraw-'+a.name,a.value); }
  });
  return {frag,rep};
}
/* 雙擊改字前檢查：這段在預覽裡和 code 一一對應才能直接改（有 Markdown 產生的、被刪掉的東西就不行） */
function cdEditable(uid,clone){
  const mEl=modelEls[uid]; if(!mEl||!clone) return false;
  for(const x of clone.querySelectorAll('*')){ if(!x.hasAttribute('data-cdbuid')&&!x.closest('[data-cdbvar]')) return false; }
  const n=clone.querySelectorAll('[data-cdbuid]').length;
  return n===mEl.querySelectorAll('*').length;
}
