'use strict';
/* Saraty features part 1: helpers, water, streaks and badges, weekly report, weight goal, backup, reminders, More hub.
   Loaded BEFORE app.js; uses app globals only inside functions. */
const X=(a,e)=>AR?a:e;
const NV=n=>nu(Math.round(n));
function SXD(){S.water=S.water||{};S.wcup=S.wcup||8;S.badges=S.badges||{};S.wg=S.wg||null;S.lastBackup=S.lastBackup||0;
 S.rem=S.rem||{on:false,b:{on:true,t:'08:30'},l:{on:true,t:'14:00'},d:{on:true,t:'20:00'},w:{on:false,every:2},g:{on:false,day:5,t:'09:00'}}}
function sheet(h,bind){const sh=$('#sheet');sh.hidden=false;sh.innerHTML='<div class="in">'+h+'</div>';const c=sh.querySelector('[data-close]');if(c)c.onclick=()=>sh.hidden=true;if(bind)bind(sh)}
const closeSheet=()=>{$('#sheet').hidden=true};
const sHead=t=>`<div class="row"><h2 style="margin:0;color:inherit;font-size:20px">${t}</h2><button class="x" data-close aria-label="${X('اقفل','Close')}">✕</button></div>`;
function toast(m){let t=document.getElementById('toast');if(!t){t=document.createElement('div');t.id='toast';document.body.appendChild(t)}t.textContent=m;t.className='show';clearTimeout(toast.h);toast.h=setTimeout(()=>t.className='',3500)}
function logFood(o,meal){(S.log[state.date]=S.log[state.date]||[]).push(Object.assign({id:null,q:1,m:meal||state.meal},o));save()}
const mealSel=id=>`<select id="${id}" style="width:auto">${MEALS.map(m=>`<option value="${m[0]}" ${state.meal===m[0]?'selected':''}>${m[1]}</option>`).join('')}</select>`;
const dshort=d=>new Date(d+'T12:00:00').toLocaleDateString(LOC,{weekday:'short'});
const dfull=d=>new Date(d+'T12:00:00').toLocaleDateString(LOC,{day:'numeric',month:'long',year:'numeric'});
function addDays(d,n){const x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return dkey(x)}
const isLogged=d=>(S.log[d]||[]).length>0;

/* ---------- 7. water ---------- */
function waterCard(){const c=S.water[state.date]||0,g=S.wcup;let dr='';for(let i=0;i<Math.max(g,c);i++)dr+=`<span class="dr ${i<c?'on':''}">💧</span>`;
 return `<div class="card"><div class="row"><b>💧 ${X('المية','Water')}</b><span><b>${nu(c)}</b><span class="small"> / ${nu(g)} ${X('كوباية','cups')}</span></span></div><div class="drops">${dr}</div>
 <div class="row" style="margin-top:8px"><button class="icon" id="wtm" aria-label="${X('نقّص','Less')}">−</button><span class="small">${nu(c*250)} ${X('مل','ml')} · ${X('الكوباية ٢٥٠ مل','a cup is 250 ml')}</span><button class="icon" id="wtp" aria-label="${X('زوّد','More')}">+</button></div></div>`}
function bindWater(){const m=$('#wtm'),p=$('#wtp');if(!m)return;m.onclick=()=>{S.water[state.date]=Math.max(0,(S.water[state.date]||0)-1);save();render()};p.onclick=()=>{S.water[state.date]=Math.min(30,(S.water[state.date]||0)+1);save();render()}}
/* ---------- 5. streaks and badges ---------- */
function onGoal(d){const g=S.goal;if(!g||!isLogged(d))return false;const k=totals(d).k;return S.profile&&S.profile.goal==='gain'?k>=g*.95:(k>=g*.6&&k<=g*1.05)}
const waterOk=d=>(S.water[d]||0)>=S.wcup;
function streak(fn){let d=today(),n=0;if(!fn(d))d=addDays(d,-1);while(fn(d)&&n<4000){n++;d=addDays(d,-1)}return n}
function bestStreak(fn){const ks=Object.keys(S.log).filter(fn).sort();let b=0,c=0,p=null;ks.forEach(k=>{c=p&&addDays(p,1)===k?c+1:1;p=k;if(c>b)b=c});return b}
function stats(){const days=Object.keys(S.log).filter(isLogged);const items=days.reduce((a,d)=>a+S.log[d].length,0);const w=[...S.weights].sort((a,b)=>a.d<b.d?-1:1);
 return{days:days.length,items,ls:streak(isLogged),lb:bestStreak(isLogged),gs:streak(onGoal),gb:bestStreak(onGoal),ws:streak(waterOk),wd:Object.keys(S.water).filter(d=>waterOk(d)).length,
  wn:w.length,lost:w.length>1?w[0].v-w[w.length-1].v:0,bk:!!S.lastBackup,goal:!!S.goal}}
