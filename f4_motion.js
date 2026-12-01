'use strict';
/* Saraty f4: design layer, small motion helpers. No libraries. Everything here is skipped when the device asks for reduced motion. */
(function(){
const RM=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const MIL=[3,7,14,30,60,100,200,365];
function celebrate(n){if(RM())return;const h=document.createElement('div');h.className='confetti';h.setAttribute('aria-hidden','true');
 const E=['🔥','✨','🎉','🥗','⭐'];let s='';for(let i=0;i<22;i++){const x=Math.round(Math.random()*100),d=(Math.random()*.4).toFixed(2),r=Math.round(Math.random()*360);s+=`<i style="left:${x}%;animation-delay:${d}s;--r:${r}deg">${E[i%E.length]}</i>`}
 h.innerHTML=s;document.body.appendChild(h);setTimeout(()=>h.remove(),2200)}
function wrap(){
 const lf=window.logFood;if(typeof lf==='function')window.logFood=function(){window.__lg=1;return lf.apply(this,arguments)};
 const r=window.render;if(typeof r!=='function')return;
 window.render=function(){const prev=document.getElementById('app');const out=r.apply(this,arguments);
  try{if(state.tab==='day'){
    if(window.__lg){window.__lg=0;const ms=document.querySelectorAll('.meal'),i=(typeof MEALS!=='undefined')?MEALS.findIndex(m=>m[0]===state.meal):-1;const it=ms[i]&&ms[i].querySelectorAll('.it');const e=it&&it[it.length-1];if(e){e.classList.add('flash');const rg=document.querySelector('.ring');if(rg)rg.classList.add('pulse')}}
    const st=stats().ls,k=localStorage.getItem('saraty.cel');if(MIL.includes(st)&&k!==String(st)&&state.date===today()){localStorage.setItem('saraty.cel',String(st));celebrate(st);toast('🔥 '+X(st+' يوم ورا بعض!',st+'-day streak!'))}
    else if(!MIL.includes(st)&&k&&+k>st)localStorage.removeItem('saraty.cel')}}catch(e){}
  return out};
}
window.INIT=window.INIT||[];window.INIT.push(wrap);
window.motionTest={celebrate};
})();
