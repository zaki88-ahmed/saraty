'use strict';
const KEY='saraty.v1';
const MEALS=[['b','الفطار','🌅'],['l','الغدا','☀️'],['d','العشا','🌙'],['s','سناكس','🍎']];
const CATS=['الكل','فطار','أكل بيت','مشويات','سندوتشات','شوربة وسلطة','نشويات','حلويات','مشروبات','فاكهة'];
const CATMAP={};
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const AD='٠١٢٣٤٥٦٧٨٩';
const nu=n=>String(n).replace(/[0-9]/g,d=>AD[d]);
const fmt=n=>nu(Math.round(n*10)/10);
function load(){try{return Object.assign({goal:0,profile:null,log:{},weights:[],recent:[],custom:[]},JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){return{goal:0,profile:null,log:{},weights:[],recent:[],custom:[]}}}
let S=load();const save=()=>localStorage.setItem(KEY,JSON.stringify(S));
const pad=n=>String(n).padStart(2,'0');
const dkey=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>dkey(new Date());
let state={tab:'day',date:today(),cat:'الكل',q:'',meal:'b'};
function normAr(s){return String(s).toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[٠-٩]/g,d=>AD.indexOf(d)).replace(/\s+/g,' ').trim()}
const ALL=()=>FOODS.concat(S.custom);
const byId=id=>ALL().find(f=>f.id===id);
// category mapping from dataset categories
function allCats(){const set=[...new Set(FOODS.map(f=>f.c))];return ['الكل',...set]}
function dayItems(d){return S.log[d]||[]}
function totals(d){const t={k:0,p:0,cb:0,f:0};dayItems(d).forEach(i=>{t.k+=i.k*i.q;t.p+=i.p*i.q;t.cb+=i.cb*i.q;t.f+=i.f*i.q});return t}
function dateLabel(d){const t=today();if(d===t)return'النهارده';const y=new Date();y.setDate(y.getDate()-1);if(d===dkey(y))return'إمبارح';
 return new Date(d+'T12:00:00').toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'})}
function shift(n){const x=new Date(state.date+'T12:00:00');x.setDate(x.getDate()+n);const k=dkey(x);if(k>today())return;state.date=k;render()}
const ICONS={day:'<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',add:'<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',weight:'<path d="M3 17l6-6 4 4 8-9"/><path d="M15 6h6v6"/>',set:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>'};
const TABS=[['day','اليوم'],['add','أضف'],['weight','الوزن'],['set','إعدادات']];
function tabs(){$('#tabs').innerHTML=TABS.map(([k,n])=>`<button class="${state.tab===k?'on':''}" data-t="${k}"><svg viewBox="0 0 24 24">${ICONS[k]}</svg>${n}</button>`).join('');
 $('#tabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{state.tab=b.dataset.t;render();scrollTo(0,0)})}
function render(){tabs();({day:vDay,add:vAdd,weight:vWeight,set:vSet})[state.tab]()}
function ring(pct,over){const r=44,c=2*Math.PI*r,p=Math.min(1,pct);return `<svg class="ring" width="110" height="110" viewBox="0 0 110 110"><circle cx="55" cy="55" r="${r}" fill="none" stroke="#e2e9e6" stroke-width="11"/><circle cx="55" cy="55" r="${r}" fill="none" stroke="${over?'#dc2626':'#0f766e'}" stroke-width="11" stroke-linecap="round" stroke-dasharray="${c*p} ${c}" transform="rotate(-90 55 55)"/></svg>`}
function vDay(){const t=totals(state.date),g=S.goal,rem=g-t.k;
 let h=`<h1>سعراتي</h1><div class="dn"><button class="icon" id="pv" aria-label="اليوم اللي قبله">›</button><b>${dateLabel(state.date)}</b><button class="icon" id="nx" aria-label="اليوم اللي بعده">‹</button></div>`;
 if(!g)h+=`<div class="msg warn">لسه ما حددتش هدف السعرات. روح <a href="#" id="gs">الإعدادات</a> وحدده.</div>`;
 else h+=`<div class="card"><div class="sum">${ring(t.k/g,rem<0)}<div><div class="small">باقي النهارده</div><div class="big" style="color:${rem<0?'#dc2626':'inherit'}">${nu(Math.abs(Math.round(rem)))}</div><div class="small">${rem<0?'سعرة زيادة عن الهدف':'سعرة حرارية'}</div></div></div>
 <div class="stats"><div><b>${nu(Math.round(g))}</b><span class="small">الهدف</span></div><div><b>${nu(Math.round(t.k))}</b><span class="small">اللي أكلته</span></div></div></div>`;

 const mc=[['بروتين',t.p,'#0f766e'],['كربوهيدرات',t.cb,'#f59e0b'],['دهون',t.f,'#dc2626']],tot=(t.p*4+t.cb*4+t.f*9)||1,sh=[t.p*4,t.cb*4,t.f*9];
 h+=`<div class="card"><div class="row"><b>المكوّنات الغذائية</b><span class="small">جرام</span></div><div class="mac">${mc.map((m,i)=>`<div class="m"><div class="row"><span>${m[0]}</span><b>${fmt(m[1])} جم</b></div><div class="bar"><i style="width:${Math.round(sh[i]/tot*100)}%;background:${m[2]}"></i></div></div>`).join('')}</div></div>`;
 MEALS.forEach(([k,n,e])=>{const its=dayItems(state.date).map((x,i)=>({...x,i})).filter(x=>x.m===k);const mk=its.reduce((a,x)=>a+x.k*x.q,0);
  h+=`<div class="card meal"><div class="row"><h3>${e} ${n}</h3><span><b>${nu(Math.round(mk))}</b> <span class="small">سعرة</span> <button class="icon" data-add="${k}" aria-label="أضف في ${n}">+</button></span></div>`;
  its.forEach(x=>{h+=`<div class="it"><div class="n">${esc(x.n)}<small>${fmt(x.q)} × ${esc(x.s)}</small></div><div class="k">${nu(Math.round(x.k*x.q))}</div><button class="x" data-del="${x.i}" aria-label="احذف">✕</button></div>`});
  h+=`</div>`});
 $('#app').innerHTML=h;
 $('#pv').onclick=()=>shift(-1);$('#nx').onclick=()=>shift(1);const gs=$('#gs');if(gs)gs.onclick=e=>{e.preventDefault();state.tab='set';render()};
 document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{state.meal=b.dataset.add;state.tab='add';render()});
 document.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{S.log[state.date].splice(+b.dataset.del,1);save();render()})}
function vAdd(){const cats=allCats();
 $('#app').innerHTML=`<h1>أضف أكلة</h1><p class="sub">${nu(ALL().length)} أكلة وأكتر. اكتب الاسم زي ما بتقوله.</p>
 <input id="q" type="search" placeholder="دوّر: كشري، ملوخية، فراخ..." value="${esc(state.q)}" autocomplete="off">
 <div class="row" style="margin:10px 0 0"><span class="small">هتتضاف في:</span><select id="ml" style="width:auto">${MEALS.map(m=>`<option value="${m[0]}" ${state.meal===m[0]?'selected':''}>${m[1]}</option>`).join('')}</select></div>
 <div class="chips" id="cc">${cats.map(c=>`<button class="chip ${state.cat===c?'on':''}" data-c="${c}">${c}</button>`).join('')}</div><div id="rs"></div>
 <button class="btn ghost" id="cu" style="margin-top:12px">+ أكلة مش لاقيها؟ أضفها بنفسك</button>`;
 $('#q').oninput=e=>{state.q=e.target.value;list()};$('#ml').onchange=e=>state.meal=e.target.value;
 document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{state.cat=b.dataset.c;vAdd()});$('#cu').onclick=customSheet;list()}
function list(){const q=normAr(state.q);let r=ALL().filter(f=>state.cat==='الكل'||f.c===state.cat);let head='';
 if(q){const w=q.split(' ');r=r.map(f=>{const n=normAr(f.n),a=normAr(f.a||'');let s=0;
   if(n===q)s=100;else if(n.startsWith(q))s=80;else if(w.every(x=>n.includes(x)))s=60;else if(w.every(x=>(n+' '+a).includes(x)))s=40;return[f,s]}).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).map(x=>x[0])}
 else if(state.cat==='الكل'&&S.recent.length){const rc=S.recent.map(byId).filter(Boolean).slice(0,6);if(rc.length){head=`<h2>آخر حاجات أضفتها</h2>`+rc.map(row).join('')+`<h2>كل الأكلات</h2>`}}
 $('#rs').innerHTML=head+(r.length?r.map(row).join(''):`<div class="empty">ما لقيناش "${esc(state.q)}"<br>جرّب اسم تاني أو أضفها بنفسك.</div>`);
 document.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>pick(+b.dataset.f))}