const BADGES=[
['first','🌱','أول خطوة','First step','سجّلت أول أكلة','Logged your first food',c=>c.items>=1],
['l3','🔥','٣ أيام ورا بعض','3-day streak','سجّلت ٣ أيام ورا بعض','Logged 3 days in a row',c=>c.lb>=3],
['l7','🔥','أسبوع كامل','7-day streak','سجّلت ٧ أيام ورا بعض','Logged 7 days in a row',c=>c.lb>=7],
['l14','⚡','أسبوعين','14-day streak','سجّلت ١٤ يوم ورا بعض','Logged 14 days in a row',c=>c.lb>=14],
['l30','🏆','شهر كامل','30-day streak','سجّلت ٣٠ يوم ورا بعض','Logged 30 days in a row',c=>c.lb>=30],
['g3','🎯','على الهدف ٣','3 days on goal','٣ أيام ورا بعض على هدف السعرات','3 days in a row on your calorie goal',c=>c.gb>=3],
['g7','🎯','على الهدف ٧','7 days on goal','٧ أيام ورا بعض على هدف السعرات','7 days in a row on your calorie goal',c=>c.gb>=7],
['w3','💧','شاربها','Hydrated','٣ أيام وصلت فيهم لهدف المية','Hit your water goal on 3 days',c=>c.wd>=3],
['w7','🌊','بحر','Water master','٧ أيام وصلت فيهم لهدف المية','Hit your water goal on 7 days',c=>c.wd>=7],
['i50','🍽️','٥٠ أكلة','50 foods','سجّلت ٥٠ أكلة','Logged 50 foods',c=>c.items>=50],
['i200','🍽️','٢٠٠ أكلة','200 foods','سجّلت ٢٠٠ أكلة','Logged 200 foods',c=>c.items>=200],
['wt1','⚖️','الميزان','On the scale','سجّلت وزنك','Logged your weight',c=>c.wn>=1],
['lo1','📉','أول كيلو','First kilo','نزّلت ١ كجم','Lost 1 kg',c=>c.lost>=1],
['lo3','📉','٣ كيلو','3 kg down','نزّلت ٣ كجم','Lost 3 kg',c=>c.lost>=3],
['lo5','🥇','٥ كيلو','5 kg down','نزّلت ٥ كجم','Lost 5 kg',c=>c.lost>=5],
['bk','🛡️','نسخة احتياطية','Backed up','عملت نسخة احتياطية لبياناتك','Backed up your data',c=>c.bk]];
function checkBadges(){const c=stats(),nw=[];BADGES.forEach(b=>{if(!S.badges[b[0]]&&b[6](c)){S.badges[b[0]]=today();nw.push(b)}});if(nw.length){save();const b=nw[0];setTimeout(()=>toast('🏅 '+X('إنجاز جديد: ','New badge: ')+X(b[2],b[3])),400)}return c}
function streakCard(c){return `<div class="card strk" id="stk"><div class="row"><span>🔥 <b>${nu(c.ls)}</b> ${X('يوم تسجيل ورا بعض','day logging streak')}</span><span class="small">${S.goal?'🎯 '+nu(c.gs)+' '+X('على الهدف','on goal'):''}</span></div></div>`}
function vBadges(){const c=stats();let h=`<h1>${X('الإنجازات','Streaks & badges')}</h1><div class="two"><div class="card"><div class="big">${nu(c.ls)}</div><div class="small">🔥 ${X('تسجيل ورا بعض (أطول: ','logging streak (best: ')}${nu(c.lb)})</div></div><div class="card"><div class="big">${nu(c.gs)}</div><div class="small">🎯 ${X('على الهدف (أطول: ','on goal (best: ')}${nu(c.gb)})</div></div></div>
 <p class="small">${X('اليوم "على الهدف" يعني سجّلت وما عديتش الهدف بأكتر من ٥٪ وأكلت على الأقل ٦٠٪ منه (لو هدفك تزوّد: توصل ٩٥٪ أو أكتر). الستريك ما بيتكسرش قبل ما اليوم يخلص.','A day is "on goal" if you logged, stayed within 105% of your goal and ate at least 60% of it (for weight gain: reach 95% or more). A streak is not broken until the day ends.')}</p><div class="badges">`;
 BADGES.forEach(b=>{const on=S.badges[b[0]];h+=`<div class="bdg ${on?'on':''}"><div class="bi">${b[1]}</div><b>${X(b[2],b[3])}</b><small>${X(b[4],b[5])}</small>${on?`<small class="ok">${dfull(on)}</small>`:''}</div>`});
 $('#sub').innerHTML=h+'</div>'}
/* ---------- 6. weekly report ---------- */
function repData(off){const days=[...Array(7)].map((_,i)=>addDays(today(),-6-off*7+i));const lg=days.filter(isLogged);const tt=lg.map(d=>totals(d));const avg=k=>lg.length?tt.reduce((a,x)=>a+x[k],0)/lg.length:0;
 const g=S.goal;const on=lg.filter(onGoal).length;const wat=days.reduce((a,d)=>a+(S.water[d]||0),0)/7;
 const ws=S.weights.filter(e=>e.d>=days[0]&&e.d<=days[6]).sort((a,b)=>a.d<b.d?-1:1);
 return{days,lg,k:avg('k'),p:avg('p'),cb:avg('cb'),f:avg('f'),on,g,wat,dw:ws.length>1?ws[ws.length-1].v-ws[0].v:null,tt:Object.fromEntries(days.map(d=>[d,isLogged(d)?totals(d).k:0]))}}
function repText(r,pr){const L=[];L.push(X('تقرير سعراتي الأسبوعي','Saraty weekly report'));L.push(dfull(r.days[0])+' - '+dfull(r.days[6]));L.push(X('أيام التسجيل: ','Days logged: ')+r.lg.length+'/7');
 if(r.lg.length){L.push(X('متوسط السعرات: ','Average calories: ')+Math.round(r.k)+(r.g?' ('+X('الهدف ','goal ')+Math.round(r.g)+')':''));L.push(X('بروتين: ','Protein: ')+Math.round(r.p)+X(' جم · كارب: ',' g · Carbs: ')+Math.round(r.cb)+X(' جم · دهون: ',' g · Fat: ')+Math.round(r.f)+X(' جم',' g'))}
 if(r.g)L.push(X('أيام على الهدف: ','Days on goal: ')+r.on+'/'+r.lg.length);return L.join('\n')}
