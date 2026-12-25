'use strict';
/* 聖誕裝飾：放在預覽區的底層（樣式在 css/xmas.css），不碰預覽和 code */
(function(){
const d=document.createElement('div'), r=Math.random; let h='';
for(let i=0;i<20;i++){
  const f=i%3===0, t=12+r()*12;
  h+=`<i class="${f?'f':''}" style="--l:${((i*37%100)+r()*3).toFixed(1)}%;--s:${(f?11+r()*7:3+r()*4).toFixed(1)}px;--t:${t.toFixed(1)}s;--d:-${(r()*t).toFixed(1)}s;--x:${(r()*80-40).toFixed(0)}px;--r:${(r()*300-150).toFixed(0)}deg"></i>`;
}
d.className='x-deco'; d.setAttribute('aria-hidden','true');
d.innerHTML='<div class="x-lights"><i></i><i></i><i></i></div><div class="x-snow">'+h+'</div>';
$('#canvas').before(d);
})();
