'use strict';
/* Saraty f4: "Reset day" button on the Today screen. Clears the shown day's food entries after a confirm, with a 6 second Undo. On-device only. */
(function(){
const ar=()=>document.documentElement.lang==='ar'||document.documentElement.dir==='rtl';
const L=(a,e)=>ar()?a:e;
let undo=null,tm=null;
function bar(msg,withUndo){let b=document.getElementById('rstbar');if(!b){b=document.createElement('div');b.id='rstbar';b.setAttribute('role','status');document.body.appendChild(b)}
 b.innerHTML='';const s=document.createElement('span');s.textContent=msg;b.appendChild(s);
 if(withUndo){const u=document.createElement('button');u.textContent=L('تراجع','Undo');u.onclick=doUndo;b.appendChild(u)}
 b.className='show';clearTimeout(tm);tm=setTimeout(()=>{b.className='';undo=null},6000)}
function doUndo(){if(!undo)return;S.log[undo.d]=undo.items.concat(S.log[undo.d]||[]);undo=null;save();render();bar(L('رجعنا الأكلات','Entries restored'),false)}
function reset(){const d=state.date,items=(S.log[d]||[]).slice();if(!items.length)return;
 if(!confirm(L('تمسح كل أكلات اليوم ده؟ تقدر تتراجع لمدة ٦ ثواني.','Clear all food logged for this day? You can undo for 6 seconds.')))return;
 undo={d:d,items:items};delete S.log[d];save();render();bar(L('اتمسح اليوم','Day cleared'),true)}
function wrap(){const r=window.render;if(typeof r!=='function')return;
 window.render=function(){const out=r.apply(this,arguments);
  try{if(state.tab==='day'&&(S.log[state.date]||[]).length){const a=document.getElementById('app');
    if(a&&!a.querySelector('#rstday')){const w=document.createElement('div');w.style.cssText='text-align:center;margin:14px 0 96px';
     const b=document.createElement('button');b.id='rstday';b.className='btn ghost sm';b.textContent=L('صفّر اليوم','Reset today');b.onclick=reset;w.appendChild(b);a.appendChild(w)}}}catch(e){}
  return out}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',wrap);else wrap();
})();