const row=f=>`<button class="res" data-f="${f.id}"><div class="n">${esc(f.n)}<small>${esc(f.s)}</small></div><b>${nu(f.k)} سعرة</b></button>`;
function pick(id){const f=byId(id);let q=1;const sh=$('#sheet');sh.hidden=false;
 const draw=()=>{sh.innerHTML=`<div class="in"><div class="row"><h2 style="margin:0;color:inherit;font-size:20px">${esc(f.n)}</h2><button class="x" id="cl">✕</button></div><div class="small">الحصة: ${esc(f.s)}</div>
 <div class="q"><button class="icon" id="mn">−</button><b>${fmt(q)}</b><button class="icon" id="pl">+</button></div>
 <div class="mm"><div><b>${nu(Math.round(f.k*q))}</b><span class="small">سعرة</span></div><div><b>${fmt(f.p*q)}</b><span class="small">بروتين</span></div><div><b>${fmt(f.cb*q)}</b><span class="small">كارب</span></div><div><b>${fmt(f.f*q)}</b><span class="small">دهون</span></div></div>
 <button class="btn" id="ok">أضف في ${MEALS.find(m=>m[0]===state.meal)[1]}</button></div>`;
 $('#cl').onclick=()=>sh.hidden=true;$('#mn').onclick=()=>{q=Math.max(.5,q-.5);draw()};$('#pl').onclick=()=>{q=Math.min(20,q+.5);draw()};
 $('#ok').onclick=()=>{(S.log[state.date]=S.log[state.date]||[]).push({id:f.id,n:f.n,s:f.s,k:f.k,p:f.p,cb:f.cb,f:f.f,q,m:state.meal});S.recent=[f.id,...S.recent.filter(x=>x!==f.id)].slice(0,12);save();sh.hidden=true;state.tab='day';state.q='';render()}};
 draw()}
