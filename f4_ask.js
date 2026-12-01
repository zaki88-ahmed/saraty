'use strict';
/* Saraty f4: "Ask Saraty" assistant. OFF by default. Uses the user's own Gemini key (the same one as the photo estimate). Only when he taps send, the question
   plus a short summary of his goal and recent log is sent to Google's Gemini API. Nothing goes to the developer. */
(function(){
function AS(){S.ask=Object.assign({on:false,ok:false},S.ask||{});return S.ask}
const B='https://generativelanguage.googleapis.com/v1beta/';
let msgs=[],busy=false;
function ctx(){const d=today(),tt=totals(d),goal=S.goal||0,mn={b:'b',l:'l',d:'d',s:'s'};
 const items=(S.log[d]||[]).map(x=>({meal:MEALS.find(m=>m[0]===x.m)?MEALS.find(m=>m[0]===x.m)[1]:x.m,food:(x.n||'').slice(0,60),qty:x.q,kcal:Math.round(x.k*x.q),p:Math.round(x.p*x.q),c:Math.round(x.cb*x.q),f:Math.round(x.f*x.q)}));
 const week=[...Array(7)].map((_,i)=>{const k=addDays(d,i-6);const t=totals(k);return{date:k,kcal:Math.round(t.k),items:(S.log[k]||[]).length}});
 const o={now:new Date().toLocaleString('en-GB'),calorie_goal:Math.round(goal),goal_type:(S.profile&&S.profile.goal)||null,diet_mode:(S.diet&&S.diet.mode)||'std',today:{eaten_kcal:Math.round(tt.k),protein_g:Math.round(tt.p),carbs_g:Math.round(tt.cb),fat_g:Math.round(tt.f),remaining_kcal:Math.round(goal-tt.k),water_cups:(S.water&&S.water[d])||0,items},last_7_days:week};
 if(window.stepsTest&&stepsTest.get(d))o.today.steps=stepsTest.get(d);return o}
async function model(key){let m=localStorage.getItem(GM);if(m)return m;const r=await fetch(B+'models',{headers:{'x-goog-api-key':key}});const j=await r.json();if(!r.ok)throw new Error((j.error&&j.error.message)||'HTTP '+r.status);
 const ms=(j.models||[]).filter(x=>(x.supportedGenerationMethods||[]).includes('generateContent')&&/gemini-[\d.]+-flash$/.test(x.name)).map(x=>x.name).sort().reverse();m=ms[0];if(!m)throw new Error('no model');localStorage.setItem(GM,m);return m}
async function ask(q){const key=localStorage.getItem(GK);if(!key)throw new Error('nokey');const m=await model(key);
 const sys='You are Saraty, a friendly nutrition-tracking assistant inside a calorie app used mostly by Egyptians and Arabs. Answer in the same language and dialect as the question (Egyptian Arabic or English), briefly (under 120 words). Use ONLY the JSON data about the user that is provided for facts about what they ate; if something is not in it, say you do not see it. For suggestions, prefer common Egyptian/Arab dishes and respect their remaining calories and diet mode. Give general nutrition information only, never medical advice. User data: '+JSON.stringify(ctx());
 const hist=msgs.slice(-7,-1).map(x=>({role:x.r==='u'?'user':'model',parts:[{text:x.t}]}));
 const r=await fetch(B+m+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({systemInstruction:{parts:[{text:sys}]},contents:hist.concat([{role:'user',parts:[{text:q}]}]),generationConfig:{temperature:.5,maxOutputTokens:500}})});
 const j=await r.json();if(!r.ok){if(r.status===404)localStorage.removeItem(GM);throw new Error((j.error&&j.error.message)||'HTTP '+r.status)}
 const t=j.candidates&&j.candidates[0]&&j.candidates[0].content&&j.candidates[0].content.parts.map(p=>p.text||'').join('');if(!t)throw new Error('empty');return t}
const SUG=()=>[X('أكلت إيه النهارده؟','What did I eat today?'),X('أنهي عشا مناسب دلوقتي؟','What\'s a good dinner now?'),X('أنا ماشي إزاي الأسبوع ده؟','How am I doing this week?')];
function view(){const host=$('#sub')||$('#app'),a=AS(),key=!!localStorage.getItem(GK);
 let h=`<h1>🤖 ${X('اسأل سعراتي','Ask Saraty')}</h1><p class="sub">${X('بيجاوب من سجلك وأهدافك','Answers from your own log and goals')}</p>`;
 if(!a.on||!key||!a.ok){
  h+=`<div class="card"><b>${X('اختياري وبيشتغل بمفتاحك أنت','Optional, and it uses your own key')}</b><p class="small">${X('لما تدوس إرسال، سؤالك مع ملخص صغير من هدفك وأكلك (النهارده وآخر ٧ أيام) بيتبعت لـ Google Gemini باستخدام مفتاحك المجاني. مفيش حاجة بتروح للمطوّر. المفتاح بيتخزن على موبايلك بس.','When you tap send, your question plus a short summary of your goal and food log (today and the last 7 days) is sent to Google\'s Gemini API using your own free key. Nothing goes to the developer. The key stays on your device.')}</p>
  ${key?'':`<input id="ak" placeholder="${X('الصق مفتاح Gemini هنا','Paste your Gemini key')}" autocomplete="off"><p class="small">${X('مفتاح مجاني من Google AI Studio، من غير بطاقة. (نفس مفتاح تقدير الصورة)','Free key from Google AI Studio, no card. (Same key as the photo estimate.)')}</p>`}
  <label class="chk" style="display:flex;gap:8px;align-items:center;margin:8px 0"><input type="checkbox" id="ac" style="width:auto" ${a.ok?'checked':''}><span class="small">${X('فاهم إن بياناتي دي هتتبعت لـ Google لما أسأل.','I understand this data is sent to Google when I ask.')}</span></label>
  <button class="btn" id="aon">${X('شغّل','Turn on')}</button></div>`}
 else{
  h+=`<div id="ach" style="min-height:120px">${msgs.map(m=>`<div class="bub ${m.r}">${esc(m.t).replace(/\n/g,'<br>')}</div>`).join('')||`<div class="chips" style="flex-wrap:wrap">${SUG().map((s,i)=>`<button class="chip" data-as="${i}">${s}</button>`).join('')}</div>`}${busy?`<div class="bub m">…</div>`:''}</div>
  <div class="row" style="gap:8px;margin-top:8px"><input id="aq" placeholder="${X('اسأل عن أكلك…','Ask about your food…')}" style="flex:1"><button class="icon" id="amic" aria-label="mic" ${(window.SpeechRecognition||window.webkitSpeechRecognition)?'':'hidden'}>🎤</button><button class="btn sm" id="asd" style="flex:none">${X('إرسال','Send')}</button></div>
  <details class="card"><summary class="small">${X('إيه اللي بيتبعت؟','What gets sent?')}</summary><pre class="small" style="white-space:pre-wrap;direction:ltr;text-align:left;max-height:220px;overflow:auto">${esc(JSON.stringify(ctx(),null,1))}</pre></details>
  <div class="row"><button class="x small" id="aclr">${X('امسح المحادثة','Clear chat')}</button><button class="x small" id="aoff">${X('اقفل الميزة','Turn off')}</button></div>
  <p class="small">${X('إجابات تقريبية من ذكاء اصطناعي، ومش نصيحة طبية.','AI answers are approximate and not medical advice.')}</p>`}
 host.innerHTML=h;
 const re=()=>{save();view()};
 const on=$('#aon');if(on)on.onclick=()=>{const k=$('#ak');if(k&&k.value.trim())localStorage.setItem(GK,k.value.trim());if(!localStorage.getItem(GK)){toast(X('محتاج مفتاح الأول','A key is needed first'));return}if(!$('#ac').checked){toast(X('علّم على الموافقة الأول','Tick the box to continue'));return}a.on=true;a.ok=true;re()};
 const off=$('#aoff');if(off)off.onclick=()=>{a.on=false;a.ok=false;msgs=[];re()};
 const cl=$('#aclr');if(cl)cl.onclick=()=>{msgs=[];view()};
 const send=async q=>{q=(q||'').trim();if(!q||busy)return;msgs.push({r:'u',t:q});busy=true;view();
  try{const t=await ask(q);msgs.push({r:'m',t})}catch(e){msgs.push({r:'m',t:X('معرفتش أجاوب: ','Could not answer: ')+(e.message==='nokey'?X('مفيش مفتاح','no key'):e.message)})}busy=false;view();const c=$('#ach');if(c)c.lastElementChild&&c.lastElementChild.scrollIntoView({block:'nearest'})};
 const sd=$('#asd');if(sd){sd.onclick=()=>send($('#aq').value);$('#aq').onkeydown=e=>{if(e.key==='Enter')send(e.target.value)}}
 document.querySelectorAll('[data-as]').forEach(b=>b.onclick=()=>send(SUG()[+b.dataset.as]));
 const mic=$('#amic');if(mic)mic.onclick=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;const r=new SR();r.lang=AR?'ar-EG':'en-US';r.interimResults=false;r.onresult=e=>{const t=e.results[0][0].transcript;$('#aq').value=t;send(t)};r.onerror=()=>toast(X('الميكروفون مش شغّال','Voice input did not work'));try{r.start();toast(X('اتكلم…','Listening…'))}catch(e){}}}
window.SUBV=window.SUBV||{};window.SUBV.ask=view;
window.HUBX=window.HUBX||[];window.HUBX.push(['ask','🤖',['اسأل سعراتي','Ask Saraty'],['مساعد من سجلك (اختياري)','Assistant from your log (optional)']]);
window.askTest={ctx};
})();
