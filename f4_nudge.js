'use strict';
/* Saraty f4: gentle "forgot to log?" nudge. An in-app card on Today when a meal window has passed with nothing logged for it.
   Runs only while the app is open (no push server). Skips while fasting. Fully on-device. */
(function(){
const DEF={b:10.5,l:15.5,d:21.5};
function NS(){S.nudge=Object.assign({on:true,h:Object.assign({},DEF),skip:{},dis:{}},S.nudge||{});S.nudge.h=Object.assign({},DEF,S.nudge.h);return S.nudge}
const mealName=k=>(MEALS.find(m=>m[0]===k)||[k,k])[1];
const hrs=()=>{const n=new Date();return n.getHours()+n.getMinutes()/60};
function ramOn(){try{return(window.TABX?TABX(TABS):TABS).some(t=>t[0]==='ram')}catch(e){return false}}
function fasting(){try{if(window.fastTest){const s=fastTest.stateAt(Date.now());if(s.st==='fast')return true}}catch(e){}return ramOn()}
const has=(d,k)=>(S.log[d]||[]).some(x=>x.m===k);
function pending(){const n=NS();if(!n.on||fasting())return null;const t=today(),h=hrs(),y=addDays(t,-1);
 const sk=(d,k)=>(n.skip[d]||{})[k]||(n.dis[d]||{})[k];
 for(const k of['d','l','b']){if(h>=n.h[k]&&!has(t,k)&&!sk(t,k))return{d:t,k,today:1}}
 if(h<11&&(S.log[y]||[]).length>=2&&!has(y,'d')&&!sk(y,'d'))return{d:y,k:'d',today:0};return null}
function banner(){if(state.tab!=='day'||state.date!==today())return'';const p=pending();if(!p)return'';
 const msg=p.today?X('لسه ما سجّلتش '+mealName(p.k)+'؟','Haven\'t logged '+mealName(p.k).toLowerCase()+' yet?'):X('عشا إمبارح فاضي. تحب تسجّله؟','Yesterday\'s dinner is empty. Want to add it?');
 return`<div class="card nudge"><div class="row"><b>🍽️ ${msg}</b><button class="x" data-nd="x" aria-label="dismiss">✕</button></div><div class="row" style="gap:6px;margin-top:8px"><button class="btn sm" data-nd="log">${X('سجّله','Log it')}</button><button class="x small" data-nd="skip">${X('ما أكلتش','I skipped it')}</button></div></div>`}
function bind(){const p=pending();document.querySelectorAll('[data-nd]').forEach(b=>b.onclick=()=>{if(!p)return;const n=NS(),a=b.dataset.nd;
 if(a==='log'){state.date=p.d;state.meal=p.k;state.tab='add';render();return}
 const o=a==='skip'?n.skip:n.dis;(o[p.d]=o[p.d]||{})[p.k]=1;const ks=Object.keys(n.skip).concat(Object.keys(n.dis));[n.skip,n.dis].forEach(m=>Object.keys(m).sort().slice(0,-5).forEach(k=>delete m[k]));save();render()})}
function view(){const host=$('#sub')||$('#app'),n=NS();
 host.innerHTML=`<h1>🔔 ${X('تنبيه نسيت تسجّل','Forgot-to-log nudge')}</h1><p class="sub">${X('كارت بسيط في "اليوم" لو عدّى وقت وجبة وما سجّلتش حاجة فيها.','A simple card on Today when a meal time has passed and nothing is logged for it.')}</p>
 <div class="card"><label class="chk" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="non" style="width:auto" ${n.on?'checked':''}><b>${X('شغّل التنبيه','Turn the nudge on')}</b></label>
 ${['b','l','d'].map(k=>`<div class="row" style="margin-top:8px"><span>${mealName(k)} ${X('بعد','after')}</span><input type="time" data-nt="${k}" value="${pad(Math.floor(n.h[k]))}:${pad(Math.round((n.h[k]%1)*60))}" style="width:auto"></div>`).join('')}</div>
 <p class="small">${X('بيظهر بس والتطبيق مفتوح (مفيش سيرفر للإشعارات). بيسكت وقت الصيام ولو رمضان شغّال. ممكن تضغط "ما أكلتش" وما يرجعش اليوم ده. إشعارات التذكير العادية من "تذكيرات" برضه شغّالة بنفس القيد.','It only appears while the app is open (there is no notification server). It stays quiet during a fast and while Ramadan mode is on. Tap "I skipped it" and it will not return that day. The regular reminders under Reminders have the same limit.')}</p>`;
 $('#non').onchange=e=>{n.on=e.target.checked;save()};
 host.querySelectorAll('[data-nt]').forEach(i=>i.onchange=()=>{const m=/^(\d\d):(\d\d)$/.exec(i.value);if(m){n.h[i.dataset.nt]=+m[1]+(+m[2])/60;save()}})}
let last='';setInterval(()=>{try{if(state.tab!=='day'||state.date!==today())return;const p=pending(),k=p?p.d+p.k:'';if(k!==last){last=k;const a=document.activeElement;if(a&&/INPUT|TEXTAREA/.test(a.tagName))return;if($('#sheet')&&!$('#sheet').hidden)return;render()}}catch(e){}},60000);
window.DX=window.DX||[];window.DX.push(()=>{try{const b=banner();const p=pending();last=p?p.d+p.k:'';return b}catch(e){return''}});
window.DXB=window.DXB||[];window.DXB.push(bind);
window.SUBV=window.SUBV||{};window.SUBV.nudge=view;
window.HUBX=window.HUBX||[];window.HUBX.push(['nudge','🔔',['تنبيه نسيت تسجّل','Forgot-to-log nudge'],['كارت لو وجبة عدّت من غير تسجيل','Card when a meal passes unlogged']]);
window.nudgeTest={pending};
})();
