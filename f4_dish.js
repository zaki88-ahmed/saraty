'use strict';
/* Saraty f4: "My dishes". Build a home dish once from ingredients, macros are computed per portion, log it in one tap. Everything stays on this device
   (saved in the same local list as "Your own food", so dishes also show up when you search in Add). */
(function(){
const r1=v=>Math.round(v*10)/10;
const ser=f=>(AR&&f.sa)?f.sa:f.s;
const dishes=()=>S.custom.filter(f=>f&&f.dish);
function calc(ing,por){let k=0,p=0,cb=0,f=0;ing.forEach(i=>{const x=byId(i.id)||i.snap;if(!x)return;k+=x.k*i.q;p+=x.p*i.q;cb+=x.cb*i.q;f+=x.f*i.q});por=Math.max(1,por||1);return{k:k/por,p:p/por,cb:cb/por,f:f/por,tk:k}}
const mac=m=>`${nu(Math.round(m.k))} ${X('سعرة','kcal')} · ${X('ب','P')} ${nu(Math.round(m.p))} · ${X('ك','C')} ${nu(Math.round(m.cb))} · ${X('د','F')} ${nu(Math.round(m.f))}`;
let D=null; /* draft */
function view(){const host=$('#sub')||$('#app'),L=dishes();
 let h=`<h1>🍲 ${X('أطباقي','My dishes')}</h1><p class="sub">${X('اعمل طبقك البيتي مرة واحدة من مكوّناته، والماكروز تتحسب لوحدها، وبعد كده تسجّله بضغطة.','Build a home dish once from its ingredients. Macros are worked out for you, then log it in one tap.')}</p>
 <button class="btn" id="dnew">＋ ${X('طبق جديد','New dish')}</button>`;
 if(!L.length)h+=`<div class="card dishempty"><span style="font-size:38px">🥘</span><p class="small">${X('لسه مفيش أطباق. جرّب مثلاً "محشي بيتي" أو "كشري البيت".','No dishes yet. Try your own "home koshari" or "mum\'s stew".')}</p></div>`;
 L.forEach(f=>{h+=`<div class="card dish" data-d="${f.id}"><div class="row"><b>${esc(f.n)}</b><span class="small">${nu(f.por||1)} ${X('حصة','portions')}</span></div><div class="small">${mac(f)} <span>/ ${X('حصة','portion')}</span></div>
 <div class="row" style="gap:6px;margin-top:8px"><button class="btn sm dlog" data-l="${f.id}">＋ ${X('سجّل حصة','Log 1 portion')}</button><button class="x small" data-e="${f.id}">${X('تعديل','Edit')}</button><button class="x small" data-x="${f.id}">${X('مسح','Delete')}</button></div></div>`});
 h+=`<p class="small">${X('الماكروز تقريبية وبتتحسب من أرقام المكوّنات في التطبيق.','Macros are approximate, worked out from the ingredient values in the app.')}</p>`;
 host.innerHTML=h;
 $('#dnew').onclick=()=>edit(null);
 host.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{const f=byId(+b.dataset.l);logOne(f,1);b.classList.add('dpop');b.textContent='✓ '+X('اتسجّل','Logged');b.disabled=true;toast(X('اتسجّل ✓ على ','Logged ✓ to ')+(MEALS.find(m=>m[0]===state.meal)||MEALS[0])[1]);if(navigator.vibrate)try{navigator.vibrate(15)}catch(e){}});
 host.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>edit(+b.dataset.e));
 host.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{if(!confirm(X('تمسح الطبق ده؟ اللي سجّلته قبل كده مش هيتأثر.','Delete this dish? Entries you already logged stay.')))return;S.custom=S.custom.filter(f=>f.id!==+b.dataset.x);save();view()})}
