'use strict';
/* ═══════════ 29. 更新公告、更新紀錄 ═══════════
   內容都讀 js/data/changelog.js。
   公告：每個瀏覽器只跳一次，之後不再跳，直到下一筆新的；有好幾筆沒看過就一起列。
   第一次來（要先選語言）的人不跳：這些對他們來說都是原本就有的功能。 */
(function(){
const LI={en:0,ko:1,ja:2}[window.UI_LANG];
const t=s=>(LI!=null&&CHANGELOG_TR[s]&&CHANGELOG_TR[s][LI])||s;
const KEY='cdb-notice';   // 不能用 cd-notice：黑白名單網站在同一個網域，已經用了
const body=n=>`<p>${esc(t(n.intro))}</p><ul>`+n.items.map(([k,v])=>`<li><span class="ntTag">${esc(t(k))}</span><span>${esc(t(v))}</span></li>`).join('')+'</ul>';

function show(title,html,wide,greet){
  if($('#notice')) return;
  const back=document.createElement('div');
  back.id='notice'; back.dataset.noi18n='1';
  back.innerHTML=`<div class="ntCard${wide?' log':''}${greet?' xmas':''}" role="dialog" aria-modal="true" aria-labelledby="ntTitle">${greet?`<div class="x-lights" aria-hidden="true"><i></i><i></i><i></i></div><div class="ntGreet">${esc(t(greet))}</div>`:''}${title}<div class="ntBody">${html}</div><button type="button" class="ntClose">${esc(t('關閉'))}</button></div>`;
  document.body.appendChild(back);
  const btn=back.querySelector('.ntClose');
  const onKey=e=>{ if(e.key==='Escape'){ e.stopPropagation(); close(); } };
  function close(){ document.removeEventListener('keydown',onKey,true); back.remove(); }
  btn.addEventListener('click',close);
  back.addEventListener('click',e=>{ if(e.target===back) close(); });
  document.addEventListener('keydown',onKey,true);
  btn.focus();
}
$('#btnLog').addEventListener('click',()=>show(`<div class="ntHd"><b id="ntTitle">${esc(t('更新紀錄'))}</b></div>`,
  CHANGELOG.map(n=>`<section><h3>${esc(n.date)}</h3>${body(n)}</section>`).join(''),true));

let seen=null; const last=CHANGELOG[0];
try{ seen=localStorage.getItem(KEY); localStorage.setItem(KEY,last.id); }catch(e){}
if(seen===last.id||document.getElementById('langAsk')) return;
const at=CHANGELOG.findIndex(n=>n.id===seen), news=at<0?[last]:CHANGELOG.slice(0,at);
show(`<div class="ntHd"><b id="ntTitle">${esc(t('更新內容'))}</b><span>${esc(last.date)}</span></div>`,news.map(body).join(''),false,last.greet);
})();
