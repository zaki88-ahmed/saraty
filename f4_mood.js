'use strict';
/* Saraty f4: optional mood and hunger log. OFF until turned on. One tap on Today. Stays on this device. Shows a simple pattern after a few days. */
(function(){
function MS(){S.mood=Object.assign({on:false,d:{}},S.mood||{});return S.mood}
const MO=['😞','😕','😐','🙂','😄'],HU=['🍽️','😋','👌','😮‍💨','🤢'];
const HL=[['جعان أوي','Very hungry'],['شوية جوع','A bit hungry'],['مظبوط','Just right'],['شبعان','Full'],['مكتفي جداً','Too full']];
const ML=[['زفت','Awful'],['مش حلو','Low'],['عادي','Okay'],['كويس','Good'],['حلو أوي','Great']];
const cur=d=>MS().d[d]||{};
function set(d,k,v){const m=MS();m.d[d]=Object.assign({},m.d[d]);m.d[d][k]=m.d[d][k]===v?undefined:v;if(m.d[d][k]===undefined)delete m.d[d][k];const ks=Object.keys(m.d).sort();ks.slice(0,-400).forEach(x=>delete m.d[x]);save()}
function card(){const m=MS();if(!m.on||state.date!==today())return'';const c=cur(state.date);
 const row=(k,E,L)=>`<div class="row mrow"><span class="small">${k==='m'?X('مزاجك','Mood'):X('جوعك','Hunger')}</span><span>${E.map((e,i)=>`<button class="mb ${c[k]===i+1?'on':''}" data-mk="${k}${i+1}" aria-label="${X(L[i][0],L[i][1])}">${e}</button>`).join('')}</span></div>`;
 return`<div class="card moodcard"><div class="row"><b>💭 ${X('حاسس بإيه؟','How do you feel?')}</b><span class="small" id="mlnk" style="cursor:pointer">${X('السجل','History')} ›</span></div>${row('m',MO,ML)}${row('h',HU,HL)}</div>`}
function bind(){document.querySelectorAll('[data-mk]').forEach(b=>b.onclick=()=>{const k=b.dataset.mk[0],v=+b.dataset.mk.slice(1);set(today(),k,v);const on=!b.classList.contains('on');document.querySelectorAll(`[data-mk^="${k}"]`).forEach(x=>x.classList.remove('on'));if(on){b.classList.add('on');b.classList.add('mpop')}});const l=$('#mlnk');if(l)l.onclick=()=>{state.tab='more';state.sub='mood';render();scrollTo(0,0)}}
function view(){const host=$('#sub')||$('#app'),m=MS();
 let h=`<h1>💭 ${X('المزاج والجوع','Mood & hunger')}</h1><p class="sub">${X('اختياري. بتدوس إيموجي واحدة في اليوم، وبعد كام يوم بيظهر لك نمط بسيط.','Optional. One emoji tap a day, and after a few days you get a simple pattern.')}</p>
 <div class="card"><label class="chk" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="mon" style="width:auto" ${m.on?'checked':''}><b>${X('شغّل المزاج والجوع على شاشة اليوم','Show mood and hunger on Today')}</b></label></div>`;
 const days=Object.keys(m.d).filter(d=>m.d[d]&&(m.d[d].m||m.d[d].h)).sort().reverse();
 if(days.length>=4){const lo=[],hi=[];days.forEach(d=>{if(!isLogged(d)||!m.d[d].m)return;const k=totals(d).k;(m.d[d].m<=2?lo:hi).push(k)});const av=a=>a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length):0;
  if(lo.length>=2&&hi.length>=2)h+=`<div class="msg">${X('في الأيام اللي مزاجك فيها كان وحش أكلت في المتوسط ','On low-mood days you ate about ')}<b>${nu(av(lo))}</b> ${X('سعرة، وفي الأيام الحلوة ','kcal on average, versus ')}<b>${nu(av(hi))}</b>${X('.',' on better days.')} <span class="small">${X('ملاحظة بس، مش تشخيص.','Just an observation, not a diagnosis.')}</span></div>`}
 if(!days.length)h+=`<div class="card"><p class="small">${X('لسه مفيش تسجيلات.','Nothing logged yet.')}</p></div>`;
 else h+=`<div class="card">${days.slice(0,14).map(d=>{const c=m.d[d];return`<div class="row"><span class="small">${esc(dateLabel(d))}</span><span>${c.m?MO[c.m-1]:'·'} ${c.h?HU[c.h-1]:'·'}</span><span class="small">${isLogged(d)?nu(Math.round(totals(d).k))+' '+X('سعرة','kcal'):''}</span></div>`}).join('')}</div>`;
 h+=`<p class="small">${X('بيانات خاصة بتفضل على موبايلك. مش أداة طبية.','This stays on your device. It is not a medical tool.')}</p>`;
 host.innerHTML=h;$('#mon').onchange=e=>{m.on=e.target.checked;save()}}
window.DX=window.DX||[];window.DX.push(()=>{try{return card()}catch(e){return''}});
window.DXB=window.DXB||[];window.DXB.push(bind);
window.SUBV=window.SUBV||{};window.SUBV.mood=view;
window.HUBX=window.HUBX||[];window.HUBX.push(['mood','💭',['المزاج والجوع','Mood & hunger'],['إيموجي في اليوم (اختياري)','One emoji a day (optional)']]);
window.moodTest={set,MS};
})();
