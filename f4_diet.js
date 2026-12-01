'use strict';
/* Saraty f4: ready diet modes (standard, low-carb, keto, high-protein). Picking one sets daily macro targets from the calorie goal. All on-device. */
(function(){
const MODES={std:{e:'🍽️',n:['عادي','Standard'],d:['توازن عادي','Balanced everyday split'],p:20,c:50,f:30},
 low:{e:'🥑',n:['لو كارب','Low-carb'],d:['كربوهيدرات أقل، دهون وبروتين أكتر','Fewer carbs, more fat and protein'],p:30,c:25,f:45},
 keto:{e:'🥓',n:['كيتو','Keto'],d:['كربوهيدرات قليلة جداً، دهون عالية','Very few carbs, high fat'],p:20,c:5,f:75},
 hp:{e:'💪',n:['بروتين عالي','High-protein'],d:['بروتين أكتر للشبع والعضلات','More protein for fullness and muscle'],p:35,c:35,f:30}};
function DS(){S.diet=Object.assign({mode:'std'},S.diet||{});return S.diet}
const cur=()=>MODES[DS().mode]||MODES.std;
function targets(){const m=cur(),g=S.goal||0;return{p:g*m.p/100/4,c:g*m.c/100/4,f:g*m.f/100/9,g}}
const nm=k=>X(MODES[k].n[0],MODES[k].n[1]);
function ok(k,tt){const m=DS().mode,t=targets();if(!t.g)return null;if(m==='keto'||m==='low')return tt.cb<=t.c*1.1;if(m==='hp')return tt.p>=t.p*.9;return Math.abs(tt.k-t.g)<=t.g*.1}
const bar=(lbl,v,t,col,max)=>{const p=t?v/t:0;return`<div style="margin:7px 0"><div class="row small"><span>${lbl}</span><b>${nu(Math.round(v))} / ${nu(Math.round(t))} ${X('جم','g')}</b></div><div class="hbar"><i style="width:${Math.min(100,Math.round(p*100))}%;background:${max&&p>1.1?'#dc2626':col}"></i></div></div>`};
function fits(){const m=DS().mode,F=ALL().filter(f=>f.k>=80&&!/Drinks/.test(f.c));
 const sc=f=>{const p=f.p*4/f.k,c=f.cb*4/f.k;return m==='keto'?-c:m==='low'?-c:m==='hp'?p:0};
 if(m==='std')return[];return F.sort((a,b)=>sc(b)-sc(a)).slice(0,8)}
function view(){const host=$('#sub')||$('#app'),d=DS(),m=cur(),t=targets(),T0=totals(state.date);
 let h=`<h1>${X('أنظمة الأكل الجاهزة','Diet modes')}</h1><p class="sub">${X('اختار نظام وهيحدد لك أهداف الماكروز. ترجع لـ "عادي" في أي وقت.','Pick a mode and it sets your macro targets. Switch back to Standard any time.')}</p>`;
 h+=`<div class="hub">${Object.keys(MODES).map(k=>`<button class="hubi ${d.mode===k?'sel':''}" data-dm="${k}"><span class="hi">${MODES[k].e}</span><b>${nm(k)}</b><small>${nu(MODES[k].p)}% ${X('بروتين','P')} · ${nu(MODES[k].c)}% ${X('كارب','C')} · ${nu(MODES[k].f)}% ${X('دهون','F')}</small></button>`).join('')}</div>`;
 h+=`<div class="msg" style="margin-top:12px">${X(m.d[0],m.d[1])}</div>`;
 if(!S.goal)h+=`<div class="msg warn">${X('حدد هدف السعرات في الإعدادات الأول عشان أحسب الأهداف بالجرام.','Set a calorie goal in Settings first so I can work out gram targets.')}</div>`;
 else{h+=`<div class="card"><b>${X('أهداف النهارده','Today\'s targets')}</b>${bar(X('بروتين','Protein'),T0.p,t.p,'#14b8a6',false)}${bar(X('كارب','Carbs'),T0.cb,t.c,'#f59e0b',d.mode==='keto'||d.mode==='low')}${bar(X('دهون','Fat'),T0.f,t.f,'#dc2626',false)}
  <div class="small">${d.mode==='keto'?X('كيتو: الكارب أقصى حد، حاول تفضل تحته.','Keto: carbs are a ceiling, aim to stay under it.'):d.mode==='low'?X('لو كارب: الكارب حد أقصى.','Low-carb: carbs are a ceiling.'):d.mode==='hp'?X('بروتين عالي: البروتين هدف تحققه.','High-protein: protein is a target to reach.'):X('العادي: توزيع متوازن.','Standard: a balanced split.')}</div></div>`;
  const days=[...Array(7)].map((_,i)=>addDays(today(),i-6));
  h+=`<div class="card"><b>${X('آخر ٧ أيام','Last 7 days')}</b><div class="row" style="margin-top:8px">${days.map(x=>{const tt=totals(x),has=isLogged(x),o=has?ok(d.mode,tt):null;return`<div style="text-align:center"><div style="font-size:20px">${o===null?'⚪':o?'✅':'⚠️'}</div><div class="small" style="font-size:10px">${new Date(x+'T12:00:00').toLocaleDateString(LOC,{weekday:'narrow'})}</div></div>`}).join('')}</div></div>`}
 const f=fits();if(f.length)h+=`<h2>${X('أكلات بتناسب النظام','Dishes that fit this mode')}</h2><div class="card">${f.map(x=>`<div class="row small" style="padding:4px 0"><span>${esc(dn(x))} <span style="opacity:.7">(${esc(ds(x))})</span></span><b>${nu(Math.round(x.k))} ${X('سعرة','kcal')} · ${X('ك','C')} ${nu(Math.round(x.cb))} · ${X('ب','P')} ${nu(Math.round(x.p))}</b></div>`).join('')}</div>`;
 if(d.mode==='keto')h+=`<div class="msg warn">${X('الكيتو مش مناسب للكل (حمل، رضاعة، سكر نوع ١، مشاكل كلى أو كبد أو بنكرياس). كلّم دكتورك قبل ما تبدأ. مش نصيحة طبية.','Keto is not suitable for everyone (pregnancy, breastfeeding, type 1 diabetes, kidney, liver or pancreas problems). Talk to your doctor first. Not medical advice.')}</div>`;
 else h+=`<p class="small">${X('النسب إرشادية ومش نصيحة طبية. لو عندك حالة صحية، اتبع دكتورك.','The splits are guides, not medical advice. If you have a health condition, follow your doctor.')}</p>`;
 host.innerHTML=h;
 document.querySelectorAll('[data-dm]').forEach(b=>b.onclick=()=>{d.mode=b.dataset.dm;save();render()})}
window.SUBV=window.SUBV||{};window.SUBV.diet=view;
window.HUBX=window.HUBX||[];window.HUBX.push(['diet','🥑',['أنظمة الأكل','Diet modes'],['كيتو، لو كارب، بروتين عالي','Keto, low-carb, high-protein']]);
window.DX=window.DX||[];window.DX.push(()=>{const d=DS();if(d.mode==='std'||!S.goal)return'';const t=targets(),T0=totals(state.date),m=cur();
 return`<div class="card" id="dietcard" style="cursor:pointer"><div class="row small"><b>${m.e} ${nm(d.mode)}</b><span>${X('بروتين','P')} <b>${nu(Math.round(T0.p))}</b>/${nu(Math.round(t.p))} · ${X('كارب','C')} <b style="color:${T0.cb>t.c*1.1&&(d.mode==='keto'||d.mode==='low')?'#dc2626':'inherit'}">${nu(Math.round(T0.cb))}</b>/${nu(Math.round(t.c))} · ${X('دهون','F')} <b>${nu(Math.round(T0.f))}</b>/${nu(Math.round(t.f))}</span></div></div>`});
window.DXB=window.DXB||[];window.DXB.push(()=>{const e=$('#dietcard');if(e)e.onclick=()=>{state.tab='more';state.sub='diet';render();scrollTo(0,0)}});
})();