function logOne(f,q){logFood({id:f.id,n:f.n,s:X('حصة','portion'),sa:'حصة',k:f.k,p:f.p,cb:f.cb,f:f.f,q:q})}
function edit(id){const f=id?byId(id):null;D=f?{id:f.id,n:f.n,por:f.por||1,ing:(f.ing||[]).map(i=>({id:i.id,q:i.q,snap:i.snap}))}:{id:null,n:'',por:2,ing:[]};draw()}
function draw(){const m=calc(D.ing,D.por);
 sheet(`<div class="row"><h2 style="margin:0;color:inherit;font-size:20px">${D.id?X('تعديل الطبق','Edit dish'):X('طبق جديد','New dish')}</h2><button class="x" data-close>✕</button></div>
 <label class="f">${X('اسم الطبق','Dish name')}</label><input id="dn_" value="${esc(D.n)}" maxlength="40">
 <label class="f">${X('بيكفّي كام حصة؟','How many portions does it make?')}</label>
 <div class="row" style="justify-content:flex-start;gap:10px"><button class="icon" id="pm">−</button><b id="pv" style="min-width:34px;text-align:center">${nu(D.por)}</b><button class="icon" id="pp">＋</button></div>
 <label class="f">${X('المكوّنات','Ingredients')}</label>
 <div id="dings">${D.ing.map((i,ix)=>{const x=byId(i.id)||i.snap;if(!x)return'';return`<div class="row dingr"><span style="flex:1">${esc(dn(x))}<br><span class="small">${nu(r1(i.q))} × ${esc(ser(x))}</span></span><button class="icon" data-q="${ix}|-">−</button><button class="icon" data-q="${ix}|+">＋</button><button class="x" data-r="${ix}">✕</button></div>`}).join('')||`<p class="small">${X('ضيف أول مكوّن من تحت.','Add the first ingredient below.')}</p>`}</div>
 <input id="dq" placeholder="${X('دوّر على مكوّن (رز، فراخ، زيت…)','Search an ingredient (rice, chicken, oil…)')}" autocomplete="off"><div id="dres"></div>
 <div class="card dtot"><div class="small">${X('الطبق كله','Whole dish')}: <b>${nu(Math.round(m.tk))}</b> ${X('سعرة','kcal')}</div><div><b>${X('الحصة الواحدة','Per portion')}:</b> ${mac(m)}</div></div>
 <button class="btn" id="dsv">${X('احفظ الطبق','Save dish')}</button>`,sh=>{
  const keep=()=>{D.n=$('#dn_').value};
  $('#pm').onclick=()=>{keep();D.por=Math.max(1,D.por-1);draw()};$('#pp').onclick=()=>{keep();D.por=Math.min(40,D.por+1);draw()};
  sh.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{keep();const[i,s]=b.dataset.q.split('|'),it=D.ing[+i];it.q=Math.max(.25,Math.min(50,it.q+(s==='+'?.5:-.5)));draw()});
  sh.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{keep();D.ing.splice(+b.dataset.r,1);draw()});
  const q=$('#dq');q.oninput=()=>{const s=normAr(q.value.trim());const box=$('#dres');if(s.length<2){box.innerHTML='';return}
   const R=ALL().filter(f=>!f.dish&&(normAr(f.n||'').includes(s)||normAr(f.na||'').includes(s)||normAr(f.a||'').includes(s))).slice(0,8);
   box.innerHTML=R.map(f=>`<button class="chip dres" data-a="${f.id}" style="display:flex;width:100%;justify-content:space-between;margin:3px 0"><span>${esc(dn(f))} <span class="small">(${esc(ser(f))})</span></span><b class="small">${nu(Math.round(f.k))}</b></button>`).join('')||`<p class="small">${X('مفيش نتيجة','No match')}</p>`;
   box.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{keep();const f=byId(+b.dataset.a);D.ing.push({id:f.id,q:1,snap:{n:f.n,na:f.na,s:f.s,sa:f.sa,k:f.k,p:f.p,cb:f.cb,f:f.f}});draw()})};
  $('#dsv').onclick=()=>{keep();const n=D.n.trim();if(!n){toast(X('اكتب اسم الطبق','Give the dish a name'));return}if(!D.ing.length){toast(X('ضيف مكوّن واحد على الأقل','Add at least one ingredient'));return}
   const c=calc(D.ing,D.por),o={n,a:'',c:'My dishes',s:X('حصة','portion'),sa:'حصة',k:Math.round(c.k),p:r1(c.p),cb:r1(c.cb),f:r1(c.f),dish:1,por:D.por,ing:D.ing.map(i=>({id:i.id,q:i.q,snap:i.snap||(byId(i.id)?{n:byId(i.id).n,na:byId(i.id).na,s:byId(i.id).s,sa:byId(i.id).sa,k:byId(i.id).k,p:byId(i.id).p,cb:byId(i.id).cb,f:byId(i.id).f}:null)}))};
   if(D.id){const ix=S.custom.findIndex(f=>f.id===D.id);if(ix>=0)S.custom[ix]=Object.assign({id:D.id},o)}else S.custom.push(Object.assign({id:1000+Date.now()%1e9},o));
   save();sh.hidden=true;toast(X('اتحفظ ✓','Saved ✓'));view()}})}
window.SUBV=window.SUBV||{};window.SUBV.dish=view;
window.HUBX=window.HUBX||[];window.HUBX.unshift(['dish','🍲',['أطباقي','My dishes'],['اعمل طبقك وسجّله بضغطة','Build your dish, log in one tap']]);
window.dishTest={calc,dishes,view};
})();
