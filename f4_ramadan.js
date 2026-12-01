'use strict';
/* Saraty f4: Ramadan mode. Offline prayer-time maths from a city preset (nothing is sent anywhere, no location access). */
(function(){
const CITIES=[
['cairo','القاهرة','Cairo',30.0444,31.2357,'egypt'],['alex','الإسكندرية','Alexandria',31.2001,29.9187,'egypt'],['giza','الجيزة','Giza',30.0131,31.2089,'egypt'],
['mansoura','المنصورة','Mansoura',31.0409,31.3785,'egypt'],['tanta','طنطا','Tanta',30.7865,31.0004,'egypt'],['assiut','أسيوط','Assiut',27.1809,31.1837,'egypt'],
['luxor','الأقصر','Luxor',25.6872,32.6396,'egypt'],['aswan','أسوان','Aswan',24.0889,32.8998,'egypt'],['portsaid','بورسعيد','Port Said',31.2653,32.3019,'egypt'],
['suez','السويس','Suez',29.9668,32.5498,'egypt'],['hurghada','الغردقة','Hurghada',27.2579,33.8116,'egypt'],['sharm','شرم الشيخ','Sharm El-Sheikh',27.9158,34.33,'egypt'],
['riyadh','الرياض','Riyadh',24.7136,46.6753,'makkah'],['jeddah','جدة','Jeddah',21.4858,39.1925,'makkah'],['makkah','مكة','Makkah',21.3891,39.8579,'makkah'],
['madinah','المدينة','Madinah',24.5247,39.5692,'makkah'],['dammam','الدمام','Dammam',26.4207,50.0888,'makkah'],['dubai','دبي','Dubai',25.2048,55.2708,'gulf'],
['abudhabi','أبوظبي','Abu Dhabi',24.4539,54.3773,'gulf'],['doha','الدوحة','Doha',25.2854,51.531,'makkah'],['kuwait','الكويت','Kuwait City',29.3759,47.9774,'makkah'],
['manama','المنامة','Manama',26.2285,50.586,'makkah'],['muscat','مسقط','Muscat',23.588,58.3829,'gulf'],['amman','عمّان','Amman',31.9454,35.9284,'mwl'],
['jerusalem','القدس','Jerusalem',31.7683,35.2137,'mwl'],['beirut','بيروت','Beirut',33.8938,35.5018,'mwl'],['damascus','دمشق','Damascus',33.5138,36.2765,'mwl'],
['baghdad','بغداد','Baghdad',33.3152,44.3661,'mwl'],['khartoum','الخرطوم','Khartoum',15.5007,32.5599,'egypt'],['tripoli','طرابلس','Tripoli',32.8872,13.1913,'egypt'],
['tunis','تونس','Tunis',36.8065,10.1815,'mwl'],['algiers','الجزائر','Algiers',36.7538,3.0588,'mwl'],['casablanca','الدار البيضاء','Casablanca',33.5731,-7.5898,'mwl'],
['istanbul','إسطنبول','Istanbul',41.0082,28.9784,'mwl'],['london','لندن','London',51.5072,-0.1276,'mwl']];
const METHODS={egypt:[19.5,'الهيئة المصرية','Egyptian General Authority'],mwl:[18,'رابطة العالم الإسلامي','Muslim World League'],makkah:[18.5,'أم القرى','Umm al-Qura'],gulf:[18.2,'الخليج','Gulf'],karachi:[18,'كراتشي','Karachi'],isna:[15,'أمريكا الشمالية','North America']};
const TZ={'Africa/Cairo':'cairo','Asia/Muscat':'muscat','Asia/Riyadh':'riyadh','Asia/Dubai':'dubai','Asia/Qatar':'doha','Asia/Kuwait':'kuwait','Asia/Bahrain':'manama','Asia/Amman':'amman','Asia/Beirut':'beirut','Asia/Damascus':'damascus','Asia/Baghdad':'baghdad','Africa/Khartoum':'khartoum','Africa/Tripoli':'tripoli','Africa/Tunis':'tunis','Africa/Algiers':'algiers','Africa/Casablanca':'casablanca','Europe/Istanbul':'istanbul','Europe/London':'london','Asia/Jerusalem':'jerusalem'};
const R=Math.PI/180;
function RS(){S.ram=Object.assign({mode:'auto',off:0,city:null,method:null,fa:0,ma:0,fasted:{},rem:false},S.ram||{});if(!S.ram.city){let c='cairo';try{c=TZ[Intl.DateTimeFormat().resolvedOptions().timeZone]||'cairo'}catch(e){}S.ram.city=c}if(!S.ram.method)S.ram.method=(CITIES.find(c=>c[0]===S.ram.city)||CITIES[0])[5];return S.ram}
const city=()=>CITIES.find(c=>c[0]===RS().city)||CITIES[0];
/* solar maths: returns Date objects for the civil day of `d` */
function times(d){const r=RS(),c=city(),lat=c[3],lon=c[4],ang=METHODS[r.method][0];
 const jd=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate(),12)/864e5+2440587.5,n=jd-2451545;
 const g=((357.529+.98560028*n)%360)*R,q=(280.459+.98564736*n)%360,L=(q+1.915*Math.sin(g)+.02*Math.sin(2*g))*R,e=(23.439-4e-7*n)*R;
 let ra=Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L))/R/15;ra=((ra%24)+24)%24;let qh=q/15;let eqt=qh-ra;while(eqt>12)eqt-=24;while(eqt<-12)eqt+=24;
 const dec=Math.asin(Math.sin(e)*Math.sin(L)),noon=12-lon/15-eqt;
 const at=a=>{const x=(-Math.sin(a*R)-Math.sin(dec)*Math.sin(lat*R))/(Math.cos(dec)*Math.cos(lat*R));return Math.abs(x)>1?NaN:Math.acos(x)/R/15};
 const base=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()),mk=h=>isNaN(h)?null:new Date(base+h*36e5);
 const tf=at(ang),ts=at(.833);
 let fajr=mk(noon-tf),sunrise=mk(noon-ts),maghrib=mk(noon+ts);
 /* high latitude fallback: use night fraction */
 if(!fajr&&maghrib&&sunrise){const night=(sunrise.getTime()+864e5)-maghrib.getTime();fajr=new Date(sunrise.getTime()-night/7)}
 if(fajr)fajr=new Date(fajr.getTime()+r.fa*6e4);if(maghrib)maghrib=new Date(maghrib.getTime()+r.ma*6e4);
 return{fajr,sunrise,maghrib,noon:mk(noon)}}