function vReport(){const r=repData(0),pr=repData(1);const g=r.g;
 let h=`<h1>${X('تقرير الأسبوع','Weekly report')}</h1><p class="sub">${dfull(r.days[0])} - ${dfull(r.days[6])}</p>`;
 if(!r.lg.length){$('#sub').innerHTML=h+`<div class="empty">${X('لسه ما سجّلتش حاجة الأسبوع ده. سجّل أكلك والتقرير هيظهر هنا.','Nothing logged this week yet. Log your food and the report will appear here.')}</div>`;return}
 const dl=(a,b)=>{if(!pr.lg.length)return '';const d=a-b;return `<small class="${d>0?'up':'dn2'}">${d>0?'▲':'▼'} ${nu(Math.abs(Math.round(d)))} ${X('عن الأسبوع اللي فات','vs last week')}</small>`};
 h+=`<div class="card"><div class="stats" style="margin:0"><div><b>${NV(r.k)}</b><span class="small">${X('متوسط السعرات','avg kcal')}</span>${dl(r.k,pr.k)}</div><div><b>${nu(r.lg.length)}/٧`.replace('/٧',AR?'/٧':'/7')+`</b><span class="small">${X('أيام التسجيل','days logged')}</span></div>${g?`<div><b>${nu(r.on)}/${nu(r.lg.length)}</b><span class="small">${X('على الهدف','on goal')}</span></div>`:''}</div></div>
 <div class="card"><div class="stats" style="margin:0"><div><b>${fmt(r.p)}</b><span class="small">${X('بروتين جم','protein g')}</span>${dl(r.p,pr.p)}</div><div><b>${fmt(r.cb)}</b><span class="small">${X('كارب جم','carbs g')}</span></div><div><b>${fmt(r.f)}</b><span class="small">${X('دهون جم','fat g')}</span></div></div>
 <div class="small" style="margin-top:8px">${X('المتوسطات على الأيام اللي سجّلت فيها بس.','Averages cover only the days you logged.')}</div></div>`;
 const W=320,H=140,P=22,mx=Math.max(g||0,...Object.values(r.tt),1)*1.1,bw=(W-2*P)/7;
 let sv=`<svg viewBox="0 0 ${W} ${H}" width="100%" style="direction:ltr">`;r.days.forEach((d,i)=>{const k=r.tt[d],bh=k/mx*(H-P-14),x=P+i*bw+4;sv+=`<rect x="${x}" y="${H-P-bh}" width="${bw-8}" height="${bh}" rx="4" fill="${g&&k>g*1.05?'#dc2626':'#14b8a6'}" opacity="${k?1:.15}"/><text x="${x+(bw-8)/2}" y="${H-7}" font-size="9" text-anchor="middle" style="fill:var(--m)">${dshort(d)}</text>`});
 if(g){const y=H-P-g/mx*(H-P-14);sv+=`<line x1="${P}" x2="${W-P}" y1="${y}" y2="${y}" stroke="#f59e0b" stroke-dasharray="4 3"/>`}
 h+=`<div class="card"><b>${X('السعرات كل يوم','Calories per day')}</b>${sv}</svg>${g?`<div class="small">- - ${X('هدفك','your goal')} ${NV(g)}</div>`:''}</div>`;
 const best=g&&r.lg.length?[...r.lg].sort((a,b)=>Math.abs(r.tt[a]-g)-Math.abs(r.tt[b]-g))[0]:null;
 let ins=[];if(g){const pc=r.k/g;ins.push(pc>1.05?X('متوسطك أعلى من الهدف بحوالي '+nu(Math.round((pc-1)*100))+'٪.','Your average is about '+Math.round((pc-1)*100)+'% above goal.'):pc<.8?X('متوسطك أقل من الهدف بكتير. متأكد إنك بتسجّل كل حاجة؟','Your average is well under goal. Are you logging everything?'):X('متوسطك قريب من الهدف. كمّل.','Your average is close to your goal. Keep going.'))}
 const sh=(r.p*4)/((r.p*4+r.cb*4+r.f*9)||1);ins.push(sh<.15?X('البروتين قليل ('+nu(Math.round(sh*100))+'٪ من السعرات). جرّب بيض أو فراخ أو زبادي.','Protein is low ('+Math.round(sh*100)+'% of calories). Try eggs, chicken or yogurt.'):X('نسبة البروتين '+nu(Math.round(sh*100))+'٪ من السعرات.','Protein is '+Math.round(sh*100)+'% of your calories.'));
 if(r.dw!==null)ins.push(X('وزنك اتغيّر ','Your weight changed ')+(r.dw>0?'+':r.dw<0?'−':'')+fmt(Math.abs(r.dw))+X(' كجم الأسبوع ده.',' kg this week.'));
 if(best)ins.push(X('أحسن يوم: ','Best day: ')+dshort(best)+' ('+NV(r.tt[best])+' '+X('سعرة','kcal')+')');
 if(r.wat)ins.push(X('متوسط المية: ','Average water: ')+fmt(r.wat)+X(' كوباية في اليوم',' cups a day'));
 h+=`<div class="card"><b>${X('ملاحظات','Notes')}</b><ul class="ul">${ins.map(x=>'<li>'+x+'</li>').join('')}</ul></div><button class="btn ghost" id="rsh">${X('شارك التقرير','Share report')}</button>`;
 $('#sub').innerHTML=h;$('#rsh').onclick=()=>{const t=repText(r,pr);if(navigator.share)navigator.share({text:t}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(t).then(()=>toast(X('اتنسخ','Copied')))}}
/* ---------- 11. weight goal projection ---------- */
function projection(){const w=[...S.weights].sort((a,b)=>a.d<b.d?-1:1);if(!S.wg||!w.length)return null;const cur=w[w.length-1],t=S.wg.t;if(Math.abs(cur.v-t)<.15)return{st:'reached',cur:cur.v,t};
 const cut=addDays(cur.d,-28),ws=w.filter(e=>e.d>=cut);let rate=null,src='';
 if(ws.length>=2){const x0=new Date(ws[0].d+'T12:00:00').getTime(),xs=ws.map(e=>(new Date(e.d+'T12:00:00')-x0)/864e5),ys=ws.map(e=>e.v),n=xs.length,mx=xs.reduce((a,b)=>a+b)/n,my=ys.reduce((a,b)=>a+b)/n;
  if(xs[n-1]>=6){let nu_=0,de=0;for(let i=0;i<n;i++){nu_+=(xs[i]-mx)*(ys[i]-my);de+=(xs[i]-mx)**2}if(de>0){rate=nu_/de;src='trend'}}}
 if(rate===null&&S.profile&&S.goal&&typeof suggest==='function'){const sg=suggest(S.profile);if(sg){rate=(S.goal-sg.tdee)/7700;src='goal'}}
 if(rate===null)return{st:'nodata',cur:cur.v,t};
 const need=t-cur.v;if(need*rate<=0||Math.abs(rate)<.004)return{st:need*rate<=0&&Math.abs(rate)>=.004?'away':'flat',cur:cur.v,t,rate,src};
 const days=Math.ceil(need/rate);if(days>730)return{st:'slow',cur:cur.v,t,rate,src,days};
 return{st:'ok',cur:cur.v,t,rate,src,days,date:addDays(cur.d,days),base:cur.d}}
function chart(w){const W=320,H=180,P=28,pj=projection(),t=S.wg?S.wg.t:null;const vs=w.map(e=>e.v);if(t!==null)vs.push(t);let lo=Math.min(...vs)-1,hi=Math.max(...vs)+1;
 const t0=new Date(w[0].d+'T12:00:00').getTime();let t1=new Date(w[w.length-1].d+'T12:00:00').getTime();const lastT=t1;if(pj&&pj.st==='ok')t1=new Date(pj.date+'T12:00:00').getTime();
 const X_=ms=>t1===t0?W/2:P+(ms-t0)/(t1-t0)*(W-2*P-6),Y=v=>H-P-(v-lo)/(hi-lo)*(H-2*P);const wx=e=>X_(new Date(e.d+'T12:00:00').getTime());
 const pts=w.map(e=>wx(e)+','+Y(e.v)).join(' ');const lc=w[w.length-1];
 const dl=ms=>new Date(ms).toLocaleDateString(LOC,{day:'numeric',month:'short'});
 let s=`<svg viewBox="0 0 ${W} ${H}" width="100%" style="direction:ltr"><line x1="${P}" y1="${H-P}" x2="${W-P/2}" y2="${H-P}" style="stroke:var(--b)"/><line x1="${P}" y1="${P/2}" x2="${P}" y2="${H-P}" style="stroke:var(--b)"/>
 <text x="2" y="${Y(hi)+4}" font-size="10" style="fill:var(--m)">${fmt(hi)}</text><text x="2" y="${Y(lo)+4}" font-size="10" style="fill:var(--m)">${fmt(lo)}</text>`;
 if(t!==null)s+=`<line x1="${P}" x2="${W-P/2}" y1="${Y(t)}" y2="${Y(t)}" stroke="#f59e0b" stroke-dasharray="5 4"/><text x="${W-P/2}" y="${Y(t)-4}" text-anchor="end" font-size="10" fill="#f59e0b">${X('الهدف','Goal')} ${fmt(t)}</text>`;
 if(pj&&pj.st==='ok')s+=`<line x1="${wx(lc)}" y1="${Y(lc.v)}" x2="${X_(t1)}" y2="${Y(t)}" stroke="#f59e0b" stroke-width="2" stroke-dasharray="3 4"/><circle cx="${X_(t1)}" cy="${Y(t)}" r="5" fill="#f59e0b"/><text x="${W-P/2}" y="${H-8}" text-anchor="end" font-size="10" fill="#f59e0b">${dl(t1)}</text>`;
 s+=`<polyline points="${pts}" fill="none" stroke="#14b8a6" stroke-width="2.5" stroke-linejoin="round"/>${w.map(e=>`<circle cx="${wx(e)}" cy="${Y(e.v)}" r="4" fill="#14b8a6"/>`).join('')}
 <text x="${P}" y="${H-8}" font-size="10" style="fill:var(--m)">${dl(t0)}</text>${pj&&pj.st==='ok'?'':`<text x="${W-P/2}" y="${H-8}" text-anchor="end" font-size="10" style="fill:var(--m)">${dl(lastT)}</text>`}</svg>`;return s}
function wCard(){const pj=projection();let msg='';
 if(S.wg){if(!S.weights.length)msg=X('سجّل وزنك النهارده عشان نحسب هتوصل إمتى.','Log your weight today to project when you will reach it.');
  else if(pj.st==='reached')msg=`🎉 ${X('وصلت لهدفك!','You reached your goal!')}`;
  else if(pj.st==='ok'){const wk=pj.days/7,pw=Math.abs(pj.rate*7);msg=`📅 ${X('هتوصل لـ','You should reach')} <b>${fmt(pj.t)} ${X('كجم','kg')}</b> ${X('تقريبًا يوم','around')} <b>${dfull(pj.date)}</b> (${X('بعد حوالي','in about')} ${wk<9?nu(Math.max(1,Math.round(wk)))+' '+X('أسبوع','weeks'):nu(Math.round(wk/4.345))+' '+X('شهر','months')}).<div class="small">${pj.src==='trend'?X('على أساس وتيرتك الفعلية آخر ٤ أسابيع: ','Based on your actual pace over the last 4 weeks: ')+fmt(pw)+X(' كجم في الأسبوع.',' kg per week.'):X('تقدير من هدف السعرات مش من وزنك الفعلي (سجّل وزنك أسبوعين على الأقل لتقدير أدق).','Estimated from your calorie goal, not your logged weight (log your weight for 1-2 weeks for a better estimate).')}</div>`}
  else if(pj.st==='away')msg=`⚠️ ${X('وزنك ماشي عكس الهدف حاليًا. راجع هدف السعرات.','Your weight is moving away from the goal right now. Review your calorie goal.')}`;
  else if(pj.st==='slow')msg=`🐢 ${X('الوتيرة الحالية بطيئة جدًا (أكتر من سنتين). زوّد الفرق في السعرات شوية.','The current pace is very slow (over 2 years). Adjust your calories a bit.')}`;
  else if(pj.st==='flat')msg=X('وزنك ثابت تقريبًا. سجّل كام أسبوع عشان نحسب الوتيرة.','Your weight is about flat. Log a few more weeks to get a pace.');
  else msg=X('محتاجين وزنين على الأقل (بينهم أسبوع) أو بياناتك في الإعدادات عشان نحسب.','We need two weights a week apart, or your profile in Settings, to calculate.')}
 return `<div class="card"><b>🎯 ${X('هدف الوزن','Weight goal')}</b><div class="row" style="margin-top:8px"><input id="wgt" type="number" step="0.1" inputmode="decimal" placeholder="${X('الوزن المستهدف (كجم)','Target weight (kg)')}" value="${S.wg?S.wg.t:''}"><button class="btn sm" id="wgs">${X('احفظ','Save')}</button></div>${msg?`<div class="msg" style="margin-top:10px">${msg}</div>`:''}${S.wg?`<button class="btn red sm" id="wgc" style="margin-top:6px">${X('امسح الهدف','Remove goal')}</button>`:''}<div class="small" style="margin-top:6px">${X('التاريخ تقدير مش ضمان. الوزن بيتغير بالتعب والمية والملح.','The date is an estimate, not a promise. Weight moves with water, salt and sleep.')}</div></div>`}
function bindW(){const s=$('#wgs');if(!s)return;s.onclick=()=>{const v=parseFloat($('#wgt').value);if(!(v>20&&v<400)){alert(X('اكتب وزن مستهدف صحيح بالكيلو','Enter a valid target weight in kg'));return}S.wg={t:Math.round(v*10)/10};save();vWeight()};const c=$('#wgc');if(c)c.onclick=()=>{S.wg=null;save();vWeight()}}
/* ---------- 13. backup and restore ---------- */
const EXTRA=['ram','nudge','diet','wid','steps','mood','hm','flex','fast','chal','ask'];
const KNOWN=['goal','profile','log','weights','recent','custom','fav','plan','checked','water','wcup','badges','rem','wg','lastBackup','plans'];
function backupObj(){S.lastBackup=Date.now();save();return{app:'saraty',v:2,exported:new Date().toISOString(),data:S}}
function bdate(){return dkey(new Date())}
async function exportFile(){const txt=JSON.stringify(backupObj());const name='saraty-backup-'+bdate()+'.json';const f=new File([txt],name,{type:'application/json'});
 try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name});toast(X('اتحفظت النسخة','Backup saved'));return}}catch(e){if(e&&e.name==='AbortError')return}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();a.remove();toast(X('اتنزّلت النسخة','Backup downloaded'))}
