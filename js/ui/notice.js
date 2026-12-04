'use strict';
/* ═══════════ 29. 更新公告 ═══════════
   每次新進入（新開分頁或重新打開）跳一次，按「關閉」或 Esc 收起；同一個分頁重新整理不再跳。
   第一次來要先選語言時，等選完再跳。
   要發新公告：改 NOTICE 的 id、日期和內容，翻譯寫在 TR（順序：英、韓、日）。 */
(function(){
const NOTICE={
  id:'2026-12-04',
  date:'2026/12/04',
  intro:'排版室跟上 CaveDuck，升級到 DOMPurify 3.4.17，聊天室新開放 8 個屬性：',
  items:[
    ['SVG','pointer-events、vector-effect、dominant-baseline、text-orientation'],
    ['MathML','columnalign、columnspacing'],
    ['HTML','command、commandfor']
  ]
};
const TR={
  '更新內容':['What’s new','업데이트 내용','更新内容'],
  '關閉':['Close','닫기','閉じる'],
  '排版室跟上 CaveDuck，升級到 DOMPurify 3.4.17，聊天室新開放 8 個屬性：':[
    'Layout Studio now matches CaveDuck with DOMPurify 3.4.17. Chat allows 8 more attributes:',
    '레이아웃 스튜디오가 CaveDuck에 맞춰 DOMPurify 3.4.17로 업그레이드되어 채팅에서 속성 8개가 새로 허용됨:',
    'レイアウト工房も CaveDuck に合わせて DOMPurify 3.4.17 に。チャットで属性が 8 つ使えるようになった：'],
  'pointer-events、vector-effect、dominant-baseline、text-orientation':[
    'pointer-events, vector-effect, dominant-baseline, text-orientation',
    'pointer-events, vector-effect, dominant-baseline, text-orientation',
    'pointer-events、vector-effect、dominant-baseline、text-orientation'],
  'columnalign、columnspacing':['columnalign, columnspacing','columnalign, columnspacing','columnalign、columnspacing'],
  'command、commandfor':['command, commandfor','command, commandfor','command、commandfor']
};
const LI={en:0,ko:1,ja:2}[window.UI_LANG];
const t=s=>(LI!=null&&TR[s]&&TR[s][LI])||s;
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const KEY='cd-notice';
try{ if(sessionStorage.getItem(KEY)===NOTICE.id) return; }catch(e){}

function show(){
  const back=document.createElement('div');
  back.id='notice'; back.dataset.noi18n='1';
  back.innerHTML=`<div class="ntCard" role="dialog" aria-modal="true" aria-labelledby="ntTitle">`
    +`<div class="ntHd"><b id="ntTitle">${esc(t('更新內容'))}</b><span>${esc(NOTICE.date)}</span></div>`
    +`<p>${esc(t(NOTICE.intro))}</p><ul>`
    +NOTICE.items.map(([k,v])=>`<li><span class="ntTag">${esc(k)}</span><code>${esc(t(v))}</code></li>`).join('')
    +`</ul><button type="button" class="ntClose">${esc(t('關閉'))}</button></div>`;
  document.body.appendChild(back);
  const btn=back.querySelector('.ntClose');
  const onKey=e=>{ if(e.key==='Escape') close(); };
  function close(){
    try{ sessionStorage.setItem(KEY,NOTICE.id); }catch(e){}
    document.removeEventListener('keydown',onKey);
    back.remove();
  }
  btn.addEventListener('click',close);
  document.addEventListener('keydown',onKey);
  btn.focus();
}
/* 語言選單還開著：等它關掉再跳（選了別的語言會重新載入，那時再跳） */
const ask=document.getElementById('langAsk');
if(ask){
  const ob=new MutationObserver(()=>{ if(!document.getElementById('langAsk')){ ob.disconnect(); show(); } });
  ob.observe(document.body,{childList:true});
}else show();
})();