function customSheet(){const sh=$('#sheet');sh.hidden=false;sh.innerHTML=`<div class="in"><div class="row"><h2 style="margin:0;color:inherit;font-size:20px">أكلة من عندك</h2><button class="x" id="cl">✕</button></div>
 <label class="f">الاسم</label><input id="cn"><label class="f">الحصة (مثال: طبق، قطعة)</label><input id="cs" value="حصة">
 <div class="two"><div><label class="f">سعرات</label><input id="ck" type="number" inputmode="decimal"></div><div><label class="f">بروتين (جم)</label><input id="cp" type="number" inputmode="decimal"></div><div><label class="f">كارب (جم)</label><input id="cb" type="number" inputmode="decimal"></div><div><label class="f">دهون (جم)</label><input id="cf" type="number" inputmode="decimal"></div></div>
 <button class="btn" id="sv" style="margin-top:14px">احفظ</button></div>`;
 $('#cl').onclick=()=>sh.hidden=true;$('#sv').onclick=()=>{const n=$('#cn').value.trim(),k=+$('#ck').value;if(!n||!(k>=0)||$('#ck').value===''){alert('اكتب الاسم والسعرات');return}
  const id=1000+Date.now()%1e9;S.custom.push({id,n,a:'',c:'أكلاتي',s:$('#cs').value||'حصة',k:Math.round(k),p:+$('#cp').value||0,cb:+$('#cb').value||0,f:+$('#cf').value||0});save();sh.hidden=true;state.q=n;vAdd()}}
