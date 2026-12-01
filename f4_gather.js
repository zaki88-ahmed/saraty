'use strict';
/* Saraty f4: Gatherings mode. A big shared dish (tray, pot, family lunch) split across N people: log only your share. On-device only. */
(function(){
const ser=f=>(AR&&f.sa)?f.sa:f.s;
let G={f:null,total:1,people:6,mult:1};
const MUL=[[.5,['أقل من حصتي','Smaller share']],[1,['حصة عادلة','Fair share']],[1.5,['أكتر شوية','A bit more']],[2,['ضعف','Double']]];
const r1=v=>Math.round(v*10)/10;
function share(){const f=G.f;if(!f)return null;const q=Math.round(G.total/G.people*G.mult*100)/100;return{q,k:f.k*q,p:f.p*q,cb:f.cb*q,f:f.f*q}}
function view(){const host=$('#sub')||$('#app'),f=G.f,s=share();
 let h=`<h1>🍽️ ${X('وضع التجمّعات','Gatherings')}</h1><p class="sub">${X('صينية أو حلّة كبيرة على كذا واحد؟ اختار الأكلة وعدد الناس وسجّل حصتك بس.','A big tray or pot shared by several people? Pick the dish and the headcount, then log only your share.')}</p>`;
 h+=`<div class="card"><label class="f">${X('الأكلة','The dish')}</label>${f?`<div class="row"><b>${esc(dn(f))}</b><button class="x small" id="gch">${X('غيّر','Change')}</button></div><div class="small">${nu(Math.round(f.k))} ${X('سعرة لكل','kcal per')} ${esc(ser(f))}</div>`:`<input id="gq" placeholder="${X('دوّر (محشي، فراخ، رز…) أو اختار من أطباقي','Search (mahshi, chicken, rice…) or pick from My dishes')}" autocomplete="off"><div id="gres"></div>`}</div>`;
 if(f){
  h+=`<div class="card"><label class="f">${X('الصينية كلها بتساوي كام','The whole dish equals how many')} ${esc(ser(f))}?</label>${stp('gt',G.total,.5)}
  <label class="f">${X('كام واحد بياكل؟','How many people are eating?')}</label>${stp('gp',G.people,1)}
  <label class="f">${X('أكلت قد إيه؟','How much did you eat?')}</label><div class="chips" style="flex-wrap:wrap">${MUL.map(m=>`<button class="chip ${G.mult===m[0]?'on':''}" data-gm="${m[0]}">${X(m[1][0],m[1][1])}</button>`).join('')}</div></div>
  <div class="card gshare"><div class="small">${X('حصتك','Your share')}: <b>${nu(s.q)}</b> × ${esc(ser(f))}</div><div style="font-size:22px"><b>${nu(Math.round(s.k))}</b> ${X('سعرة','kcal')}</div><div class="small">${X('ب','P')} ${nu(Math.round(s.p))} · ${X('ك','C')} ${nu(Math.round(s.cb))} · ${X('د','F')} ${nu(Math.round(s.f))}</div></div>
  <div class="row" style="gap:8px"><select id="gml" style="flex:1">${MEALS.map(m=>`<option value="${m[0]}" ${m[0]===state.meal?'selected':''}>${m[2]} ${m[1]}</option>`).join('')}</select><button class="btn" id="glog" style="flex:2">${X('سجّل حصتي','Log my share')}</button></div>`}
 h+=`<p class="small">${X('تقدير تقريبي: الأكل البيتي بيختلف في الحجم والزيت.','An approximation: home cooking varies in size and oil.')}</p>`;
 host.innerHTML=h;
 const q=$('#gq');if(q)q.oninput=()=>{const t=normAr(q.value.trim());const box=$('#gres');if(t.length<2){box.innerHTML='';return}
  const R=ALL().filter(x=>normAr(x.n||'').includes(t)||normAr(x.na||'').includes(t)||normAr(x.a||'').includes(t)).sort((a,b)=>(b.dish?1:0)-(a.dish?1:0)).slice(0,8);
  box.innerHTML=R.map(x=>`<button class="chip" data-gf="${x.id}" style="display:flex;width:100%;justify-content:space-between;margin:3px 0"><span>${x.dish?'🍲 ':''}${esc(dn(x))} <span class="small">(${esc(ser(x))})</span></span><b class="small">${nu(Math.round(x.k))}</b></button>`).join('')||`<p class="small">${X('مفيش نتيجة','No match')}</p>`;
  box.querySelectorAll('[data-gf]').forEach(b=>b.onclick=()=>{G.f=byId(+b.dataset.gf);G.total=G.f.dish?(G.f.por||1):4;view()})};
 const ch=$('#gch');if(ch)ch.onclick=()=>{G.f=null;view()};
 host.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const[k,d]=b.dataset.s.split('|');if(k==='gt')G.total=Math.max(.5,Math.min(100,G.total+(d==='+'?.5:-.5)));else G.people=Math.max(1,Math.min(60,G.people+(d==='+'?1:-1)));view()});
 host.querySelectorAll('[data-gm]').forEach(b=>b.onclick=()=>{G.mult=+b.dataset.gm;view()});
 const lg=$('#glog');if(lg)lg.onclick=()=>{const s=share(),f=G.f;logFood({id:f.id,n:f.n,na:f.na,s:ser(f),sa:f.sa,k:f.k,p:f.p,cb:f.cb,f:f.f,q:s.q},$('#gml').value);lg.textContent='✓ '+X('اتسجّل','Logged');lg.classList.add('dpop');toast(X('اتسجّلت حصتك ✓','Your share is logged ✓'))}}
const stp=(k,v,st)=>`<div class="row" style="justify-content:flex-start;gap:10px"><button class="icon" data-s="${k}|-">−</button><b style="min-width:40px;text-align:center">${nu(v)}</b><button class="icon" data-s="${k}|+">＋</button></div>`;
window.SUBV=window.SUBV||{};window.SUBV.gather=view;
window.HUBX=window.HUBX||[];window.HUBX.push(['gather','🍽️',['وضع التجمّعات','Gatherings'],['صينية كبيرة؟ سجّل حصتك بس','Big shared dish? Log your share']]);
window.gatherTest={set:o=>Object.assign(G,o),share};
})();
