'use strict';
/* Saraty f4: home-screen quick actions. A web app cannot own a real home-screen widget, so this adds what the web platform allows:
   long-press icon shortcuts (manifest), an app-icon badge with calories left, and an optional status notification. All on-device. */
(function(){
function WS(){S.wid=Object.assign({badge:false,notif:false},S.wid||{});return S.wid}
function left(){const k=state.date===today()?state.date:today();const e=window.stepsTest?stepsTest.earned(stepsTest.get(k)):0;return Math.round((S.goal||0)+e-totals(k).k)}
function status(){if(!S.goal)return null;const l=left(),w=(S.water&&S.water[today()])||0,wc=S.wcup||8;
 const st=window.stepsTest?stepsTest.get(today()):0;
 return{l,title:X('باقي النهارده ','Left today: ')+nu(Math.abs(l))+(l<0?X(' سعرة زيادة',' kcal over'):' '+X('سعرة','kcal')),body:'💧 '+nu(w)+'/'+nu(wc)+(st?'  👟 '+nu(st):'')+'  ·  '+nu(Math.round(totals(today()).k))+'/'+nu(Math.round(S.goal))}}
let lastSig='';
function refresh(force){const w=WS(),s=status();if(!s)return;
 if(w.badge&&navigator.setAppBadge){try{s.l>0?navigator.setAppBadge(s.l):navigator.clearAppBadge()}catch(e){}}
 else if(!w.badge&&navigator.clearAppBadge){try{navigator.clearAppBadge()}catch(e){}}
 if(w.notif&&'Notification'in window&&Notification.permission==='granted'){const sig=s.title+s.body;if(!force&&sig===lastSig)return;lastSig=sig;
  const o={body:s.body,icon:'icon.svg',tag:'saraty-status',silent:true,renotify:false,requireInteraction:true,lang:AR?'ar':'en',dir:AR?'rtl':'ltr'};
  if(navigator.serviceWorker&&navigator.serviceWorker.getRegistration)navigator.serviceWorker.getRegistration().then(r=>{if(r)r.showNotification(s.title,o)}).catch(()=>{})}
 else if(!w.notif&&navigator.serviceWorker&&navigator.serviceWorker.getRegistration){navigator.serviceWorker.getRegistration().then(r=>r&&r.getNotifications?r.getNotifications({tag:'saraty-status'}).then(l=>l.forEach(n=>n.close())):0).catch(()=>{})}}
function view(){const host=$('#sub')||$('#app'),w=WS(),bs=!!navigator.setAppBadge,ns='Notification'in window,s=status();
 const tg=(id,on)=>`<button class="btn sm ${on?'':'ghost'}" id="${id}" style="flex:none">${on?X('شغّال','On'):X('شغّله','Turn on')}</button>`;
 const inst=matchMedia('(display-mode: standalone)').matches;
 let h=`<h1>${X('الشاشة الرئيسية','Home screen')}</h1><p class="sub">${X('اختصارات سريعة من أيقونة التطبيق','Quick actions from the app icon')}</p>`;
 h+=`<div class="card"><b>${inst?X('✓ التطبيق متثبّت','✓ App installed'):X('ثبّت التطبيق الأول','Install the app first')}</b><p class="small">${X('من متصفح كروم: القايمة ⋮ > "إضافة إلى الشاشة الرئيسية". بعدها اضغط مطوّلاً على الأيقونة هتلاقي اختصارات: أضف أكل، النهارده، كوب مية، الخطوات.','In Chrome: menu ⋮ > "Add to Home screen". Then long-press the icon for shortcuts: Add food, Today, Water cup, Steps.')}</p></div>`;
 h+=`<div class="card"><div class="row"><div><b>${X('رقم على الأيقونة','Icon badge')}</b><div class="small">${X('بيعرض السعرات الباقية على أيقونة التطبيق.','Shows calories left on the app icon.')}${bs?'':' '+X('(مش مدعوم في المتصفح ده)','(not supported in this browser)')}</div></div>${tg('wb',w.badge)}</div></div>`;
 h+=`<div class="card"><div class="row"><div><b>${X('إشعار حالة ثابت','Status notification')}</b><div class="small">${X('إشعار ثابت بالسعرات الباقية والمية والخطوات. بيتحدّث لما تفتح التطبيق أو تقفله.','A pinned notification with calories left, water and steps. Updates when you open or leave the app.')}</div></div>${tg('wn',w.notif)}</div>${s?`<div class="msg" style="margin-top:10px"><b>${esc(s.title)}</b><br>${esc(s.body)}</div>`:''}</div>`;
 h+=`<div class="card"><b>${X('وِدجت حقيقي؟','A real widget?')}</b><p class="small">${X('ويدجت حقيقي على الشاشة الرئيسية مش ممكن من تطبيق ويب. محتاج نسخة أندرويد مجمّعة (متجهّز مصدرها). الإشعار والرقم فوق أقرب حاجة ممكنة دلوقتي، وبيتحدّثوا بس لما التطبيق يشتغل.','A true home-screen widget is not possible from a web app. It needs the packaged Android build. The notification and badge above are the closest option today, and they only refresh while the app runs.')}</p></div>`;
 host.innerHTML=h;
 $('#wb').onclick=()=>{w.badge=!w.badge;save();refresh(true);view()};
 $('#wn').onclick=async()=>{if(w.notif){w.notif=false;save();refresh(true);view();return}
  if(!ns){toast(X('المتصفح ده مش بيدعم الإشعارات','Notifications are not supported here'));return}
  let pm=Notification.permission;if(pm==='default')pm=await Notification.requestPermission();
  if(pm!=='granted'){toast(X('الإشعارات مقفولة من الإعدادات','Notifications are blocked in settings'));return}
  w.notif=true;save();refresh(true);view()}}
window.SUBV=window.SUBV||{};window.SUBV.widget=view;
window.HUBX=window.HUBX||[];window.HUBX.push(['widget','📲',['الشاشة الرئيسية','Home screen & shortcuts'],['اختصارات وإشعار حالة','Shortcuts and status']]);
window.DXB=window.DXB||[];window.DXB.push(()=>refresh());
document.addEventListener('visibilitychange',()=>{if(document.hidden)refresh()});
/* ?go= deep links from manifest shortcuts */
function go(){try{const u=new URL(location.href),g=u.searchParams.get('go');if(!g)return;u.searchParams.delete('go');history.replaceState(null,'',u.pathname+(u.searchParams.toString()?'?'+u.searchParams:'')+u.hash);
 const t={add:['add'],today:['day'],steps:['more','steps'],water:['day'],ram:['ram'],fast:['more','fast']}[g];if(!t)return;
 if(g==='water'){S.water=S.water||{};const k=today();S.water[k]=Math.min(30,(S.water[k]||0)+1);save();setTimeout(()=>toast(X('اتضاف كوب مية 💧','Added a water cup 💧')),400)}
 state.tab=t[0];state.sub=t[1]||null;if(g==='ram'&&!(window.ramTabOn&&ramTabOn())){state.tab='day'}render()}catch(e){}}
window.INIT=window.INIT||[];window.INIT.push(()=>{go();setTimeout(()=>refresh(true),1500)});
})();
