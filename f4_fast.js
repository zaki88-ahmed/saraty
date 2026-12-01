'use strict';
/* Saraty f4: intermittent fasting timer (manual or scheduled window), tied to the food log. All on-device. */
(function(){
const PLANS=[['14:10',14],['16:8',16],['18:6',18],['20:4',20],['omad',23],['custom',0]];
function FS(){const f=S.fast=Object.assign({mode:'off',plan:'16:8',custom:16,ws:'12:00',cur:null,hist:[],rem:false},(S.fast&&typeof S.fast==='object'&&!Array.isArray(S.fast))?S.fast:{});
 if(!['off','manual','sched'].includes(f.mode))f.mode='off';if(!PLANS.some(p=>p[0]===f.plan))f.plan='16:8';f.custom=Math.max(8,Math.min(24,+f.custom||16));if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(String(f.ws)))f.ws='12:00';
 if(f.cur&&!(typeof f.cur==='object'&&isFinite(f.cur.s)))f.cur=null;if(!Array.isArray(f.hist))f.hist=[];f.rem=!!f.rem;return f}
const gh=()=>{const f=FS();if(f.plan==='custom')return Math.max(8,Math.min(24,+f.custom||16));return(PLANS.find(p=>p[0]===f.plan)||PLANS[1])[1]};
const H=36e5;
const tmS=ts=>new Date(ts).toLocaleTimeString(LOC,{hour:'2-digit',minute:'2-digit'});
const dur=ms=>{ms=Math.max(0,Math.floor(ms/1000));const h=Math.floor(ms/3600),m=Math.floor(ms%3600/60);return nu(h)+X('س ','h ')+nu(pad(m))+X('د','m')};
const planName=()=>{const f=FS();return f.plan==='omad'?X('وجبة واحدة (٢٣:١)','OMAD (23:1)'):f.plan==='custom'?nu(gh())+X(' ساعة صيام',' h fast'):f.plan};
/* state at time `now` */
function stateAt(now){const f=FS(),g=gh();if(f.mode==='manual'){if(f.cur)return{st:'fast',start:f.cur.s,goal:f.cur.s+g*H,el:now-f.cur.s,g};return{st:'idle',g}}
 if(f.mode==='sched'){const[h,m]=hm(f.ws),eh=24-g;const d=new Date(now);
  for(let o=-2;o<=1;o++){const s=new Date(d.getFullYear(),d.getMonth(),d.getDate()+o,h,m).getTime(),e=s+eh*H;
   if(now>=s&&now<e)return{st:'eat',next:e,left:e-now,g,ws:s};
   const ns=new Date(d.getFullYear(),d.getMonth(),d.getDate()+o+1,h,m).getTime();
   if(now>=e&&now<ns)return{st:'fast',start:e,goal:e+g*H,el:now-e,g,ns}}}
 return{st:'idle',g}}
const brokenBy=(sx,now)=>{if(!sx||sx.st!=='fast')return[];const k=dkey(new Date(now));return(S.log[k]||[]).concat(S.log[dkey(new Date(sx.start))]||[]).filter((x,i,a)=>x.t&&x.t>=sx.start&&x.t<=now&&a.indexOf(x)===i)};
function chip(now){const f=FS();if(f.mode==='off')return'';const s=stateAt(now);
 if(s.st==='fast')return'⏳ '+X('صيام ','Fasting ')+dur(s.el)+' / '+nu(s.g)+X('س','h');
 if(s.st==='eat')return'🍽️ '+X('نافذة الأكل بتقفل بعد ','Eating window closes in ')+dur(s.left);
 return'⏳ '+X('جاهز تبدأ صيام','Ready to start a fast')}
function pastScheduled(){const f=FS(),g=gh(),eh=24-g,[h,m]=hm(f.ws),out=[],now=Date.now(),d=new Date();
 for(let o=-1;o>=-7;o--){const s=new Date(d.getFullYear(),d.getMonth(),d.getDate()+o,h,m).getTime(),e=s+eh*H,ns=s+24*H;if(ns>now)continue;
  const k=dkey(new Date(e)),its=(S.log[dkey(new Date(s))]||[]).concat(S.log[dkey(new Date(ns))]||[]).filter(x=>x.t);const inF=its.filter(x=>x.t>=e&&x.t<ns);
  out.push({d:k,ok:its.length?inF.length===0:null,n:inF.length})}return out}
function view(){const host=$('#sub')||$('#app'),f=FS(),now=Date.now(),s=stateAt(now),g=gh();
 const opt=(a,sel)=>a.map(o=>`<option value="${o[0]}"${String(o[0])===String(sel)?' selected':''}>${esc(o[1])}</option>`).join('');
 let h=`<h1>${X('مؤقت الصيام المتقطع','Fasting timer')}</h1><p class="sub">${planName()}</p>`;
 h+=`<div class="chips">${[['off',X('مقفول','Off')],['manual',X('يدوي','Manual')],['sched',X('بجدول','Scheduled')]].map(([k,n])=>`<button class="chip ${f.mode===k?'on':''}" data-fm="${k}">${n}</button>`).join('')}</div>`;
 if(f.mode==='off'){h+=`<div class="msg">${X('اختار يدوي (تدوس ابدأ وانهي) أو بجدول (نافذة أكل ثابتة كل يوم).','Choose Manual (tap start and end) or Scheduled (a fixed eating window each day).')}</div>`}
 else{
  const pct=s.st==='fast'?s.el/(s.g*H):s.st==='eat'?0:0;
  const big=s.st==='fast'?dur(s.el):s.st==='eat'?dur(s.left):'--';
  const sub=s.st==='fast'?X('الهدف '+nu(s.g)+' ساعة · ينتهي '+tmS(s.goal),'Goal '+s.g+' h · ends '+tmS(s.goal)):s.st==='eat'?X('نافذة الأكل · بتقفل '+tmS(s.next),'Eating window · closes '+tmS(s.next)):X('مفيش صيام شغال','No fast running');
  h+=`<div class="card" style="text-align:center"><div class="ffring" id="ffl">${ring(Math.min(1,pct),false)}</div><div class="big" id="ffb" style="font-size:34px">${big}</div><div class="small" id="ffs">${sub}</div>`;
  if(s.st==='fast'&&s.el>=s.g*H)h+=`<div class="msg" style="margin-top:10px">🎉 ${X('وصلت هدفك!','You reached your goal!')}</div>`;
  if(f.mode==='manual')h+=s.st==='fast'?`<button class="btn red" id="fe" style="margin-top:12px">${X('إنهاء الصيام','End fast')}</button>`:`<button class="btn" id="fs" style="margin-top:12px">${X('ابدأ الصيام','Start fast')}</button>`;
  h+=`</div>`;
  const br=brokenBy(s,now);if(br.length)h+=`<div class="msg warn">${X('سجّلت '+nu(br.length)+' أكلة في وقت الصيام: ','You logged '+br.length+' item(s) during this fast: ')}${esc(br.slice(0,3).map(x=>x.n).join('، '))}</div>`;
  h+=`<div class="card"><b>${X('نقاط','Milestones')}</b><div class="row" style="margin-top:8px">${[12,16,18,24].map(x=>{const ok=s.st==='fast'&&s.el>=x*H;return`<div style="text-align:center;opacity:${ok?1:.45}"><div style="font-size:22px">${ok?'✅':'⚪'}</div><div class="small">${nu(x)}${X(' س',' h')}</div></div>`}).join('')}</div></div>`;
  const hist=f.mode==='manual'?f.hist.slice(-7).reverse().map(x=>({d:dkey(new Date(x.e)),ok:x.e-x.s>=x.g*H,txt:dur(x.e-x.s)})):pastScheduled().map(x=>({d:x.d,ok:x.ok,txt:x.ok===null?X('مفيش بيانات','no data'):x.ok?X('التزمت','kept'):X(nu(x.n)+' أكلة في الصيام',x.n+' item(s) in fast')}));
  h+=`<h2>${X('آخر الأيام','Recent days')}</h2><div class="card">${hist.length?hist.map(x=>`<div class="row small" style="padding:4px 0"><span>${dateLabel(x.d)}</span><b>${x.ok===null?'–':x.ok?'✅':'⚠️'} ${esc(x.txt)}</b></div>`).join(''):`<div class="small">${X('لسه مفيش سجل','Nothing yet')}</div>`}</div>`}
 h+=`<h2>${X('الإعدادات','Settings')}</h2><div class="card"><label class="small">${X('النظام','Plan')}</label><select id="fpl">${opt(PLANS.map(p=>[p[0],p[0]==='omad'?X('وجبة واحدة (٢٣:١)','OMAD (23:1)'):p[0]==='custom'?X('مخصص','Custom'):p[0]]),f.plan)}</select>`;
 if(f.plan==='custom')h+=`<label class="small">${X('ساعات الصيام (٨-٢٤)','Fasting hours (8-24)')}</label><input id="fcu" type="number" inputmode="numeric" value="${f.custom}" min="8" max="24">`;
 if(f.mode==='sched')h+=`<label class="small">${X('بداية نافذة الأكل','Eating window starts')}</label><input id="fws" type="time" value="${f.ws}">`;
 h+=`<div class="row" style="margin-top:10px"><div><b>${X('تذكير','Reminders')}</b><div class="small">${X('وقت بداية ونهاية الصيام (للجدول). بيشتغل والتطبيق مفتوح.','Fast start and end (scheduled mode). Fires while the app is open.')}</div></div><button class="btn sm ${f.rem?'':'ghost'}" id="frm">${f.rem?X('شغّال','On'):X('شغّله','Turn on')}</button></div></div>
 <p class="small">${X('الصيام المتقطع مش مناسب للكل. لو عندك سكر أو ضغط أو حمل أو رضاعة أو بتاخد أدوية، كلّم دكتورك الأول. مش نصيحة طبية.','Fasting is not suitable for everyone. If you have diabetes, take medication, are pregnant or breastfeeding, or have a history of eating disorders, talk to your doctor first. Not medical advice.')}</p>`;
 host.innerHTML=h;
 const re=()=>{save();render()};
 document.querySelectorAll('[data-fm]').forEach(b=>b.onclick=()=>{f.mode=b.dataset.fm;re()});
 const st=$('#fs');if(st)st.onclick=()=>{f.cur={s:Date.now()};re()};
 const en=$('#fe');if(en)en.onclick=()=>{f.hist.push({s:f.cur.s,e:Date.now(),g});f.hist=f.hist.slice(-60);f.cur=null;re();toast(X('اتسجّل ✓','Saved ✓'))};
 $('#fpl').onchange=e=>{f.plan=e.target.value;re()};
 const cu=$('#fcu');if(cu)cu.onchange=e=>{f.custom=Math.max(8,Math.min(24,parseInt(e.target.value)||16));re()};
 const ws=$('#fws');if(ws)ws.onchange=e=>{f.ws=e.target.value||'12:00';re()};
 $('#frm').onclick=async()=>{if(f.rem){f.rem=false;re();scheduleRem();return}
  if(!('Notification'in window)){toast(X('المتصفح ده مش بيدعم الإشعارات','Notifications are not supported here'));return}
  let pm=Notification.permission;if(pm==='default')pm=await Notification.requestPermission();
  if(pm!=='granted'){toast(X('الإشعارات مقفولة من الإعدادات','Notifications are blocked in settings'));return}
  f.rem=true;SXD();S.rem.on=true;save();scheduleRem();view()}}
setInterval(()=>{const b=$('#ffb');if(b&&FS().mode!=='off'){const now=Date.now(),s=stateAt(now);b.textContent=s.st==='fast'?dur(s.el):s.st==='eat'?dur(s.left):'--';const c=$('#fastchip');if(c)c.textContent=chip(now)}else{const c=$('#fastchip');if(c)c.textContent=chip(Date.now())}},15000);
window.SUBV=window.SUBV||{};window.SUBV.fast=view;
window.HUBX=window.HUBX||[];window.HUBX.push(['fast','⏳',['مؤقت الصيام المتقطع','Fasting timer'],['١٦:٨ أو ١٨:٦ أو وجبة واحدة','16:8, 18:6, OMAD or custom']]);
window.DX=window.DX||[];window.DX.push(()=>{const c=chip(Date.now());if(!c)return'';const br=brokenBy(stateAt(Date.now()),Date.now());return`<div class="card fastchip" id="fastcard"><b id="fastchip">${c}</b>${br.length?`<span class="small" style="color:#b45309">⚠️ ${nu(br.length)}</span>`:''}</div>`});
window.DXB=window.DXB||[];window.DXB.push(()=>{const e=$('#fastcard');if(e)e.onclick=()=>{state.tab='more';state.sub='fast';render();scrollTo(0,0)}});
/* timestamp new log entries */
const _lf=logFood;logFood=function(o,meal){const k=(S.log[state.date]||[]).length;_lf(o,meal);if(state.date===today()){const a=S.log[state.date];if(a&&a.length>k){a[a.length-1].t=Date.now();save()}}};
/* reminders */
RLBL.fs=[['بدأ وقت الصيام ⏳','Your fast starts ⏳'],['نافذة الأكل قفلت','Your eating window has closed']];
RLBL.fe=[['نافذة الأكل فتحت 🍽️','Eating window open 🍽️'],['وصلت هدف الصيام. سجّل أكلك في سعراتي','Fast goal reached. Log your food in Saraty']];
const _re2=remEvents;
remEvents=function(from,to){const ev=_re2(from,to),f=FS();if(!(f.rem&&f.mode==='sched'))return ev;const out=ev.slice(),[h,m]=hm(f.ws),eh=24-gh(),d=new Date(from);
 for(let o=-1;o<=3;o++){const s=new Date(d.getFullYear(),d.getMonth(),d.getDate()+o,h,m).getTime(),e=s+eh*H;if(s>=from&&s<=to)out.push({k:'fe',ts:s});if(e>=from&&e<=to)out.push({k:'fs',ts:e})}
 return out.sort((a,b)=>a.ts-b.ts)};
window.fastTest={stateAt,gh};
})();