function parseBackup(txt){let o;const NOP=['__proto__','constructor','prototype'];try{o=JSON.parse(txt,(k,v)=>NOP.includes(k)?undefined:v)}catch(e){return{err:X('الملف مش نسخة سعراتي صالحة (مش JSON).','Not a valid Saraty backup (not JSON).')}}
 const d=o&&o.app==='saraty'&&o.data?o.data:o;if(!d||typeof d!=='object'||Array.isArray(d)||typeof d.log!=='object'||d.log===null||Array.isArray(d.log))return{err:X('الملف مش نسخة سعراتي صالحة.','This is not a valid Saraty backup.')};
 const c={},td=dkey(new Date()),DR=/^\d{4}-\d{2}-\d{2}$/,num=(v,lo,hi,df)=>{v=+v;return(v===v&&isFinite(v)&&v>=lo&&v<=hi)?v:df},str=(v,n)=>String(v==null?'':v).slice(0,n),isO=v=>v&&typeof v==='object'&&!Array.isArray(v);
 KNOWN.forEach(k=>{if(d[k]!==undefined)c[k]=d[k]});const log={};
 Object.keys(c.log).forEach(day=>{if(DR.test(day)&&day<=td&&Array.isArray(c.log[day])){const a=c.log[day].filter(i=>i&&typeof i==='object'&&isFinite(i.k)&&i.k>=0&&i.k<=20000&&isFinite(i.q)&&i.q>0&&i.q<=100&&typeof i.n==='string').slice(0,300).map(i=>{const o={id:i.id,n:str(i.n,80),s:str(i.s,60),k:+i.k,p:num(i.p,0,2000,0),cb:num(i.cb,0,2000,0),f:num(i.f,0,2000,0),q:+i.q,m:['b','l','d','s'].includes(i.m)?i.m:'s'};if(typeof i.na==='string')o.na=str(i.na,80);if(typeof i.sa==='string')o.sa=str(i.sa,60);if(i.t!=null)o.t=num(i.t,0,4e12,0);return o});if(a.length)log[day]=a}});c.log=log;
 const wm={};(Array.isArray(c.weights)?c.weights:[]).forEach(e=>{if(e&&DR.test(e.d)&&e.d<=td&&isFinite(e.v)&&+e.v>=20&&+e.v<=400)wm[e.d]=Math.round(+e.v*10)/10});c.weights=Object.keys(wm).sort().map(d=>({d,v:wm[d]}));
 c.custom=(Array.isArray(c.custom)?c.custom:[]).filter(f=>f&&typeof f.n==='string'&&f.n.trim()&&isFinite(f.k)&&f.k>=0&&f.k<=5000).slice(0,500).map(f=>({id:f.id,n:str(f.n,60),a:'',c:'My foods',s:str(f.s,40),k:Math.round(+f.k),p:num(f.p,0,500,0),cb:num(f.cb,0,500,0),f:num(f.f,0,500,0)}));
 ['recent','fav'].forEach(k=>{c[k]=Array.isArray(c[k])?c[k].filter(x=>isFinite(x)).slice(0,500):[]});
 const w={};if(isO(c.water))Object.keys(c.water).forEach(k=>{if(DR.test(k)&&k<=td){const n=Math.round(num(c.water[k],0,30,0));if(n)w[k]=n}});c.water=w;
 c.goal=num(c.goal,500,10000,0);c.wcup=Math.round(num(c.wcup,1,30,8));
 c.wg=isO(c.wg)&&num(c.wg.t,20,400,0)?{t:+c.wg.t}:null;
 const P=c.profile;c.profile=isO(P)&&num(P.a,10,120,0)&&num(P.h,100,250,0)&&num(P.w,20,400,0)?{sex:P.sex==='f'?'f':'m',a:+P.a,h:+P.h,w:+P.w,act:[1.2,1.375,1.55,1.725].includes(+P.act)?+P.act:1.375,goal:['lose','keep','gain'].includes(P.goal)?P.goal:'lose'}:null;
 ['badges','rem','checked','plans'].forEach(k=>{if(!isO(c[k]))delete c[k]});c.lastBackup=num(c.lastBackup,0,4e12,0);
 EXTRA.forEach(k=>{if(isO(d[k]))c[k]=d[k]});
 {const pl={};if(isO(c.plan))Object.keys(c.plan).forEach(d=>{if(!DR.test(d)||d<td)return;const o=c.plan[d];if(!isO(o))return;const r={};['b','l','d','s'].forEach(m=>{if(Array.isArray(o[m])){const a=o[m].filter(x=>x&&isFinite(x.id)).slice(0,50).map(x=>({id:+x.id,q:num(x.q,.5,20,1)}));if(a.length)r[m]=a}});if(Object.keys(r).length)pl[d]=r});c.plan=pl}
 return{c,days:Object.keys(log).length,items:Object.values(log).reduce((a,x)=>a+x.length,0),w:c.weights.length,cu:c.custom.length,when:o.exported||null}}
