'use strict';
/* Saraty f4: flexible weekly goals. Opt-in. An overage day (up to the chosen cap) still counts toward the on-goal streak if the next day brings it back
   (next day's calories <= upper band minus the overage). Not for the "gain" goal. All on-device. */
(function(){
function FX(){S.flex=Object.assign({on:false,cap:30},S.flex||{});return S.flex}
const orig=window.onGoal;
const UP=1.05,LO=.6;
const K=d=>totals(d).k;
function flexOn(d){const g=S.goal,f=FX();if(!f.on||!g||(S.profile&&S.profile.goal==='gain'))return orig(d);
 if(!isLogged(d))return false;const k=K(d),up=g*UP;
 if(k>=g*LO&&k<=up)return true; /* normal band (also the compensating day) */
 const p=addDays(d,-1);
 if(k<g*LO&&k>=g*.5&&isLogged(p)){const pk=K(p);if(pk>up&&pk<=g*(1+f.cap/100))return true} /* a lighter day right after a borrowed day */
 if(k>up&&k<=g*(1+f.cap/100)){const o=k-up,n=addDays(d,1);if(n>today())return true;const nk=isLogged(n)?K(n):null;if(n===today())return nk==null||nk<=up-o;return nk!=null&&nk<=up-o}
 return false}
window.onGoal=flexOn;
const wkStart=d=>{const x=new Date(d+'T12:00:00');x.setDate(x.getDate()-((x.getDay()+1)%7));return dkey(x)};
function week(){const g=S.goal||0,t=today(),w=wkStart(t);let used=0,days=0;for(let i=0;i<7;i++){const d=addDays(w,i);if(d<=t){used+=K(d)}}
 const left=7-([...Array(7)].findIndex((_,i)=>addDays(w,i)===t));let pastLogged=0;for(let i=0;i<7;i++){const d=addDays(w,i);if(d<t&&isLogged(d))pastLogged++}const budget=g*(pastLogged+left),rem=budget-used;return{w,budget,used,rem,left,per:left>0?rem/left:0}}
function carry(){const g=S.goal,f=FX();if(!f.on||!g||(S.profile&&S.profile.goal==='gain'))return 0;const p=addDays(today(),-1);if(!isLogged(p))return 0;const o=K(p)-g*UP;return o>0&&K(p)<=g*(1+f.cap/100)?Math.round(o):0}
function view(){const host=$('#sub')||$('#app'),f=FX(),g=S.goal||0;
 let h=`<h1>🔁 ${X('أهداف أسبوعية مرنة','Flexible weekly goals')}</h1><p class="sub">${X('يوم زودت فيه شوية ممكن تعوّضه في اليوم اللي بعده من غير ما الستريك يتكسر.','A day you went over can be made up the next day without breaking your streak.')}</p>
 <div class="card"><label class="chk" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="fon" style="width:auto" ${f.on?'checked':''}><b>${X('شغّل الأهداف المرنة','Turn on flexible goals')}</b></label>
 <label class="f">${X('أقصى زيادة مسموحة في اليوم','Most you can go over in a day')}: <b id="fcv">${nu(f.cap)}%</b></label><input type="range" id="fcap" min="10" max="50" step="5" value="${f.cap}"></div>`;
 if(!g)h+=`<div class="msg warn">${X('حدّد هدفك الأول من الإعدادات.','Set your calorie goal in Settings first.')}</div>`;
 else if(S.profile&&S.profile.goal==='gain')h+=`<div class="msg warn">${X('الأهداف المرنة مش متاحة لهدف زيادة الوزن. الستريك بيفضل بالمعيار العادي.','Flexible goals are not available for a weight-gain goal. Your streak keeps using the normal rule.')}</div>`;
 else{const w=week();h+=`<div class="card"><b>${X('ميزانية الأسبوع','This week\'s budget')}</b> <span class="small">(${X('بيبدأ السبت، الأيام اللي ما سجّلتهاش مش بتتحسب','week starts Saturday, days you did not log are not counted')})</span>
  <div class="row"><span>${X('الميزانية','Budget')}</span><b>${nu(Math.round(w.budget))}</b></div><div class="row"><span>${X('اللي أكلته','Eaten so far')}</span><b>${nu(Math.round(w.used))}</b></div>
  <div class="hbar"><i style="width:${Math.min(100,Math.round(w.used/w.budget*100))}%;background:${w.rem<0?'#dc2626':'#0f766e'}"></i></div>
  <div class="row"><span>${X('المتبقي','Left')}</span><b style="color:${w.rem<0?'#dc2626':'inherit'}">${nu(Math.round(w.rem))}</b></div>
  <p class="small">${w.left>0&&w.rem>0?X('يعني تقريباً ','About ')+'<b>'+nu(Math.round(w.per))+'</b> '+X('سعرة في اليوم للأيام المتبقية ('+nu(w.left)+').','kcal a day for the '+w.left+' days left.'):''}</p></div>`;
  const c=carry();if(f.on&&c)h+=`<div class="msg warn">${X('امبارح زوّدت ','Yesterday you went about ')}<b>${nu(c)}</b> ${X('سعرة. لو النهارده تحت ','kcal over. Keep today under ')}<b>${nu(Math.round(g*UP-c))}</b>${X(' الستريك مكمّل.',' and your streak stays safe.')}</div>`}
 h+=`<p class="small">${X('القاعدة: يوم زيادته لحد النسبة اللي حددتها بيتحسب "على الهدف" لو اليوم اللي بعده رجّع الفرق (تحت الحد الأعلى ناقص الزيادة). لو لسه مجاش اليوم اللي بعده بيتحسب مؤقتاً. مجرد وسيلة تحفيز، مش نصيحة طبية.','Rule: a day over by up to your chosen percentage still counts as "on goal" if the next day brings the difference back (under the upper band minus the overage). Until the next day arrives it counts provisionally. This is a motivation aid, not medical advice.')}</p>`;
 host.innerHTML=h;
 $('#fon').onchange=e=>{f.on=e.target.checked;save();view()};const r=$('#fcap');r.oninput=()=>{$('#fcv').textContent=nu(+r.value)+'%'};r.onchange=()=>{f.cap=+r.value;save();view()}}
window.DX=window.DX||[];window.DX.push(()=>{try{const f=FX();if(!f.on||state.date!==today())return'';const c=carry();if(!c)return'';return`<div class="card flexc" id="flexcard"><b>🔁 ${X('عوّض زيادة امبارح','Make up yesterday')}</b><div class="small">${X('زوّدت ','You went ')}${nu(c)} ${X('سعرة. خليك تحت ','kcal over. Aim under ')}${nu(Math.round(S.goal*UP-c))} ${X('النهارده والستريك سليم.','today to keep your streak.')}</div></div>`}catch(e){return''}});
window.DXB=window.DXB||[];window.DXB.push(()=>{const e=$('#flexcard');if(e)e.onclick=()=>{state.tab='more';state.sub='flex';render();scrollTo(0,0)}});
window.SUBV=window.SUBV||{};window.SUBV.flex=view;
window.HUBX=window.HUBX||[];window.HUBX.push(['flex','🔁',['أهداف أسبوعية مرنة','Flexible weekly goals'],['زيادة يوم تتعوّض اليوم اللي بعده','Over one day? Make it up the next']]);
window.flexTest={flexOn,week,carry,FX};
})();