/* local civil day starting at local midnight: base on the device calendar day, but solar times are real instants.
   Real instants can fall on the neighbouring UTC day for far-east/west cities, so pick the instant closest to local midday of that date. */
function dayTimes(d){const t=times(d),Y=d.getFullYear(),M=d.getMonth(),D=d.getDate(),ref={fajr:5,sunrise:6.5,maghrib:17.5};
 Object.keys(ref).forEach(k=>{if(!t[k])return;const m=new Date(Y,M,D,0,0).getTime()+ref[k]*36e5;let x=t[k].getTime();while(x-m>12*36e5)x-=864e5;while(m-x>12*36e5)x+=864e5;t[k]=new Date(x)});return t}
const hij=(d,off)=>{const x=new Date(d.getTime()+(off||0)*864e5);const p=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{day:'numeric',month:'numeric',year:'numeric'}).formatToParts(x);const o={};p.forEach(a=>o[a.type]=parseInt(a.value));return o};
const hijStr=d=>new Intl.DateTimeFormat((AR?'ar-EG':'en')+'-u-ca-islamic-umalqura',{day:'numeric',month:'long',year:'numeric'}).format(new Date(d.getTime()+RS().off*864e5));
function isRam(d){d=d||new Date();const h=hij(d,RS().off);return h.month===9}
const ramDay=d=>hij(d||new Date(),RS().off).day;
function tabOn(){const m=RS().mode;return m==='on'||(m==='auto'&&isRam())}
window.ramTabOn=tabOn;
const tm=d=>d?d.toLocaleTimeString(LOC,{hour:'2-digit',minute:'2-digit'}):'--:--';
const dur=ms=>{ms=Math.max(0,Math.floor(ms/1000));const h=Math.floor(ms/3600),m=Math.floor(ms%3600/60),s=ms%60;return nu(pad(h)+':'+pad(m)+':'+pad(s))};
const ico='M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z';
/* relabel meal slots during Ramadan */
let ORIG=null;
function applyMeals(){ORIG=ORIG||MEALS.map(m=>m.slice());const on=tabOn();const L=on?[['السحور','Suhoor','🌙'],['الفطار','Iftar','🌇'],['بعد التراويح','After taraweeh','🌃']]:null;
 MEALS.forEach((m,i)=>{if(i<3&&L){m[1]=X(L[i][0],L[i][1]);m[2]=L[i][2]}else{m[1]=ORIG[i][1];m[2]=ORIG[i][2]}})}