function applyBackup(p,mode){localStorage.setItem('saraty.prev',JSON.stringify(S));const b=p.c;
 if(mode==='replace'){const n=Object.assign({goal:0,profile:null,log:{},weights:[],recent:[],custom:[],fav:[],plan:{},checked:{}},b);S=n;S.lastBackup=S.lastBackup||0}
 else{Object.keys(b.log).forEach(d=>{if(!isLogged(d))S.log[d]=b.log[d]});const have=new Set(S.weights.map(e=>e.d));b.weights.forEach(e=>{if(!have.has(e.d))S.weights.push(e)});const ci=new Set(S.custom.map(f=>f.id));b.custom.forEach(f=>{if(!ci.has(f.id))S.custom.push(f)});
  S.fav=[...new Set([...(S.fav||[]),...b.fav])];Object.keys(b.water||{}).forEach(d=>{if(!(d in S.water))S.water[d]=b.water[d]});if(!S.goal&&b.goal)S.goal=b.goal;if(!S.profile&&b.profile)S.profile=b.profile;if(!S.wg&&b.wg)S.wg=b.wg;Object.assign(S.badges||{},b.badges||{},S.badges||{})}
 SXD();save()}
function restoreFlow(txt){const p=parseBackup(txt);if(p.err){alert(p.err);return}
 sheet(`${sHead(X('استعادة نسخة','Restore backup'))}<div class="msg">${X('لقينا في النسخة:','Found in this backup:')} <b>${nu(p.days)}</b> ${X('يوم','days')} · <b>${nu(p.items)}</b> ${X('أكلة مسجّلة','logged foods')} · <b>${nu(p.w)}</b> ${X('وزن','weights')}${p.cu?' · <b>'+nu(p.cu)+'</b> '+X('أكلة من عندك','custom foods'):''}${p.when?'<br><span class="small">'+X('اتعملت: ','Made: ')+new Date(p.when).toLocaleString(LOC)+'</span>':''}</div>
 <button class="btn" id="rpl">${X('استبدل بياناتي بالنسخة','Replace my data with this backup')}</button><button class="btn ghost" id="rmg" style="margin-top:8px">${X('ادمج (ما يمسحش اللي عندي)','Merge (keep what I have)')}</button>
 <p class="small">${X('بنحفظ نسخة من بياناتك الحالية قبل الاستعادة وتقدر ترجّعها.','We keep a copy of your current data before restoring, so you can undo.')}</p>`,()=>{
  $('#rpl').onclick=()=>{applyBackup(p,'replace');closeSheet();toast(X('اتستعادت النسخة','Backup restored'));state.tab='day';render()};$('#rmg').onclick=()=>{applyBackup(p,'merge');closeSheet();toast(X('اتدمجت النسخة','Backup merged'));state.tab='day';render()}})}