function vWeight(){const w=[...S.weights].sort((a,b)=>a.d<b.d?-1:1);const cur=w.length?w[w.length-1].v:null,st=w.length?w[0].v:null;
 let h=`<h1>الوزن</h1><div class="card"><label class="f" style="margin-top:0">وزنك النهارده (كجم)</label><div class="row"><input id="wv" type="number" step="0.1" inputmode="decimal" placeholder="مثال: ٨٤٫٥" value="${cur||''}"><button class="btn sm" id="wa">سجّل</button></div></div>`;
 if(w.length){const ch=cur-st;h+=`<div class="card"><div class="stats" style="margin:0"><div><b>${fmt(st)}</b><span class="small">البداية</span></div><div><b>${fmt(cur)}</b><span class="small">دلوقتي</span></div><div><b dir="ltr" style="color:${ch<0?'#0f766e':ch>0?'#dc2626':'inherit'}">${ch>0?'+':ch<0?'−':''}${fmt(Math.abs(ch))}</b><span class="small">التغيير (كجم)</span></div></div></div>`;
  h+=`<div class="card">${chart(w)}</div><h2>السجل</h2><div class="card">`+[...w].reverse().map(e=>`<div class="it"><div class="n">${dateLabel(e.d)}</div><div class="k">${fmt(e.v)} كجم</div><button class="x" data-wd="${e.d}">✕</button></div>`).join('')+`</div>`}
 else h+=`<div class="empty">سجّل أول وزن عشان الرسم يبدأ.</div>`;
 $('#app').innerHTML=h;$('#wa').onclick=()=>{const v=parseFloat($('#wv').value);if(!(v>20&&v<400)){alert('اكتب وزن صحيح بالكيلو');return}
  S.weights=S.weights.filter(e=>e.d!==today());S.weights.push({d:today(),v:Math.round(v*10)/10});save();vWeight()};
 document.querySelectorAll('[data-wd]').forEach(b=>b.onclick=()=>{S.weights=S.weights.filter(e=>e.d!==b.dataset.wd);save();vWeight()})}
function chart(w){const W=320,H=170,P=28;const vs=w.map(e=>e.v);let lo=Math.min(...vs)-1,hi=Math.max(...vs)+1;
 const t0=new Date(w[0].d).getTime(),t1=new Date(w[w.length-1].d).getTime();const X=e=>w.length<2||t1===t0?W/2:P+(new Date(e.d)-t0)/(t1-t0)*(W-2*P),Y=v=>H-P-(v-lo)/(hi-lo)*(H-2*P);
 const pts=w.map(e=>X(e)+','+Y(e.v)).join(' ');
 return `<svg viewBox="0 0 ${W} ${H}" width="100%" style="direction:ltr"><line x1="${P}" y1="${H-P}" x2="${W-P/2}" y2="${H-P}" stroke="#e2e9e6"/><line x1="${P}" y1="${P/2}" x2="${P}" y2="${H-P}" stroke="#e2e9e6"/>
 <text x="2" y="${Y(hi)+4}" font-size="10" fill="#64756f">${fmt(hi)}</text><text x="2" y="${Y(lo)+4}" font-size="10" fill="#64756f">${fmt(lo)}</text>
 <polyline points="${pts}" fill="none" stroke="#0f766e" stroke-width="2.5" stroke-linejoin="round"/>${w.map(e=>`<circle cx="${X(e)}" cy="${Y(e.v)}" r="4" fill="#0f766e"/>`).join('')}
 <text x="${P}" y="${H-8}" font-size="10" fill="#64756f">${new Date(w[0].d).toLocaleDateString('ar-EG',{day:'numeric',month:'short'})}</text><text x="${W-P/2}" y="${H-8}" text-anchor="end" font-size="10" fill="#64756f">${new Date(w[w.length-1].d).toLocaleDateString('ar-EG',{day:'numeric',month:'short'})}</text></svg>`}
function suggest(p){if(!p||!p.w||!p.h||!p.a)return null;const bmr=10*p.w+6.25*p.h-5*p.a+(p.sex==='m'?5:-161);const tdee=bmr*p.act;
 let g=tdee+({lose:-500,keep:0,gain:300}[p.goal]||0);const floor=p.sex==='m'?1500:1200;return{tdee:Math.round(tdee),goal:Math.round(Math.max(g,floor)/10)*10}}