window.TABX=T=>{applyMeals();if(!tabOn())return T;ICONS.ram=`<path d="${ico}"/>`;const o=T.slice();o.splice(o.length-1,0,['ram',X('رمضان','Ramadan')]);return o};
/* meal suggestions */
function pick(pool,tk,seed){let best=null;pool.forEach((tpl,ti)=>{const base=tpl.reduce((a,[id,q])=>a+byId(id).k*q,0),s=Math.min(3,Math.max(.5,Math.round(tk/base*2)/2));const items=tpl.map(([id,q])=>({id,q:Math.min(6,Math.max(.5,Math.round(q*s*2)/2))}));const act=items.reduce((a,x)=>a+byId(x.id).k*x.q,0);const sc=Math.abs(act-tk)/tk+(((ti+seed)%pool.length)/pool.length)*.05;if(!best||sc<best.sc)best={sc,items,act}});return best.items}
const kc=its=>its.reduce((a,x)=>a+byId(x.id).k*x.q,0);
function plan(seed){const g=Math.max(1200,S.goal||2000),P=POOLS[(S.profile&&S.profile.goal)||'keep']||POOLS.keep;
 const sTk=g*.4,iTk=g*.45,nTk=g*.15;const starters=[{id:107,q:1}];if(g>=1600)starters.push({id:56,q:1});
 const main=pick(P.l,Math.max(250,iTk-kc(starters)),seed);
 return{b:pick(P.b,sTk,seed),l:starters.concat(main),d:pick(P.s,nTk,seed+1),tk:{b:sTk,l:iTk,d:nTk}}}
let seed=0;
const pretty=its=>its.map(x=>{const f=byId(x.id);return`<div class="row small" style="padding:3px 0"><span>${nu(x.q)}× ${esc(dn(f))} <span style="opacity:.7">(${esc(ds(f))})</span></span><b>${nu(Math.round(f.k*x.q))}</b></div>`}).join('');
function counter(now){const d=new Date(now),t=dayTimes(d),n=now;
 if(!t.fajr||!t.maghrib)return{st:'x'};
 if(n<t.fajr.getTime())return{st:'pre',left:t.fajr-n,t};
 if(n<t.maghrib.getTime()){return{st:'fast',el:n-t.fajr.getTime(),left:t.maghrib.getTime()-n,pct:(n-t.fajr.getTime())/(t.maghrib.getTime()-t.fajr.getTime()),t}}
 const nt=dayTimes(new Date(d.getFullYear(),d.getMonth(),d.getDate()+1,12));return{st:'post',left:nt.fajr.getTime()-n,t,nt}}