function backupAge(){if(!S.lastBackup)return Infinity;return(Date.now()-S.lastBackup)/864e5}
function hasData(){return Object.keys(S.log).some(isLogged)||S.weights.length>0}
function backupBanner(){if(!hasData()||backupAge()<7||localStorage.getItem('saraty.bnx')===today())return '';
 return `<div class="msg warn" id="bkn">💾 ${S.lastBackup?X('آخر نسخة احتياطية من '+nu(Math.floor(backupAge()))+' يوم.','Your last backup was '+Math.floor(backupAge())+' days ago.'):X('لسه ما عملتش نسخة احتياطية. لو مسحت التطبيق بياناتك هتضيع.','You have not made a backup yet. If the app is wiped, your data is lost.')} <a href="#" id="bkg">${X('اعمل نسخة','Back up now')}</a> · <a href="#" id="bkl">${X('بعدين','Later')}</a></div>`}
function bindBanner(){const g=$('#bkg');if(!g)return;g.onclick=e=>{e.preventDefault();state.tab='more';state.sub='backup';render()};$('#bkl').onclick=e=>{e.preventDefault();localStorage.setItem('saraty.bnx',today());$('#bkn').remove()}}
function vBackup(){const prev=localStorage.getItem('saraty.prev');let pe='';
 $('#sub').innerHTML=`<h1>${X('نسخة احتياطية واستعادة','Backup & restore')}</h1><div class="msg ${backupAge()<7?'':'warn'}">${S.lastBackup?X('آخر نسخة: ','Last backup: ')+new Date(S.lastBackup).toLocaleString(LOC):X('لسه ما عملتش نسخة.','No backup yet.')}</div>
 <p class="small">${X('بياناتك على موبايلك بس. لو مسحت بيانات المتصفح أو التطبيق أو غيّرت الموبايل هتضيع. احتفظ بالنسخة في واتساب أو درايف أو إيميلك.','Your data lives only on this device. Clearing browser or app data, or changing phones, erases it. Keep the backup file in WhatsApp, Drive or email.')}</p>
 <div class="card"><b>${X('احفظ نسخة','Save a backup')}</b><button class="btn" id="bx" style="margin-top:8px">${X('احفظ / شارك ملف النسخة','Save / share backup file')}</button><button class="btn ghost" id="bc" style="margin-top:8px">${X('انسخ كنص (تلزقه في ملاحظات أو واتساب)','Copy as text (paste into notes or chat)')}</button></div>
 <div class="card"><b>${X('استعد نسخة','Restore a backup')}</b><input type="file" id="bf" accept=".json,application/json" style="margin-top:8px"><textarea id="bt" rows="3" placeholder="${X('أو الزق نص النسخة هنا','Or paste the backup text here')}" style="width:100%;margin-top:8px;padding:10px;border-radius:12px;border:1px solid var(--b);font:inherit;background:var(--c);color:var(--t)"></textarea><button class="btn ghost" id="br" style="margin-top:8px">${X('استعد من النص','Restore from text')}</button>
 ${prev?`<button class="btn red" id="bu" style="margin-top:8px">${X('تراجع عن آخر استعادة','Undo last restore')}</button>`:''}</div><div class="small" id="ps"></div>`;
 $('#bx').onclick=async()=>{await exportFile();vBackup()};$('#bc').onclick=()=>{const t=JSON.stringify(backupObj());(navigator.clipboard?navigator.clipboard.writeText(t).then(()=>true):Promise.reject()).then(()=>{toast(X('اتنسخ. الزقه في مكان آمن.','Copied. Paste it somewhere safe.'));vBackup()}).catch(()=>{prompt(X('انسخ النص ده','Copy this text'),t)})};
 $('#bf').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>restoreFlow(String(r.result));r.readAsText(f)};
 $('#br').onclick=()=>{const t=$('#bt').value.trim();if(!t){alert(X('الزق النص الأول','Paste the text first'));return}restoreFlow(t)};
 const bu=$('#bu');if(bu)bu.onclick=()=>{if(!confirm(X('ترجّع بياناتك زي ما كانت قبل آخر استعادة؟','Return to your data from before the last restore?')))return;try{S=Object.assign({goal:0,profile:null,log:{},weights:[],recent:[],custom:[],fav:[],plan:{},checked:{}},JSON.parse(prev));SXD();save();localStorage.removeItem('saraty.prev');toast(X('اترجّعت','Undone'));vBackup()}catch(e){alert('Error')}};
 if(navigator.storage&&navigator.storage.persisted)navigator.storage.persisted().then(p=>{$('#ps').textContent=p?X('التخزين محمي من المسح التلقائي.','Storage is protected from automatic eviction.'):X('المتصفح ممكن يمسح التخزين لو الموبايل مزنوق في المساحة، فالنسخة الاحتياطية مهمة.','The browser may clear storage if the phone runs low on space, so backups matter.')})}
