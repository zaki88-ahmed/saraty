'use strict';
/* Saraty f4: friend challenge by link. No server, no accounts. The link only carries a nickname you type, the challenge week, 7 daily flags
   (0 not logged, 1 logged, 2 on goal) and a target. You send it with your phone's own share sheet. Your friend opens it and sends one back. Manual, not live. */
(function(){
function CH(){S.chal=Object.assign({nick:'',target:5,their:null},S.chal||{});return S.chal}
const clean=s=>String(s==null?'':s).replace(/[\u0000-\u001f<>&"'`\\]/g,'').trim().slice(0,20);
const wkStart=d=>{const x=new Date(d+'T12:00:00');const back=(x.getDay()+1)%7;x.setDate(x.getDate()-back);return dkey(x)}; /* week starts Saturday */
function flags(w){let s='';for(let i=0;i<7;i++){const d=addDays(w,i);s+=d>today()?'0':onGoal(d)?'2':isLogged(d)?'1':'0'}return s}
const b64=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
function unb64(s){s=String(s).replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';return JSON.parse(decodeURIComponent(escape(atob(s))))}
function valid(o){if(!o||typeof o!=='object'||o.v!==1)return null;const n=clean(o.n),w=String(o.w||''),f=String(o.f||''),t=+o.t;
 if(!n||!/^\d{4}-\d{2}-\d{2}$/.test(w)||!/^[012]{7}$/.test(f)||!(t>=1&&t<=7))return null;const dd=Math.abs((new Date(w+'T12:00:00')-new Date(today()+'T12:00:00'))/864e5);if(!isFinite(dd)||dd>90)return null;return{n,w,f,t:Math.round(t)}}
function link(w){const c=CH();return location.origin+location.pathname+'?ch='+b64({v:1,n:clean(c.nick),w,f:flags(w),t:c.target})}
const cnt=(f,v)=>[...f].filter(c=>+c>=v).length;
const ic=v=>v==='2'?'🎯':v==='1'?'✅':'·';
async function share(w){const c=CH();if(!clean(c.nick)){toast(X('اكتب اسمك المستعار الأول','Type your nickname first'));return}
 const url=link(w),text=X('تحدي سعراتي من '+clean(c.nick)+'. افتح اللينك تشوف أسبوعي وابعتلي أسبوعك.','Saraty challenge from '+clean(c.nick)+'. Open the link to see my week, then send yours back.');
 if(navigator.share){try{await navigator.share({text,url});return}catch(e){if(e&&e.name==='AbortError')return}}
 try{await navigator.clipboard.writeText(text+' '+url);toast(X('اللينك اتنسخ، الصقه في أي شات','Link copied, paste it into any chat'))}catch(e){prompt(X('انسخ اللينك','Copy this link'),url)}}
function view(){const host=$('#sub')||$('#app'),c=CH(),th=c.their,w=th?th.w:wkStart(today()),mine=flags(w);
 const dl=i=>new Date(addDays(w,i)+'T12:00:00').toLocaleDateString(AR?'ar-EG':'en-GB',{weekday:'short'});
 let h=`<h1>🤝 ${X('تحدي صحاب','Friend challenge')}</h1><p class="sub">${X('اللينك بيشيل بس اسمك المستعار وأيام الأسبوع (سجّلت/على الهدف) والهدف. مفيش سيرفر ولا حسابات، وبتبعته بنفسك من مشاركة الموبايل.','The link carries only your nickname, the week\'s daily flags (logged / on goal) and a target. No server, no accounts, and you send it yourself from your phone\'s share sheet.')}</p>
 <div class="card"><label class="f">${X('اسمك المستعار','Your nickname')}</label><input id="cn_" value="${esc(c.nick)}" maxlength="20" placeholder="${X('مثلاً: زكي','e.g. Zaki')}">
 <label class="f">${X('الهدف: كام يوم على الهدف في الأسبوع؟','Target: days on goal this week')}</label>
 <div class="row" style="justify-content:flex-start;gap:10px"><button class="icon" id="cm_">−</button><b style="min-width:30px;text-align:center">${nu(c.target)}</b><button class="icon" id="cp_">＋</button></div></div>`;
 if(th){const a=cnt(mine,2),b=cnt(th.f,2),la=cnt(mine,1),lb=cnt(th.f,1),T=th.t;
  h+=`<div class="card chcmp"><div class="row"><b>${X('أنت','You')}</b><span class="small">${X('أسبوع يبدأ','Week of')} ${esc(dateLabel(th.w))}</span><b>${esc(th.n)}</b></div>`;
  for(let i=0;i<7;i++)h+=`<div class="chrow" style="animation-delay:${i*40}ms"><span class="chi">${ic(mine[i])}</span><span class="small chd">${dl(i)}</span><span class="chi">${ic(th.f[i])}</span></div>`;
  h+=`<hr><div class="row"><b>${nu(a)}</b><span class="small">${X('أيام على الهدف','days on goal')}</span><b>${nu(b)}</b></div><div class="row small"><span>${nu(la)} ${X('مسجّلة','logged')}</span><span>${X('الهدف','target')} ${nu(Math.max(T,c.target))}</span><span>${nu(lb)} ${X('مسجّلة','logged')}</span></div>
  <p class="msg" style="margin-top:10px">${a>b?X('أنت قدّامه 💪','You are ahead 💪'):a<b?X('هو قدّامك، لسه فيه وقت!','They are ahead, still time!'):X('تعادل 🤝','All tied 🤝')}</p>
  <p class="small">${X('البيانات دي جاية من لينك استلمته، ومش متأكد منها (مفيش طريقة نمنع الغش).','This data comes from a link you received. It is not verified, and cheating cannot be prevented.')}</p></div>
  <button class="btn" id="csr">${X('ابعت ردّي (لينك)','Send my reply (link)')}</button> <button class="x small" id="ccl">${X('امسح بيانات صاحبي','Remove friend\'s data')}</button>`}
 else h+=`<div class="card chcmp"><div class="chrows">${[...Array(7)].map((_,i)=>`<div class="chrow"><span class="small chd">${dl(i)}</span><span class="chi">${ic(mine[i])}</span></div>`).join('')}</div><div class="small">${nu(cnt(mine,2))} ${X('أيام على الهدف · ','days on goal · ')}${nu(cnt(mine,1))} ${X('مسجّلة','logged')}</div></div>
  <button class="btn" id="csr">${X('ابعت تحدّي لصاحبك','Challenge a friend')}</button>
  <p class="small">${X('صاحبك يفتح اللينك فيشوف أسبوعك جنب أسبوعه، ويبعتلك لينك ردّ. مش لايف، وبيتبادل يدوي.','Your friend opens the link and sees your week next to theirs, then sends a link back. Not live, exchanged by hand.')}</p>`;
 host.innerHTML=h;
 const nk=$('#cn_');nk.onchange=()=>{c.nick=clean(nk.value);save()};
 $('#cm_').onclick=()=>{c.nick=clean(nk.value);c.target=Math.max(1,c.target-1);save();view()};$('#cp_').onclick=()=>{c.nick=clean(nk.value);c.target=Math.min(7,c.target+1);save();view()};
 $('#csr').onclick=()=>{c.nick=clean(nk.value);save();share(w)};const cl=$('#ccl');if(cl)cl.onclick=()=>{c.their=null;save();view()}}
function fromUrl(){let u;try{u=new URL(location.href)}catch(e){return}const p=u.searchParams.get('ch');if(p==null)return;
 u.searchParams.delete('ch');try{history.replaceState(null,'',u.pathname+(u.search||'')+u.hash)}catch(e){}
 let o=null;try{o=valid(unb64(p))}catch(e){}
 if(!o){setTimeout(()=>toast(X('اللينك ده مش صالح','That challenge link is not valid')),600);return}
 CH().their=o;save();state.tab='more';state.sub='chal';setTimeout(()=>{try{render();toast(X('وصلك تحدي من ','Challenge from ')+o.n)}catch(e){}},400)}
window.SUBV=window.SUBV||{};window.SUBV.chal=view;
window.HUBX=window.HUBX||[];window.HUBX.push(['chal','🤝',['تحدي صحاب','Friend challenge'],['قارن أسبوعك بأسبوع صاحبك بلينك','Compare weeks with a friend by link']]);
window.INIT=window.INIT||[];window.INIT.push(fromUrl);
window.chalTest={flags,link,valid,unb64,wkStart};
})();