function hero(now){const c=counter(now),r=RS();if(c.st==='x')return`<div class="msg warn">${X('مش قادر أحسب المواعيد لمكانك. اختار مدينة تانية أو عدّل المواعيد يدوي.','Could not compute times for this place. Pick another city or adjust manually.')}</div>`;
 const lbl={pre:X('باقي على أذان الفجر (نهاية السحور)','Until fajr (suhoor ends)'),fast:X('باقي على أذان المغرب (الفطار)','Until maghrib (iftar)'),post:X('باقي على فجر بكرة','Until tomorrow\'s fajr')}[c.st];
 const h=c.st==='fast'?`<div class="small">${X('عدّاد الصيام','Fasting counter')}: <b>${dur(c.el)}</b> ${X('صايم','elapsed')}</div><div class="fbar"><i style="width:${Math.round(c.pct*100)}%"></i></div>`:'';
 return`<div class="small">${lbl}</div><div class="big ramc" id="ramt">${dur(c.left)}</div>${h}`}
function tick(){const e=$('#ramlive');if(!e)return;e.innerHTML=hero(Date.now());const m=$('#ramchip');if(m)m.innerHTML=chipTxt()}
function chipTxt(){const c=counter(Date.now());if(c.st==='x')return'';return c.st==='fast'?X('الفطار بعد ','Iftar in ')+dur(c.left):c.st==='pre'?X('الفجر بعد ','Fajr in ')+dur(c.left):X('السحور بعد ','Suhoor in ')+dur(c.left)}
setInterval(tick,1000);
function vol(d){const x=new Date(d.getTime()+RS().off*864e5),h=hij(d,RS().off);if(h.month===9)return'';const dw=x.getDay();if(dw===1||dw===4)return X('النهارده '+(dw===1?'الاتنين':'الخميس')+': يوم صيام تطوع','Today is a Monday/Thursday voluntary fast day');if(h.day>=13&&h.day<=15)return X('النهارده من الأيام البيض (١٣-١٥)','Today is one of the White Days (13-15)');return''}
function view(){const host=$('#sub')||$('#app'),r=RS(),now=new Date(),c=city(),t=dayTimes(now),tk=dkey(now),p=plan(seed),on=tabOn();
 const inR=isRam(now),fasted=!!r.fasted[tk],nF=Object.keys(r.fasted).filter(k=>k>=dkey(new Date(now.getTime()-30*864e5))).length,v=vol(now);
 const opt=(a,sel)=>a.map(o=>`<option value="${o[0]}"${o[0]===sel?' selected':''}>${esc(o[1])}</option>`).join('');
 let h=`<h1>${X('رمضان والصيام','Ramadan & fasting')}</h1><p class="sub">${esc(hijStr(now))}${inR?' · '+X('اليوم '+nu(ramDay(now))+' من رمضان','Ramadan day '+ramDay(now)):''}</p>`;
 h+=`<div class="card ramhero"><div class="moon">☪</div><div id="ramlive">${hero(now.getTime())}</div></div>`;
 h+=`<div class="card"><div class="row"><div><div class="small">${X('نهاية السحور (الفجر)','Suhoor ends (fajr)')}</div><b>${tm(t.fajr)}</b></div><div><div class="small">${X('الشروق','Sunrise')}</div><b>${tm(t.sunrise)}</b></div><div><div class="small">${X('الفطار (المغرب)','Iftar (maghrib)')}</div><b>${tm(t.maghrib)}</b></div></div><div class="small" style="margin-top:6px">${esc(X(c[1],c[2]))} · ${esc(X(METHODS[r.method][1],METHODS[r.method][2]))}</div></div>`;
 if(v)h+=`<div class="msg">${v}</div>`;
 h+=`<div class="card"><div class="row"><div><b>${X('صمت النهارده؟','Fasted today?')}</b><div class="small">${X('آخر ٣٠ يوم: '+nu(nF)+' يوم صيام','Last 30 days: '+nF+' fasting days')}</div></div><button class="btn sm ${fasted?'':'ghost'}" id="rf">${fasted?'✓ '+X('صايم','Fasted'):X('سجّل صيام','Mark fasted')}</button></div></div>`;
 h+=`<h2>${X('خطة السحور والفطار','Suhoor & iftar plan')} · ${nu(Math.round(S.goal||2000))} ${X('سعرة','kcal')}</h2>`;
 [['b','🌙',X('السحور','Suhoor'),X('كل ببطء: فول أو شوفان أو بيض مع مية كتير','Slow-digesting: ful, oats or eggs, plus water')],['l','🌇',X('الفطار','Iftar'),X('ابدأ بتمر ومية، وبعدين شوربة ووجبة خفيفة','Start with dates and water, then soup and a lighter meal')],['d','🌃',X('بعد التراويح','After taraweeh'),X('سناك خفيف','A light snack')]].forEach(([k,e,n,tip])=>{
  h+=`<div class="card"><div class="row"><b>${e} ${n}</b><span class="small">~${nu(Math.round(kc(p[k])))} ${X('سعرة','kcal')}</span></div><div class="small" style="margin-bottom:6px">${tip}</div>${pretty(p[k])}<button class="btn ghost sm" data-rl="${k}" style="margin-top:8px">${X('سجّل في النهارده','Log to today')}</button></div>`});
 h+=`<button class="btn ghost" id="rsh">🔀 ${X('اقتراحات تانية','Other suggestions')}</button>`;
 h+=`<h2>${X('الإعدادات','Settings')}</h2><div class="card"><label class="small">${X('المدينة','City')}</label><select id="rc">${opt(CITIES.map(x=>[x[0],X(x[1],x[2])]),r.city)}</select>
 <label class="small">${X('طريقة الحساب','Calculation method')}</label><select id="rm">${opt(Object.keys(METHODS).map(k=>[k,X(METHODS[k][1],METHODS[k][2])]),r.method)}</select>
 <div class="row" style="margin-top:8px"><div><label class="small">${X('تعديل الفجر (دقايق)','Fajr adjust (min)')}</label><input id="rfa" type="number" inputmode="numeric" value="${r.fa}"></div><div><label class="small">${X('تعديل المغرب (دقايق)','Maghrib adjust (min)')}</label><input id="rma" type="number" inputmode="numeric" value="${r.ma}"></div></div>
 <label class="small">${X('تعديل التاريخ الهجري','Hijri date adjust')}</label><select id="ro">${opt([[-1,X('يوم أقل','-1 day')],[0,X('زي التقويم','As calendar')],[1,X('يوم أكتر','+1 day')]],r.off)}</select>
 <label class="small">${X('تبويب رمضان','Ramadan tab')}</label><select id="rt">${opt([['auto',X('تلقائي في رمضان','Automatic in Ramadan')],['on',X('ظاهر دايماً (للصيام التطوع)','Always on (voluntary fasts)')],['off',X('مخفي','Hidden')]],r.mode)}</select>
 <div class="row" style="margin-top:10px"><div><b>${X('تذكيرات رمضان','Ramadan reminders')}</b><div class="small">${X('سحور قبل الفجر بـ ٤٥ دقيقة، وفطار، ومية. بتشتغل والتطبيق مفتوح.','Suhoor 45 min before fajr, iftar, water. They fire while the app is open.')}</div></div><button class="btn sm ${r.rem?'':'ghost'}" id="rr">${r.rem?X('شغّال','On'):X('شغّلها','Turn on')}</button></div></div>
 <p class="small">${X('المواعيد محسوبة على موبايلك من المدينة اللي اخترتها، من غير إنترنت ومن غير تحديد موقعك. قد تختلف دقيقة أو اتنين عن النتيجة الرسمية، عدّلها من فوق.','Times are computed on your phone from the city you pick, offline, with no location access. They can differ by a minute or two from your local official table; adjust above.')}</p>`;
 host.innerHTML=h;
 const re=()=>{save();render()};
 $('#rf').onclick=()=>{if(r.fasted[tk])delete r.fasted[tk];else r.fasted[tk]=true;re()};
 $('#rsh').onclick=()=>{seed+=1;view()};
 document.querySelectorAll('[data-rl]').forEach(b=>b.onclick=()=>{const k=b.dataset.rl;p[k].forEach(x=>{const f=byId(x.id);logFood({id:f.id,n:f.n,na:f.na,s:f.s,sa:f.sa,k:f.k,p:f.p,cb:f.cb,f:f.f,q:x.q},k)});toast(X('اتسجّل ✓','Logged ✓'))});
 $('#rc').onchange=e=>{r.city=e.target.value;r.method=city()[5];re()};
 $('#rm').onchange=e=>{r.method=e.target.value;re()};
 $('#rfa').onchange=e=>{r.fa=Math.max(-60,Math.min(60,parseInt(e.target.value)||0));re()};
 $('#rma').onchange=e=>{r.ma=Math.max(-60,Math.min(60,parseInt(e.target.value)||0));re()};
 $('#ro').onchange=e=>{r.off=+e.target.value;re()};
 $('#rt').onchange=e=>{r.mode=e.target.value;if(r.mode==='off'&&state.tab==='ram')state.tab='day';re()};
 $('#rr').onclick=async()=>{if(r.rem){r.rem=false;save();view();scheduleRem();return}
  if(!('Notification'in window)){toast(X('المتصفح ده مش بيدعم الإشعارات','Notifications are not supported here'));return}
  let pm=Notification.permission;if(pm==='default')pm=await Notification.requestPermission();
  if(pm!=='granted'){toast(X('الإشعارات مقفولة من الإعدادات','Notifications are blocked in settings'));return}
  r.rem=true;SXD();S.rem.on=true;save();scheduleRem();view()}}
