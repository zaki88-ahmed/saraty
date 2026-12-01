'use strict';
/* Saraty f4: steps. Manual entry + ?steps=N link (iOS Shortcuts, Tasker, MacroDroid) + steps-to-calories goal adjustment. No sensors, no accounts, all local. */
(function(){
function ST(){S.steps=Object.assign({days:{},goal:8000,pct:50,on:false},S.steps||{});return S.steps}
const wkg=()=>{const w=(S.weights||[]).slice().sort((a,b)=>a.d<b.d?-1:1).pop();return w?+w.v:(S.profile&&+S.profile.w)||70};
const kps=()=>wkg()*0.0005;
const burn=n=>Math.round(n*kps());
const earned=n=>ST().on?Math.round(burn(n)*ST().pct/100):0;
const get=d=>+ST().days[d]||0;
function setSteps(d,n){ST().days[d]=Math.max(0,Math.min(100000,Math.round(n)));const k=Object.keys(ST().days).sort();while(k.length>400)delete ST().days[k.shift()];save();updBadge()}
function updBadge(){try{if(navigator.setAppBadge){/* badge shows kcal remaining is handled by widget file */}}catch(e){}}
/* URL parameter: ?steps=1234 or ?steps=1234&date=YYYY-MM-DD or &add=1 to add */
function fromUrl(){try{const u=new URL(location.href),p=u.searchParams;if(!p.has('steps'))return;const n=parseFloat(p.get('steps'));let d=p.get('date')||today();if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||d>today())d=today();
 if(isFinite(n)&&n>=0){ST();setSteps(d,p.get('add')==='1'?get(d)+n:n);window.__stepsImported=n}
 p.delete('steps');p.delete('date');p.delete('add');history.replaceState(null,'',u.pathname+(p.toString()?'?'+p:'')+u.hash)}catch(e){}}
const nf=n=>nu(Math.round(n).toLocaleString('en-US').replace(/,/g,AR?'٬':','));
function view(){const host=$('#sub')||$('#app'),s=ST(),td=today(),n=get(td),g=Math.max(1000,+s.goal||8000);
 const days=[];for(let i=6;i>=0;i--){const x=new Date();x.setDate(x.getDate()-i);days.push(dkey(x))}
 const mx=Math.max(g,...days.map(get));
 const base=location.origin+location.pathname;
 const opt=(a,sel)=>a.map(o=>`<option value="${o[0]}"${String(o[0])===String(sel)?' selected':''}>${o[1]}</option>`).join('');
 let h=`<h1>${X('الخطوات','Steps')}</h1><p class="sub">${X('سجّل خطواتك وزوّد سعراتك على حسبها','Log your steps and let them lift your calorie budget')}</p>`;
 h+=`<div class="card" style="text-align:center"><div class="ffring">${ring(Math.min(1,n/g),false)}</div><div class="big" style="font-size:34px">👟 ${nf(n)}</div><div class="small">${X('الهدف '+nf(g)+' خطوة','Goal '+nf(g)+' steps')} · ≈ ${nu(burn(n))} ${X('سعرة محروقة','kcal burned')}</div>
 <div class="row" style="margin-top:12px"><input id="sn" type="number" inputmode="numeric" placeholder="${X('عدد الخطوات النهارده','Steps today')}" value="${n||''}"><button class="btn sm" id="ss" style="flex:none">${X('حفظ','Save')}</button></div>
 <div class="chips" style="margin-top:6px">${[500,1000,2000].map(x=>`<button class="chip" data-sa="${x}">+${nf(x)}</button>`).join('')}</div></div>`;
 h+=`<div class="card"><div class="row"><div><b>${X('زوّد الخطوات على هدف السعرات','Add steps to my calorie budget')}</b><div class="small">${X('بيظهر في كارت النهارده. هدفك الأساسي ما بيتغيرش.','Shown on the Today card. Your base goal is not changed.')}</div></div><button class="btn sm ${s.on?'':'ghost'}" id="so">${s.on?X('شغّال','On'):X('شغّله','Turn on')}</button></div>
 <label class="small" style="margin-top:8px;display:block">${X('نسبة اللي تتضاف من السعرات المحروقة','Share of burned calories added back')}</label><select id="sp">${opt([[25,'25%'],[50,'50% ('+X('موصى بيه','suggested')+')'],[75,'75%'],[100,'100%']],s.pct)}</select>
 <label class="small">${X('هدف الخطوات اليومي','Daily step goal')}</label><input id="sg" type="number" inputmode="numeric" value="${g}"></div>`;
 h+=`<div class="card"><b>${X('آخر ٧ أيام','Last 7 days')}</b><div style="display:flex;align-items:flex-end;gap:6px;height:90px;margin-top:10px">${days.map(d=>{const v=get(d);return`<div style="flex:1;text-align:center"><div style="height:${Math.max(3,Math.round(v/mx*70))}px;background:${v>=g?'var(--g2)':'var(--seg)'};border-radius:6px"></div><div class="small" style="font-size:10px">${new Date(d+'T12:00:00').toLocaleDateString(LOC,{weekday:'narrow'})}</div></div>`}).join('')}</div></div>`;
 h+=`<div class="card"><b>${X('تسجيل تلقائي من موبايلك','Automatic from your phone')}</b><p class="small">${X('التطبيق ده ويب، ومينفعش يقرا عدّاد الخطوات بتاع الموبايل مباشرة. الحل: اختصار على موبايلك يفتح الرابط ده بعدد الخطوات:','This is a web app and cannot read your phone\'s step counter directly. Workaround: a shortcut on your phone that opens this link with the step count:')}</p><div class="small" style="word-break:break-all;direction:ltr;text-align:left;background:var(--seg);padding:8px;border-radius:10px">${esc(base)}?steps=<b>N</b></div>
 <p class="small">${X('آيفون: تطبيق اختصارات > "جلب عيّنات الصحة" (الخطوات) > "فتح URL". أندرويد: Tasker أو MacroDroid. تقدر تضيف &date=2026-01-31 لتاريخ معيّن أو &add=1 لجمع الرقم على الموجود. الربط المباشر بـ Health Connect و HealthKit محتاج نسخة أندرويد/آيفون مجمّعة (مش ممكن من الويب).','iPhone: Shortcuts app > "Find Health Samples" (steps) > "Open URL". Android: Tasker or MacroDroid. Add &date=2026-01-31 for a given day, or &add=1 to add to what is there. Direct Health Connect / HealthKit sync needs a packaged Android/iOS build (not possible from the web).')}</p><button class="btn ghost sm" id="sc">${X('انسخ الرابط','Copy link')}</button></div>
 <p class="small">${X('تقدير السعرات = الخطوات × وزنك × ٠٫٠٠٠٥. تقريبي جداً.','Calories burned = steps x your weight x 0.0005. A rough estimate only.')}</p>`;
 host.innerHTML=h;
 const re=()=>{save();render()};
 $('#ss').onclick=()=>{setSteps(td,parseFloat($('#sn').value)||0);re()};
 document.querySelectorAll('[data-sa]').forEach(b=>b.onclick=()=>{setSteps(td,get(td)+ +b.dataset.sa);re()});
 $('#so').onclick=()=>{s.on=!s.on;re()};
 $('#sp').onchange=e=>{s.pct=+e.target.value;re()};
 $('#sg').onchange=e=>{s.goal=Math.max(1000,Math.min(50000,parseInt(e.target.value)||8000));re()};
 $('#sc').onclick=()=>{const t=base+'?steps=';(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast(X('اتنسخ ✓','Copied ✓')),()=>toast(t))}}
window.SUBV=window.SUBV||{};window.SUBV.steps=view;
window.HUBX=window.HUBX||[];window.HUBX.push(['steps','👟',['الخطوات','Steps'],['زوّد سعراتك حسب مشيك','Earn calories by walking']]);
window.DX=window.DX||[];window.DX.push(()=>{const s=ST(),n=get(state.date);if(!n&&!s.on)return'';const e=earned(n),rem=Math.round((S.goal||0)+e-totals(state.date).k);
 return`<div class="card stepcard" id="stepcard"><div class="row"><b>👟 ${nf(n)} <span class="small">/ ${nf(s.goal)}</span></b>${s.on&&S.goal?`<span class="small">+${nu(e)} ${X('سعرة','kcal')} → ${X('الباقي','left')} <b>${nu(rem)}</b></span>`:`<span class="small">${nu(burn(n))} ${X('سعرة','kcal')}</span>`}</div></div>`});
window.DXB=window.DXB||[];window.DXB.push(()=>{const e=$('#stepcard');if(e)e.onclick=()=>{state.tab='more';state.sub='steps';render();scrollTo(0,0)}});
window.INIT=window.INIT||[];window.INIT.push(()=>{fromUrl();if(window.__stepsImported!=null){const n=window.__stepsImported;window.__stepsImported=null;setTimeout(()=>{try{toast(X('اتسجّلت '+nf(n)+' خطوة ✓','Saved '+nf(n)+' steps ✓'));render()}catch(e){}},500)}});
window.stepsTest={fromUrl,get,earned,burn};
})();
