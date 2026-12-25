'use strict';
/* ═══════════ 34. 創作者介面、聊天室的配合：動畫寫成 style、背景圖改 img、``` 的處理 ═══════════ */
const styleAnim=el=>{ const n=el&&el.style&&el.style.animationName; return n&&ANIM_NAMES.has(n)?n:''; };
/* 動畫 class → style（其他 class 留著） */
function animClsToStyle(el){
  const cls=(el.getAttribute('class')||'').split(/\s+/).filter(Boolean);
  const name=cls.map(x=>x.replace('animate__','')).find((x,i)=>cls[i].startsWith('animate__')&&ANIM_NAMES.has(x)); 
  const sp=cls.find(x=>SPEED_SEC[x])||'', inf=cls.includes('animate__infinite');
  const rep=(cls.map(x=>/^animate__repeat-(\d)$/.exec(x)).find(Boolean)||[])[1];
  const dl=(cls.map(x=>/^animate__delay-(\d)s$/.exec(x)).find(Boolean)||[])[1];
  const dur=cssSec(el.style.animationDuration)||presetSec(sp,name), delay=cssSec(el.style.animationDelay)||+dl||0;
  stripAnimCls(el); if(!name) return;
  ['animation-duration','animation-delay'].forEach(p=>dropStyleProp(el,p));
  setAnimDecl(el,name+' '+dur+'s'+(delay?' '+delay+'s':'')+(inf?' infinite':(rep?' '+rep:' both')));
  if(el.tagName==='SPAN'&&!/(^|;)\s*display\s*:/.test(el.getAttribute('style')||'')) el.setAttribute('style','display:inline-block;'+el.getAttribute('style'));
}
/* 直接改 style 字串，不經過瀏覽器重寫，其他寫法才不會變 */
function setAnimDecl(el,v){
  const d=splitDecls(el.getAttribute('style')||'').filter(x=>x.trim()&&!/^\s*animation(-[a-z-]+)?\s*:/i.test(x)).map(x=>x.trim());
  if(v) d.push('animation:'+v);
  if(d.length) el.setAttribute('style',d.join(';')+';'); else el.removeAttribute('style');
}
/* 背景圖 → 墊在最底下的 img */
function bgToImg(el){
  const u=rawBgUrl(el); if(!u) return;
  const fit=/contain/.test(el.style.backgroundSize||'')?'contain':'cover';
  const col=el.style.backgroundColor&&el.style.backgroundColor!=='initial'?el.style.backgroundColor:'';
  const d=splitDecls(el.getAttribute('style')||'').filter(x=>x.trim()&&!/^\s*background(-[a-z-]+)?\s*:/i.test(x)).map(x=>x.trim());
  if(!d.some(x=>/^position\s*:/i.test(x))) d.push('position:relative');
  if(!d.some(x=>/^overflow\s*:/i.test(x))) d.push('overflow:hidden');
  d.push('isolation:isolate'); if(col) d.push('background:'+col);
  el.setAttribute('style',d.join(';')+';');
  const im=document.createElement('img'); im.setAttribute('src',u); im.setAttribute('alt','');
  im.setAttribute('style','position:absolute;z-index:-1;top:0;left:0;width:100%;height:100%;object-fit:'+fit+';');
  el.insertBefore(im,el.firstChild);
}
{ const _ad=adaptForMode; adaptForMode=function(html){
  if(mode!=='creator') return _ad(html);
  if(!/animate__|url\(/.test(html)) return html;
  const t=document.createElement('template'); t.innerHTML=html;
  t.content.querySelectorAll('[class*="animate__"]').forEach(animClsToStyle);
  t.content.querySelectorAll('[style*="url("]').forEach(bgToImg);
  return serializeDoc(t.content,null);
}; }

/* 屬性面板的動畫欄：創作者介面讀寫 style */
{ const _h=hasAnimCls; hasAnimCls=function(n){ return _h(n)||(mode==='creator'&&!!styleAnim(n)); }; }
{ const _pp=populateProps; populateProps=function(){
  _pp.apply(this,arguments);
  if(mode!=='creator') return;
  const n=selNode(); if(!n) return; const el=animElOf(n), nm=styleAnim(el); if(!nm) return;
  filling=true;
  const dur=cssSec(el.style.animationDuration)||1, pre=Object.keys(SPEED_SEC).find(k=>presetSec(k,nm)===dur);
  $('#inAnim').value=nm; $('#inAnimSpeed').value=pre!=null?pre:'custom'; $('#animDur').value=dur;
  $('#inAnimInf').checked=el.style.animationIterationCount==='infinite';
  filling=false;
}; }
{ const _ap=applyAnimTo; applyAnimTo=function(node,name,speed,inf,dur){
  if(mode!=='creator') return _ap(node,name,speed,inf,dur);
  const old=animElOf(node), s=old.style, keep=styleAnim(old);
  const delay=keep?cssSec(s.animationDelay):0, ease=keep&&s.animationTimingFunction!=='ease'?s.animationTimingFunction:'', dir=keep&&s.animationDirection!=='normal'?s.animationDirection:'';
  stripAnimCls(old); setAnimDecl(old,'');
  if(name){
    const t=animTargetFor(node), sec=speed==='custom'&&dur>0?dur:presetSec(speed==='custom'?'':speed,name);
    setAnimDecl(t,[name,sec+'s',ease,delay?delay+'s':'',inf?'infinite':'both',dir].filter(Boolean).join(' '));
  }
  writeback(node);
}; }
{ const _th=transformHostFor; transformHostFor=function(node){
  if(mode!=='creator'||!styleAnim(node)) return _th(node);
  if(node.tagName==='IMG') return wrapImgOut(node);
  const v=splitDecls(node.getAttribute('style')||'').find(x=>/^\s*animation\s*:/i.test(x));
  setAnimDecl(node,''); const inner=innerOf(node); if(v) setAnimDecl(inner,v.slice(v.indexOf(':')+1).trim());
  return node;
}; }

/* 聊天室：結尾的 ``` 前面（新增的東西要放進包起來的範圍裡）；整份是空的就先包好 */
function chatFenceTail(){
  if(!codeEl.value.trim()){ model.append(document.createTextNode('```'),document.createTextNode('\n```')); return model.lastChild; }
  const n=model.lastChild; if(!n||n.nodeType!==3) return null;
  const m=/\n?(```|~~~)\s*$/.exec(n.nodeValue); if(!m) return null;
  const before=cdChatSegments(codeEl.value); if(!before.length||before[before.length-1].type!=='markdown') return null;
  return n.splitText(m.index);
}

/* 提醒裡的一鍵修正 */
$('#warnList').addEventListener('click',e=>{
  const b=e.target.closest('[data-fix]'); if(!b) return;
  if(b.dataset.fix==='fence') cdFenceAll();
  if(b.dataset.fix==='anim'){ modelEls.forEach(el=>{ if(/animate__/.test(el.getAttribute('class')||'')) animClsToStyle(el); }); writeback(null); toast('<b>已改成 style 寫法</b>'); }
});
