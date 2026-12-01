'use strict';
/* Saraty f4: health-focus mode. Daily fibre, sodium and total-sugar tracking from per-dish estimates (healthdata.js), condition presets. All on-device. */
(function(){
const HDD=()=>(window.HD&&HD.d)||{};
const PRE={general:{f:null,n:2300,s:50},bp:{f:null,n:1500,s:40},diabetes:{f:null,n:2300,s:25,cm:60}};
function HS(){S.hm=Object.assign({on:false,cond:'general',tf:0,tn:0,ts:0},S.hm||{});return S.hm}
function tg(){const h=HS(),p=PRE[h.cond]||PRE.general,f=(S.profile&&S.profile.sex==='f')?25:30;return{f:h.tf||p.f||f,n:h.tn||p.n,s:h.ts||p.s,cm:p.cm||0}}
function day(d){const D=HDD(),o={f:0,s:0,n:0,miss:0,items:[]};(S.log[d]||[]).forEach(x=>{const v=x.id!=null?D[x.id]:null;if(!v){o.miss++;return}const q=+x.q||1;o.f+=v[0]*q;o.s+=v[1]*q;o.n+=v[2]*q;o.items.push({x,f:v[0]*q,s:v[1]*q,n:v[2]*q})});return o}
const bar=(lbl,v,t,unit,lim)=>{const p=Math.min(1.2,v/t),c=lim?(p>1?'#dc2626':p>.8?'#d97706':'#14b8a6'):(p>=1?'#14b8a6':'#d97706');return`<div style="margin:8px 0"><div class="row small"><span>${lbl}</span><b>${nu(Math.round(v))} / ${nu(t)} ${unit}</b></div><div class="hbar"><i style="width:${Math.round(Math.min(1,p)*100)}%;background:${c}"></i></div></div>`};
const LB=()=>({f:X('ألياف','Fibre'),s:X('سكريات','Sugars'),n:X('صوديوم','Sodium')});
function view(){const host=$('#sub')||$('#app'),h=HS(),t=tg(),d=state.date,o=day(d),L=LB(),D=HDD(),FD=ALL();
 const opt=(a,sel)=>a.map(x=>`<option value="${x[0]}"${x[0]===sel?' selected':''}>${x[1]}</option>`).join('');
 let s=`<h1>${X('وضع الصحة','Health focus')}</h1><p class="sub">${X('ألياف وصوديوم وسكريات يوم بيوم','Fibre, sodium and sugars, day by day')}</p>`;
 s+=`<div class="card"><div class="row"><div><b>${X('شغّل وضع الصحة','Turn on health focus')}</b><div class="small">${X('بيظهر كارت صغير في النهارده','Adds a small card to Today')}</div></div><button class="btn sm ${h.on?'':'ghost'}" id="hon">${h.on?X('شغّال','On'):X('شغّله','Turn on')}</button></div>
 <label class="small" style="margin-top:8px;display:block">${X('الهدف','Preset')}</label><select id="hc">${opt([['general',X('عام','General healthy eating')],['bp',X('ضغط أو قلب (صوديوم أقل)','Blood pressure / heart (less sodium)')],['diabetes',X('سكر (سكريات وكربوهيدرات أقل)','Diabetes (fewer sugars, carbs per meal)')]],h.cond)}</select></div>`;
 s+=`<div class="card"><b>${dateLabel(d)}</b>${bar(L.f,o.f,t.f,'g',false)}${bar(L.n,o.n,t.n,'mg',true)}${bar(L.s,o.s,t.s,'g',true)}`;
 if(o.miss)s+=`<div class="small">${X('مش محسوب: '+nu(o.miss)+' أكلة من غير بيانات (مخصصة أو باركود أو صورة).',nu(o.miss)+' item(s) without data are not counted (custom, scanned or photo).')}</div>`;
 const top=(k)=>o.items.slice().sort((a,b)=>b[k]-a[k]).filter(x=>x[k]>0).slice(0,2).map(x=>esc(x.x.n)+' ('+nu(Math.round(x[k]))+')').join('، ');
 if(o.items.length)s+=`<div class="small" style="margin-top:6px">${X('أعلى صوديوم: ','Most sodium: ')}${top('n')||'-'}<br>${X('أعلى سكريات: ','Most sugars: ')}${top('s')||'-'}</div>`;
 s+=`</div>`;
 if(t.cm){const by={};(S.log[d]||[]).forEach(x=>{by[x.m]=(by[x.m]||0)+x.cb*x.q});s+=`<div class="card"><b>${X('كربوهيدرات كل وجبة','Carbs per meal')}</b><div class="small">${X('حد إرشادي تقريبي: '+nu(t.cm)+' جم للوجبة. اتفق مع دكتورك على رقمك.','Rough guide: about '+t.cm+' g per meal. Agree your own number with your doctor.')}</div>${MEALS.map(m=>{const v=by[m[0]]||0;return`<div class="row small" style="padding:3px 0"><span>${m[2]} ${m[1]}</span><b style="color:${v>t.cm?'#dc2626':'inherit'}">${nu(Math.round(v))} ${X('جم','g')}${v>t.cm?' ⚠️':''}</b></div>`}).join('')}</div>`}
 const rank=(k,desc)=>FD.filter(f=>D[f.id]&&f.k>40).sort((a,b)=>desc?D[b.id][k]-D[a.id][k]:D[a.id][k]-D[b.id][k]).slice(0,6);
 const lst=(title,arr,k,unit)=>`<div class="card"><b>${title}</b>${arr.map(f=>`<div class="row small" style="padding:3px 0"><span>${esc(dn(f))}</span><b>${nu(Math.round(D[f.id][k]*10)/10)} ${unit}</b></div>`).join('')}</div>`;
 s+=`<h2>${X('دليل الأكلات (للطبق الواحد)','Dish guide (per serving)')}</h2><input id="hq" placeholder="${X('دوّر على أكلة','Look up a dish')}"><div id="hr"></div>`;
 s+=lst('🌾 '+X('الأعلى في الألياف','Highest fibre'),rank(0,true),0,'g')+lst('🧂 '+X('الأعلى في الصوديوم','Highest sodium'),rank(2,true),2,'mg')+lst('🍬 '+X('الأعلى في السكريات','Highest sugars'),rank(1,true),1,'g');
 s+=`<details class="card"><summary><b>${X('تعديل الأهداف','Edit targets')}</b></summary><label class="small">${X('ألياف (جم)','Fibre (g)')}</label><input id="tf" type="number" inputmode="numeric" value="${t.f}"><label class="small">${X('صوديوم أقصى (مجم)','Sodium limit (mg)')}</label><input id="tn" type="number" inputmode="numeric" value="${t.n}"><label class="small">${X('سكريات أقصى (جم)','Sugars limit (g)')}</label><input id="ts" type="number" inputmode="numeric" value="${t.s}"></details>`;
 s+=`<p class="small">${X('الأرقام تقريبية: محسوبة من قيم USDA المنشورة للمكوّنات × وزن الوصفة، والصوديوم فيه تقدير ملح الطبخ. السكريات هنا إجمالي السكريات (بتشمل اللي في الفاكهة واللبن). مش نصيحة طبية. لو عندك سكر أو ضغط أو مشاكل كلى، اتبع دكتورك.','Numbers are estimates: published USDA values per ingredient x recipe weights, with an allowance for cooking salt. Sugars are total sugars (including those in fruit and milk). Not medical advice. If you have diabetes, blood pressure or kidney problems, follow your doctor.')}</p>`;
 host.innerHTML=s;
 const re=()=>{save();render()};
 $('#hon').onclick=()=>{h.on=!h.on;re()};
 $('#hc').onchange=e=>{h.cond=e.target.value;h.tf=h.tn=h.ts=0;re()};
 [['tf','tf'],['tn','tn'],['ts','ts']].forEach(([i,k])=>{$('#'+i).onchange=e=>{h[k]=Math.max(0,parseInt(e.target.value)||0);re()}});
 $('#hq').oninput=e=>{const q=normAr(e.target.value.trim());const r=q?FD.filter(f=>D[f.id]&&(normAr(f.n).includes(q)||(f.na&&normAr(f.na).includes(q)))).slice(0,8):[];
  $('#hr').innerHTML=r.map(f=>`<div class="card"><div class="row"><b>${esc(dn(f))}</b><span class="small">${esc(ds(f))}</span></div><div class="row small" style="margin-top:4px"><span>${L.f}: <b>${nu(D[f.id][0])} g</b></span><span>${L.s}: <b>${nu(D[f.id][1])} g</b></span><span>${L.n}: <b>${nu(D[f.id][2])} mg</b></span></div></div>`).join('')}}
window.SUBV=window.SUBV||{};window.SUBV.health=view;
window.HUBX=window.HUBX||[];window.HUBX.push(['health','🥗',['وضع الصحة','Health focus'],['ألياف وصوديوم وسكريات','Fibre, sodium, sugars']]);
window.DX=window.DX||[];window.DX.push(()=>{const h=HS();if(!h.on)return'';const t=tg(),o=day(state.date);return`<div class="card" id="hcard" style="cursor:pointer"><div class="row small"><b>🥗 ${X('وضع الصحة','Health focus')}</b><span>${X('ألياف','Fibre')} <b>${nu(Math.round(o.f))}</b>/${nu(t.f)} · ${X('صوديوم','Na')} <b style="color:${o.n>t.n?'#dc2626':'inherit'}">${nu(Math.round(o.n))}</b>/${nu(t.n)} · ${X('سكر','Sugar')} <b style="color:${o.s>t.s?'#dc2626':'inherit'}">${nu(Math.round(o.s))}</b>/${nu(t.s)}</span></div></div>`});
window.DXB=window.DXB||[];window.DXB.push(()=>{const e=$('#hcard');if(e)e.onclick=()=>{state.tab='more';state.sub='health';render();scrollTo(0,0)}});
})();