window.TABV=window.TABV||{};window.TABV.ram=()=>{if(!tabOn()){state.tab='day';return render()}view()};
window.SUBV=window.SUBV||{};window.SUBV.ram=view;
window.HUBX=window.HUBX||[];window.HUBX.push(['ram','🌙',['رمضان والصيام','Ramadan & fasting'],['سحور وفطار وعدّاد صيام','Suhoor, iftar, fasting counter']]);
/* Today card */
window.DX=window.DX||[];window.DX.push(()=>{if(!tabOn())return'';const c=chipTxt();return c?`<div class="card ramchip" id="ramcard"><span>☪</span><b id="ramchip">${c}</b><span class="small">${X('رمضان','Ramadan')}</span></div>`:''});
window.DXB=window.DXB||[];window.DXB.push(()=>{const e=$('#ramcard');if(e)e.onclick=()=>{state.tab='ram';render();scrollTo(0,0)}});
/* reminders */
RLBL.rs=[['السحور قرب 🌙','Suhoor time 🌙'],['باقي ٤٥ دقيقة على الفجر. كُل وإشرب مية','45 minutes to fajr. Eat and drink water']];
RLBL.ri=[['حان وقت الفطار 🌇','Time for iftar 🌇'],['تمر ومية الأول، وسجّل فطارك في سعراتي','Dates and water first, then log your iftar in Saraty']];
RLBL.rw=[['اشرب مية 💧','Drink water 💧'],['كمّل مياه بين الفطار والسحور','Keep sipping water between iftar and suhoor']];
const _re=remEvents;
remEvents=function(from,to){const ev=_re(from,to);if(!(RS().rem&&tabOn()))return ev;
 const out=ev.filter(e=>!['b','l','d'].includes(e.k));
 for(let o=-1;o<=3;o++){const d=new Date(from);d.setHours(12,0,0,0);d.setDate(d.getDate()+o);const t=dayTimes(d);
  const add=(k,ts)=>{if(ts>=from&&ts<=to)out.push({k,ts})};
  if(t.fajr)add('rs',t.fajr.getTime()-45*6e4);
  if(t.maghrib){add('ri',t.maghrib.getTime());add('rw',t.maghrib.getTime()+90*6e4)}}
 return out.sort((a,b)=>a.ts-b.ts)};
window.INIT=window.INIT||[];window.INIT.push(()=>{applyMeals()});
window.ramTest={times,dayTimes,hij,isRam,CITIES};
})();