function initPersist(){try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}}
/* ---------- 4. reminders ---------- */
const RLBL={b:[['وقت الفطار 🍳','Breakfast time 🍳'],['سجّل فطارك في سعراتي','Log your breakfast in Saraty']],l:[['وقت الغدا ☀️','Lunch time ☀️'],['سجّل غداك في سعراتي','Log your lunch in Saraty']],d:[['وقت العشا 🌙','Dinner time 🌙'],['سجّل عشاك في سعراتي','Log your dinner in Saraty']],
 w:[['اشرب مية 💧','Drink water 💧'],['كوباية مية دلوقتي','Time for a glass of water']],g:[['وزن الأسبوع ⚖️','Weekly weigh-in ⚖️'],['اوزن نفسك وسجّل وزنك','Weigh yourself and log it']]};
const hm=t=>{const[a,b]=String(t||'0:0').split(':');return[+a||0,+b||0]};
function remEvents(from,to){const out=[],R=S.rem;for(let o=-1;o<=3;o++){const base=new Date(from);base.setHours(0,0,0,0);base.setDate(base.getDate()+o);
 const at=(h,m)=>{const x=new Date(base);x.setHours(h,m,0,0);return x.getTime()};const add=(k,ts)=>{if(ts>from&&ts<=to)out.push({k,ts})};
 ['b','l','d'].forEach(k=>{if(R[k]&&R[k].on){const[h,m]=hm(R[k].t);add(k,at(h,m))}});
 if(R.w&&R.w.on){for(let h=9;h<=21;h+=(+R.w.every||2))add('w',at(h,0))}
 if(R.g&&R.g.on&&base.getDay()===+R.g.day){const[h,m]=hm(R.g.t);add('g',at(h,m))}}
 return out.sort((a,b)=>a.ts-b.ts)}
function notify(k){const[ti,bo]=RLBL[k].map(x=>X(x[0],x[1]));const o={body:bo,icon:'icon.svg',tag:'saraty-'+k,lang:AR?'ar':'en',dir:AR?'rtl':'ltr'};
 if(!('Notification'in window)||Notification.permission!=='granted')return;
 if(navigator.serviceWorker&&navigator.serviceWorker.getRegistration)navigator.serviceWorker.getRegistration().then(r=>r?r.showNotification(ti,o):new Notification(ti,o)).catch(()=>{try{new Notification(ti,o)}catch(e){}});else try{new Notification(ti,o)}catch(e){}}
let remT=null;
function scheduleRem(){clearTimeout(remT);SXD();if(!S.rem.on||!('Notification'in window)||Notification.permission!=='granted')return;const now=Date.now(),ev=remEvents(now,now+864e5*3);if(!ev.length)return;const n=ev[0];
 remT=setTimeout(()=>{const t=Date.now();if(t>=n.ts-1500)notify(n.k);scheduleRem()},Math.min(Math.max(n.ts-now,1000),6*36e5))}
