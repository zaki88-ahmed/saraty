'use strict';
/* Saraty f4: shareable streak / weekly report card. Drawn on-device to a canvas image and handed to the OS share sheet by the user's own tap. Nothing is uploaded by the app. */
(function(){
const W=1080,H=1350;let kind='streak',url=null;
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function draw(){const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');
 const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#0f3d3a');g.addColorStop(.6,'#0f766e');g.addColorStop(1,'#14b8a6');c.fillStyle=g;c.fillRect(0,0,W,H);
 c.fillStyle='rgba(255,255,255,.06)';c.beginPath();c.arc(W-120,160,260,0,7);c.fill();c.beginPath();c.arc(100,H-100,320,0,7);c.fill();
 const FONT='"Segoe UI",Roboto,"Noto Sans Arabic",Tahoma,sans-serif';c.direction=AR?'rtl':'ltr';c.textAlign='center';
 const T=(s,y,sz,w,col,al)=>{c.font=(w||'700')+' '+sz+'px '+FONT;c.fillStyle=col||'#fff';c.textAlign=al||'center';c.fillText(s,al==='left'?90:al==='right'?W-90:W/2,y)};
 T('🥗 '+X('سعراتي','Saraty'),130,64);
 const st=stats();
 if(kind==='streak'){
  T(X('ستريك التسجيل','Logging streak'),300,54,'600','#b6e4dd');
  T('🔥 '+nu(st.ls),620,300,'800');
  T(X(st.ls===1?'يوم ورا بعض':'يوم ورا بعض','day'+(st.ls===1?'':'s')+' in a row'),700,64,'600');
  const rows=[[X('أطول ستريك','Best streak'),nu(st.lb)],[X('أيام على الهدف ورا بعض','Days on goal in a row'),nu(st.gs)],[X('إجمالي أيام التسجيل','Total days logged'),nu(st.days)]];
  rows.forEach((r,i)=>{const y=800+i*130;c.fillStyle='rgba(255,255,255,.14)';rr(c,90,y,W-180,106,28);c.fill();c.direction=AR?'rtl':'ltr';T(r[0],y+68,40,'600','#fff',AR?'right':'left');c.fillStyle='#facc15';T(r[1],y+70,56,'800','#facc15',AR?'left':'right')});
  c.direction=AR?'rtl':'ltr';
 }else{
  const r=repData(0);
  T(X('تقرير الأسبوع','My week'),300,54,'600','#b6e4dd');
  T(new Date(r.days[0]+'T12:00:00').toLocaleDateString(LOC,{day:'numeric',month:'short'})+' - '+new Date(r.days[6]+'T12:00:00').toLocaleDateString(LOC,{day:'numeric',month:'short'}),370,44,'500','#b6e4dd');
  T(r.lg.length?nu(Math.round(r.k)):'-',620,230,'800');T(X('متوسط السعرات في اليوم','avg kcal per day'),700,56,'600');
  const rows=[[X('أيام التسجيل','Days logged'),nu(r.lg.length)+'/'+nu(7)],[r.g?X('على الهدف','On goal'):X('بروتين (متوسط)','Protein (avg)'),r.g?nu(r.on)+'/'+nu(r.lg.length):nu(Math.round(r.p))+' '+X('جم','g')],[X('ستريك التسجيل','Logging streak'),'🔥 '+nu(st.ls)]];
  rows.forEach((q,i)=>{const y=800+i*130;c.fillStyle='rgba(255,255,255,.14)';rr(c,90,y,W-180,106,28);c.fill();T(q[0],y+68,40,'600','#fff',AR?'right':'left');T(q[1],y+70,56,'800','#facc15',AR?'left':'right')});
 }
 T(X('اتتبّع أكلك بسعراتي','Track your food with Saraty'),H-70,38,'500','#b6e4dd');
 return cv}
function view(){const host=$('#sub')||$('#app');const cv=draw();url=cv.toDataURL('image/png');
 host.innerHTML=`<h1>${X('كارت المشاركة','Share card')}</h1><p class="sub">${X('صورة بسيطة تشاركها بنفسك. التطبيق مبيرفعش حاجة.','A simple image you share yourself. The app uploads nothing.')}</p>
 <div class="chips">${[['streak',X('الستريك','Streak')],['week',X('تقرير الأسبوع','Weekly report')]].map(([k,n])=>`<button class="chip ${kind===k?'on':''}" data-sk="${k}">${n}</button>`).join('')}</div>
 <div class="card" style="padding:8px"><img src="${url}" alt="" style="width:100%;border-radius:14px;display:block"></div>
 <button class="btn" id="shs">${X('مشاركة','Share')}</button><button class="btn ghost" id="shd" style="margin-top:8px">${X('حفظ الصورة','Save image')}</button>
 <p class="small">${X('الصورة فيها أرقام الستريك أو متوسطات الأسبوع بس: من غير اسم ولا أكل ولا وزن.','The image has only streak numbers or weekly averages: no name, no foods, no weight.')}</p>`;
 document.querySelectorAll('[data-sk]').forEach(b=>b.onclick=()=>{kind=b.dataset.sk;view()});
 const blob=()=>new Promise(r=>cv.toBlob(r,'image/png'));
 $('#shd').onclick=async()=>{const b=await blob(),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='saraty-'+kind+'.png';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)};
 $('#shs').onclick=async()=>{const b=await blob(),f=new File([b],'saraty-'+kind+'.png',{type:'image/png'});
  try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],text:X('سعراتي','Saraty')})}else{$('#shd').click();toast(X('المتصفح مش بيدعم المشاركة، اتحفظت الصورة','Sharing is not supported here. Image saved instead.'))}}catch(e){if(e&&e.name!=='AbortError')toast(X('تعذّرت المشاركة','Could not share'))}}}
window.SUBV=window.SUBV||{};window.SUBV.share=view;
window.HUBX=window.HUBX||[];window.HUBX.push(['share','📤',['كارت المشاركة','Share card'],['ستريك أو تقرير أسبوعك كصورة','Streak or week as an image']]);
})();