function vSet(){const p=S.profile||{sex:'m',a:'',h:'',w:'',act:1.375,goal:'lose'};
 $('#app').innerHTML=`<h1>إعدادات</h1><div class="card"><b>هدف السعرات اليومي</b><label class="f">الهدف (سعرة في اليوم)</label><input id="g" type="number" inputmode="numeric" value="${S.goal||''}" placeholder="مثال: ١٨٠٠"><button class="btn sm" id="gsv" style="margin-top:10px">احفظ الهدف</button></div>
 <div class="card"><b>احسب هدفك</b><p class="small">تقدير بمعادلة ميفلين سانت جيور. مجرد نقطة بداية.</p>
 <div class="two"><div><label class="f">النوع</label><select id="ps"><option value="m" ${p.sex==='m'?'selected':''}>راجل</option><option value="f" ${p.sex==='f'?'selected':''}>ست</option></select></div><div><label class="f">السن</label><input id="pa" type="number" value="${p.a}"></div><div><label class="f">الطول (سم)</label><input id="ph" type="number" value="${p.h}"></div><div><label class="f">الوزن (كجم)</label><input id="pw" type="number" step="0.1" value="${p.w}"></div></div>
 <label class="f">نشاطك</label><select id="pc">${[[1.2,'قاعد أغلب اليوم'],[1.375,'حركة خفيفة (مشي أو تمرين ١-٣ مرات)'],[1.55,'نشيط (تمرين ٣-٥ مرات)'],[1.725,'نشيط جدًا']].map(a=>`<option value="${a[0]}" ${+p.act===a[0]?'selected':''}>${a[1]}</option>`).join('')}</select>
 <label class="f">عايز إيه؟</label><select id="pg"><option value="lose" ${p.goal==='lose'?'selected':''}>أخس</option><option value="keep" ${p.goal==='keep'?'selected':''}>أثبّت وزني</option><option value="gain" ${p.goal==='gain'?'selected':''}>أزوّد</option></select>
 <button class="btn" id="pcb" style="margin-top:12px">احسب</button><div id="pr"></div></div>
 <div class="card"><b>بياناتك</b><p class="small">كل حاجة متخزنة على موبايلك بس. مفيش حساب ولا إنترنت.</p><div class="two"><button class="btn ghost sm" id="ex">نزّل نسخة</button><button class="btn red sm" id="rs">امسح كل حاجة</button></div></div>
 <div class="card"><b>مصادر القيم الغذائية</b><p class="small">قيم المكوّنات من قاعدة USDA FoodData Central (SR Legacy). سعرات كل أكلة محسوبة من وزن مكوّناتها في وصفة بيتي متوسطة وحصة مصرية تقديرية. يعني الأرقام <b>تقديرية</b>: الوصفات والأحجام بتختلف من بيت لمطعم. لو عايز دقة اوزن أكلك، أو أضف أكلة بقيمك. تقدر تراجع أرقام جداول الغذاء المصرية من FAO/INFOODS. عصير القصب تقدير بالسكر.</p></div>
 <div class="msg warn">التطبيق ده للتوعية بس وماهوش بديل عن الدكتور أو أخصائي التغذية. لو عندك سكر أو ضغط أو حامل أو بتتعالج من حاجة، استشير دكتور قبل أي دايت.</div><p class="small" style="text-align:center">سعراتي ٠٫١</p>`;
 $('#gsv').onclick=()=>{S.goal=Math.max(0,Math.round(+$('#g').value||0));save();state.tab='day';render()};
 $('#pcb').onclick=()=>{const q={sex:$('#ps').value,a:+$('#pa').value,h:+$('#ph').value,w:+$('#pw').value,act:+$('#pc').value,goal:$('#pg').value};S.profile=q;save();const s=suggest(q);
  $('#pr').innerHTML=s?`<div class="msg">حرقك اليومي حوالي <b>${nu(s.tdee)}</b> سعرة. الهدف المقترح <b>${nu(s.goal)}</b> سعرة.</div><button class="btn sm" id="us">استخدم الهدف ده</button>`:`<div class="msg bad">كمّل السن والطول والوزن.</div>`;
  const u=$('#us');if(u)u.onclick=()=>{S.goal=s.goal;save();state.tab='day';render()}};
 $('#ex').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='saraty-backup.json';a.click()};
 $('#rs').onclick=()=>{if(confirm('هتمسح كل بياناتك. متأكد؟')){localStorage.removeItem(KEY);S=load();state.tab='day';render()}}}
render();
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