function missedRem(){if(!S.rem||!S.rem.on)return[];const last=+localStorage.getItem('saraty.rs')||0,now=Date.now();localStorage.setItem('saraty.rs',String(now));if(!last)return[];return remEvents(Math.max(last,now-3*36e5),now).filter(e=>e.k!=='w').slice(-3)}
let missedList=[];
function checkMissed(){missedList=missedRem();if(missedList.length&&state.tab==='day')render()}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){scheduleRem();checkMissed()}});
function missedBanner(){if(!missedList.length)return '';return `<div class="msg warn">🔔 ${X('فاتك: ','You missed: ')}${missedList.map(e=>X(RLBL[e.k][0][0],RLBL[e.k][0][1])+' ('+new Date(e.ts).toLocaleTimeString(LOC,{hour:'2-digit',minute:'2-digit'})+')').join(' · ')}</div>`}
function icsFile(){const R=S.rem,d0=today().replace(/-/g,''),L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Saraty//Reminders//EN','CALSCALE:GREGORIAN'];let n=0;
 const ev=(k,h,m,rule)=>{const[ti,bo]=RLBL[k].map(x=>X(x[0],x[1]));const p=v=>String(v).padStart(2,'0');n++;L.push('BEGIN:VEVENT','UID:saraty-'+k+'-'+n+'-'+d0+'@saraty','DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d+/g,''),'DTSTART:'+d0+'T'+p(h)+p(m)+'00','DURATION:PT10M','RRULE:'+rule,'SUMMARY:'+ti,'DESCRIPTION:'+bo,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+ti,'TRIGGER:PT0M','END:VALARM','END:VEVENT')};
 ['b','l','d'].forEach(k=>{if(R[k].on){const[h,m]=hm(R[k].t);ev(k,h,m,'FREQ=DAILY')}});if(R.w.on)for(let h=9;h<=21;h+=(+R.w.every||2))ev('w',h,0,'FREQ=DAILY');
 if(R.g.on){const[h,m]=hm(R.g.t);ev('g',h,m,'FREQ=WEEKLY;BYDAY='+['SU','MO','TU','WE','TH','FR','SA'][+R.g.day])}L.push('END:VCALENDAR');return L.join('\r\n')}
async function saveIcs(){if(!icsFile().includes('BEGIN:VEVENT')){alert(X('فعّل تذكير واحد على الأقل الأول','Turn on at least one reminder first'));return}const txt=icsFile(),f=new File([txt],'saraty-reminders.ics',{type:'text/calendar'});
 try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return}}catch(e){if(e&&e.name==='AbortError')return}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/calendar'}));a.download='saraty-reminders.ics';document.body.appendChild(a);a.click();a.remove()}
function vRem(){const R=S.rem,ok='Notification'in window,perm=ok?Notification.permission:'unsupported';const days=[X('الأحد','Sunday'),X('الاتنين','Monday'),X('التلات','Tuesday'),X('الأربع','Wednesday'),X('الخميس','Thursday'),X('الجمعة','Friday'),X('السبت','Saturday')];
 const line=(k,t)=>`<div class="row" style="margin:8px 0"><label class="sw"><input type="checkbox" data-on="${k}" ${R[k].on?'checked':''}> ${t}</label>${k==='w'?`<select data-ev style="width:auto">${[1,2,3,4].map(n=>`<option value="${n}" ${+R.w.every===n?'selected':''}>${X('كل '+nu(n)+' ساعة','every '+n+' h')}</option>`).join('')}</select>`:`<input type="time" data-t="${k}" value="${R[k].t}" style="width:auto">`}</div>`;
 $('#sub').innerHTML=`<h1>${X('التذكيرات','Reminders')}</h1>
 <div class="msg ${perm==='granted'?'':'warn'}">${perm==='granted'?X('الإشعارات شغّالة.','Notifications are on.'):perm==='denied'?X('الإشعارات مقفولة من إعدادات المتصفح. افتحها من إعدادات الموقع.','Notifications are blocked. Allow them in your browser site settings.'):perm==='unsupported'?X('المتصفح ده مش بيدعم الإشعارات. استخدم ملف التقويم تحت.','This browser does not support notifications. Use the calendar file below.'):X('محتاج تسمح بالإشعارات.','You need to allow notifications.')}</div>
 ${perm==='default'?`<button class="btn" id="rp" style="margin-bottom:8px">${X('اسمح بالإشعارات','Allow notifications')}</button>`:''}
 <div class="card">${line('b',RLBL.b[0][AR?0:1])}${line('l',RLBL.l[0][AR?0:1])}${line('d',RLBL.d[0][AR?0:1])}${line('w',X('تذكير المية (٩ص - ٩م)','Water reminders (9am-9pm)'))}
 <div class="row" style="margin:8px 0"><label class="sw"><input type="checkbox" data-on="g" ${R.g.on?'checked':''}> ${X('وزن أسبوعي','Weekly weigh-in')}</label><span style="display:flex;gap:6px"><select data-gd style="width:auto">${days.map((n,i)=>`<option value="${i}" ${+R.g.day===i?'selected':''}>${n}</option>`).join('')}</select><input type="time" data-t="g" value="${R.g.t}" style="width:auto"></span></div></div>
 <button class="btn ghost" id="rt">${X('جرّب إشعار دلوقتي','Send a test notification')}</button>
 <div class="card" style="margin-top:12px"><b>📅 ${X('تذكيرات تشتغل والتطبيق مقفول','Reminders that work with the app closed')}</b><p class="small">${X('المتصفحات ما بتسمحش لتطبيق ويب يصحّي الموبايل في وقت محدد من غير سيرفر إشعارات. الإشعارات اللي فوق بتوصل لما التطبيق يكون مفتوح أو شغّال في الخلفية. للتذكير المضمون: نزّل ملف التقويم وافتحه، وتقويم الموبايل هيطلّع التنبيه في ميعاده.','Browsers do not let a web app wake the phone at an exact time without a push server. The notifications above arrive while the app is open or running in the background. For guaranteed reminders, save the calendar file and open it: your phone calendar will alert you on time.')}</p><button class="btn" id="ri">${X('نزّل ملف التقويم (.ics)','Save calendar file (.ics)')}</button></div>`;
 const upd=()=>{R.on=['b','l','d','w','g'].some(k=>R[k].on);save();scheduleRem()};
 const rp=$('#rp');if(rp)rp.onclick=()=>Notification.requestPermission().then(()=>{upd();vRem()});
 document.querySelectorAll('[data-on]').forEach(c=>c.onchange=()=>{R[c.dataset.on].on=c.checked;if(c.checked&&perm==='default'&&ok)Notification.requestPermission().then(()=>{upd();vRem()});else upd()});
 document.querySelectorAll('[data-t]').forEach(c=>c.onchange=()=>{R[c.dataset.t].t=c.value||'08:00';upd()});const ev=$('[data-ev]');if(ev)ev.onchange=()=>{R.w.every=+ev.value;upd()};const gd=$('[data-gd]');if(gd)gd.onchange=()=>{R.g.day=+gd.value;upd()};
 $('#rt').onclick=()=>{if(!ok||Notification.permission!=='granted'){alert(X('اسمح بالإشعارات الأول','Allow notifications first'));return}notify('w')};$('#ri').onclick=saveIcs}
/* ---------- More hub ---------- */
const HUB=[['plans','🗓️',['خطط أكل أسبوعية','Weekly meal plans'],['حسب هدفك: تخسيس أو تثبيت أو زيادة','Matched to lose, maintain or gain']],['recipes','👩‍🍳',['وصفات مصرية','Egyptian recipes'],['بسعرات الفرد محسوبة','Macros per serving']],['compare','⚖️',['قارن أكلتين','Compare foods'],['كشري ولا فتة؟','Koshari or fatta?']],['rests','🍔',['منيو مطاعم','Restaurant menus'],['سعرات تقديرية','Estimated calories']],
 ['report','📊',['تقرير الأسبوع','Weekly report'],['متوسطات والتزام','Averages and adherence']],['badges','🏅',['إنجازات','Streaks & badges'],['ستريك وأوسمة','Keep your streak']],['rem','🔔',['تذكيرات','Reminders'],['وجبات ومية ووزن','Meals, water, weigh-in']],['backup','💾',['نسخة احتياطية','Backup & restore'],['صدّر واستعد بياناتك','Export and restore your data']]];
function vMore(){const sub=state.sub;const fn={plans:vPlans,recipes:vRecipes,compare:vCompare,rests:vRests,report:vReport,badges:vBadges,rem:vRem,backup:vBackup,...(window.SUBV||{})}[sub];
 if(fn){$('#app').innerHTML=`<button class="btn ghost sm" id="mb">${AR?'›':'‹'} ${X('رجوع','Back')}</button><div id="sub"></div>`;$('#mb').onclick=()=>{state.sub=null;render();scrollTo(0,0)};fn();return}
 $('#app').innerHTML=`<h1>${X('المزيد','More')}</h1><div class="hub">${HUB.concat(window.HUBX||[]).map(h=>`<button class="hubi" data-h="${h[0]}"><span class="hi">${h[1]}</span><b>${X(h[2][0],h[2][1])}</b><small>${X(h[3][0],h[3][1])}</small></button>`).join('')}</div>`;
 document.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{state.sub=b.dataset.h;render();scrollTo(0,0)})}
/* ---------- day extras ---------- */
function dayExtras(){SXD();const c=checkBadges();return missedBanner()+backupBanner()+streakCard(c)+waterCard()+(window.DX||[]).map(f=>{try{return f()}catch(e){return''}}).join('')}
function bindDayExtras(){bindWater();bindBanner();(window.DXB||[]).forEach(f=>{try{f()}catch(e){}});const s=$('#stk');if(s)s.onclick=()=>{state.tab='more';state.sub='badges';render()}}
function initExtras(){SXD();(window.INIT||[]).forEach(f=>{try{f()}catch(e){}});initPersist();scheduleRem();setTimeout(checkMissed,800)}
