'use strict';
/* Saraty f4: "Your year with Saraty". A shareable image drawn on this device from your own log. Numbers only by default; a top food is added only if you tick it.
   The app uploads nothing. You share or save it yourself. */
(function(){
const W=1080,H=1350;let url=null,top=false,yr=null;
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function data(y){const P=String(y)+'-',days=Object.keys(S.log).filter(d=>d.startsWith(P)&&isLogged(d)).sort();let items=0,kc=0,on=0,best=0,run=0,prev=null,cnt={};
 days.forEach(d=>{items+=S.log[d].length;kc+=totals(d).k;if(onGoal(d))on++;
  run=(prev&&addDays(prev,1)===d)?run+1:1;if(run>best)best=run;prev=d;
  S.log[d].forEach(x=>{const n=x.n||'';cnt[n]=(cnt[n]||0)+1})});
 const tf=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];
 const water=Object.keys(S.water||{}).filter(d=>d.startsWith(P)).reduce((a,d)=>a+(+S.water[d]||0),0);
 return{days:days.length,items,avg:days.length?kc/days.length:0,on,best,top:tf?tf[0]:null,tn:tf?tf[1]:0,water}}
function draw(y){const D=data(y),cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');
 const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#3b1d63');g.addColorStop(.55,'#0f766e');g.addColorStop(1,'#14b8a6');c.fillStyle=g;c.fillRect(0,0,W,H);
 c.fillStyle='rgba(255,255,255,.06)';c.beginPath();c.arc(W-120,160,260,0,7);c.fill();c.beginPath();c.arc(100,H-100,320,0,7);c.fill();
 const FONT='"Segoe UI",Roboto,"Noto Sans Arabic",Tahoma,sans-serif';c.direction=AR?'rtl':'ltr';
 const T=(s,yy,sz,w,col,al)=>{c.font=(w||'700')+' '+sz+'px '+FONT;c.fillStyle=col||'#fff';c.textAlign=al||'center';c.fillText(s,al==='left'?90:al==='right'?W-90:W/2,yy)};
 T('🥗 '+X('سعراتي','Saraty'),130,64);T(X('سنتك مع سعراتي','Your year with Saraty'),250,56,'700','#e9d5ff');T(nu(y),330,64,'800','#facc15');
 T(nu(D.days),590,250,'800');T(X('يوم سجّلت فيه أكلك','days logged'),670,56,'600');
 const rows=[[X('أكلة اتسجّلت','Meals logged'),nu(D.items)],[X('أطول ستريك','Best streak'),'🔥 '+nu(D.best)],[X('أيام على الهدف','Days on goal'),nu(D.on)],[X('متوسط السعرات في اليوم','Avg kcal per day'),nu(Math.round(D.avg))]];
 if(top&&D.top)rows.push([X('أكتر أكلة','Most logged'),D.top.slice(0,22)]);
 rows.forEach((q,i)=>{const yy=740+i*118;c.fillStyle='rgba(255,255,255,.14)';rr(c,90,yy,W-180,98,26);c.fill();T(q[0],yy+63,38,'600','#fff',AR?'right':'left');T(q[1],yy+65,48,'800','#facc15',AR?'left':'right')});
 T(X('اتتبّع أكلك بسعراتي','Track your food with Saraty'),H-60,38,'500','#e9d5ff');return{cv,D}}
function view(){const host=$('#sub')||$('#app'),now=new Date().getFullYear();if(yr==null)yr=now;
 const yrs=[...new Set(Object.keys(S.log).map(d=>+d.slice(0,4)).concat([now]))].sort();
 const o=draw(yr),cv=o.cv;url=cv.toDataURL('image/png');
 host.innerHTML=`<h1>🎁 ${X('سنتك مع سعراتي','Your year with Saraty')}</h1><p class="sub">${X('كارت بيتحسب من سجلّك على موبايلك. التطبيق مبيرفعش حاجة.','A card worked out from your own log on this device. The app uploads nothing.')}</p>
 <div class="chips">${yrs.map(y=>`<button class="chip ${y===yr?'on':''}" data-y="${y}">${nu(y)}</button>`).join('')}</div>
 ${o.D.days?'':`<div class="msg warn">${X('مفيش أيام متسجّلة في السنة دي لسه.','No logged days in this year yet.')}</div>`}
 <div class="card" style="padding:8px"><img src="${url}" alt="" style="width:100%;border-radius:14px;display:block"></div>
 <label class="chk" style="display:flex;gap:8px;align-items:center;margin:8px 0"><input type="checkbox" id="ytop" style="width:auto" ${top?'checked':''}><span class="small">${X('ضيف أكتر أكلة سجّلتها (اسم أكلة على الكارت)','Add my most-logged food (puts a food name on the card)')}</span></label>
 <button class="btn" id="ysh">${X('مشاركة','Share')}</button><button class="btn ghost" id="ysd" style="margin-top:8px">${X('حفظ الصورة','Save image')}</button>
 <p class="small">${X('الكارت فيه أرقام بس: من غير اسم ولا وزن.','The card has numbers only: no name and no weight.')}</p>`;
 document.querySelectorAll('[data-y]').forEach(b=>b.onclick=()=>{yr=+b.dataset.y;view()});$('#ytop').onchange=e=>{top=e.target.checked;view()};
 const blob=()=>new Promise(r=>cv.toBlob(r,'image/png'));
 $('#ysd').onclick=async()=>{const b=await blob(),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='saraty-year-'+yr+'.png';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)};
 $('#ysh').onclick=async()=>{const b=await blob(),f=new File([b],'saraty-year-'+yr+'.png',{type:'image/png'});
  try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],text:X('سنتي مع سعراتي','My year with Saraty')})}else{$('#ysd').click();toast(X('المتصفح مش بيدعم المشاركة، اتحفظت الصورة','Sharing is not supported here. Image saved instead.'))}}catch(e){if(e&&e.name!=='AbortError')toast(X('تعذّرت المشاركة','Could not share'))}}}
window.SUBV=window.SUBV||{};window.SUBV.year=view;
window.HUBX=window.HUBX||[];window.HUBX.push(['year','🎁',['سنتك مع سعراتي','Your year'],['كارت السنة للمشاركة','Shareable year card']]);
window.yearTest={data};
})();
