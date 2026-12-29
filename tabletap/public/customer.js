// Customer page: menu, cart, live order tracking, call waiter, bill, pay, review.
(function(){
let cart={},cat='All',stars=0,tags=[],text='',reviewed=false,editing=false,upiOpen=false;
let cust={name:'',phone:''};
try{cust=Object.assign(cust,JSON.parse(localStorage.getItem('tabletap.cust')||'{}'))}catch(e){}
const hasCust=()=>!!(cust.name&&cust.phone);
function readTable(){const m=/table-(\d+)/.exec(location.hash);let t=m?+m[1]:0;
  try{if(t)localStorage.setItem('tabletap.table',t);else t=+localStorage.getItem('tabletap.table')||1}catch(e){}return t||1}
TT.table=readTable();TT.phone=cust.phone;
const STEP={new:0,cooking:1,ready:2,served:3},LABELS=['Received','Preparing','Ready','Served'],TAX=.05;

function escAttr(v){return esc(String(v??'')).replace(/'/g,'&#39;')}
function picHtml(i){
  const fb=esc(i.emoji||'🍽️');
  if(!i.img)return `<div class="pic">${fb}</div>`;
  return `<div class="pic"><img src="${escAttr(i.img)}" alt="${escAttr(i.name)}" loading="lazy" onerror="this.remove();this.parentElement.textContent='${fb}'"></div>`;
}

function detailsCard(){
  if(hasCust()&&!editing)return `<div class="card row between wrap"><div><div class="mute" style="font-size:12px">Ordering as</div><b>${esc(cust.name)}</b> <span class="mute num">· ${esc(cust.phone)}</span></div><button class="btn small ghost" data-act="edit">Change</button></div>`;
  return `<div class="card stack" style="gap:10px"><div><h2>Your details</h2><p class="mute" style="margin:2px 0 0;font-size:12px">We use these only to reach you about your order.</p></div>
    <label>Name<input id="cName" value="${escAttr(cust.name)}" autocomplete="name"></label>
    <label>Mobile number<input id="cPhone" type="tel" inputmode="tel" value="${escAttr(cust.phone)}" autocomplete="tel" placeholder="98765 43210"></label>
    <button class="btn" data-act="saveCust">Save details</button></div>`;
}
function stampCard(S){
  if(!hasCust()||editing||!S.stamps)return '';
  const s=S.stamps,dots=Array.from({length:s.goal},(_,i)=>`<span class="dot ${i<s.stamps?'on':''}"></span>`).join('');
  return `<div class="card stack" style="gap:10px"><div class="row between wrap"><b>Your stamp card</b><span class="mute num">${s.stamps} of ${s.goal} visits</span></div><div class="row wrap" style="gap:6px">${dots}</div>${s.available?`<div class="pill">You have ${s.available} free item${s.available>1?'s':''} worth up to ₹200. Ask staff to add it to your bill.</div>`:`<div class="mute" style="font-size:12px">${s.goal-s.stamps} more paid visit${s.goal-s.stamps===1?'':'s'} for a free item worth up to ₹200.</div>`}</div>`;
}
function menuHtml(S){
  const items=S.menu.filter(i=>cat==='All'||i.cat===cat);
  return items.map(i=>{
    const q=cart[i.id]||0,out=!i.on||(i.stock!=null&&i.stock<=0);
    const ctl=out?'<span class="pill bad">Sold out</span>':`<div class="qty">${q?`<button class="minus" data-act="sub" data-v="${escAttr(i.id)}" aria-label="Remove one ${escAttr(i.name)}">−</button><b class="num">${q}</b>`:''}<button data-act="add" data-v="${escAttr(i.id)}" aria-label="Add ${escAttr(i.name)}">+</button></div>`;
    return `<div class="item ${out?'off':''}">${picHtml(i)}
      <div class="grow"><b>${esc(i.name)}</b><div class="mute" style="font-size:12px">${esc(i.desc||'')}${i.stock!=null&&i.stock>0&&i.stock<=5?` · <span style="color:var(--amber)">Only ${i.stock} left</span>`:''}</div></div>
      <div class="item-footer"><div class="num" style="font-weight:700;white-space:nowrap">${money(i.price)}</div>${ctl}</div></div>`;
  }).join('');
}
function ordersHtml(active,lastPaid){
  if(!active.length)return `<div class="empty">${lastPaid?'Paid. Thank you for dining with us.':'Nothing ordered yet. Add items above and send them to the kitchen.'}</div>`;
  return active.map(o=>{const s=STEP[o.status]??0;
    return `<div class="card"><div class="row between"><div><b>Order #${esc(o.id)}</b></div><span class="pill ${s>=2?'':'warn'}">${LABELS[s]}</span></div>
      <div class="mute" style="font-size:12px;margin-top:4px">${o.items.map(i=>i.qty+'× '+esc(i.name)).join(', ')}</div>
      ${s<2?`<div class="row between" style="margin-top:12px"><span class="mute" style="font-size:12px">Estimated time</span><b style="color:var(--amber)">15–20 min</b></div><div class="bar"><b style="width:${s?55:18}%"></b></div>`:''}<div class="track"><div class="fill" style="width:calc((100% - 16px) * ${s/3})"></div>${LABELS.map((l,i)=>`<div class="step ${i<=s?'done':''}"><i></i>${l}</div>`).join('')}</div></div>`;
  }).join('');
}
function billHtml(S,T,active){
  const lines={};active.forEach(o=>o.items.forEach(i=>{const l=lines[i.name]||(lines[i.name]={name:i.name,qty:0,amt:0});l.qty+=i.qty;l.amt+=i.qty*i.price}));
  const arr=Object.values(lines);if(!arr.length)return '';
  const sub=arr.reduce((a,l)=>a+l.amt,0),tax=Math.round(sub*TAX),total=sub+tax,st=S.settings;
  const pend=S.pays.find(p=>p.table===T&&p.status==='pending');
  const upi=st.upi?`<div class="card stack" style="align-items:center;text-align:center;gap:10px"><b>Pay ${money(total)}</b>
      ${st.qrImage?`<img src="${escAttr(st.qrImage)}" alt="Payment QR code" style="width:220px;max-width:100%;background:#fff;border-radius:12px;padding:8px">`:''}
      <div class="mute" style="font-size:12px">UPI ID</div><b class="num">${esc(st.upi)}</b>
      <a class="btn" style="text-decoration:none" href="${escAttr(`upi://pay?pa=${encodeURIComponent(st.upi)}&pn=${encodeURIComponent(st.upiName||st.name)}&am=${total}&cu=INR&tn=${encodeURIComponent('Table '+pad(T))}`)}">Open UPI app to pay</a>
      <button class="btn ghost" data-act="pay" data-v="upi">I have paid</button></div>`
    :`<div class="card mute" style="font-size:13px">Online payment isn't set up yet. Please pay by cash or at the counter.</div>`;
  return `<h2>Pay your way</h2><div class="receipt"><h3>YOUR BILL</h3><div class="sub">Table ${pad(T)} · ${esc(st.name)}</div><hr>
    ${arr.map(l=>`<div class="ln"><span>${l.qty}× ${esc(l.name)}</span><span class="num">${l.amt.toLocaleString('en-IN')}</span></div>`).join('')}<hr>
    <div class="ln" style="opacity:.7"><span>Subtotal</span><span class="num">${sub.toLocaleString('en-IN')}</span></div>
    <div class="ln" style="opacity:.7"><span>Tax (5%)</span><span class="num">${tax.toLocaleString('en-IN')}</span></div><hr>
    <div class="ln tot"><span>TOTAL</span><span class="num">${money(total)}</span></div></div>
    ${pend?`<div class="card"><span class="pill warn">Waiting</span> <span class="mute">Staff are coming to collect ${esc(pend.method)} payment of <b class="num">${money(pend.amount)}</b>.</span></div>`
    :`<div class="pay"><button data-act="upiShow">📱<br>UPI / QR</button><button data-act="pay" data-v="cash">💵<br>Cash</button><button data-act="pay" data-v="counter">🧾<br>Counter</button></div>${upiOpen?upi:''}`}`;
}
function draw(){
  const S=TT.S,app=$('#app');
  if(!S){app.innerHTML=`<div class="empty">${esc(TT.err||'Loading menu…')}</div>`;return}
  const st=S.settings,T=TT.table;
  const brandEl=$('#brandName');
  if(brandEl&&!brandEl.textContent.trim())brandEl.textContent="Beary’s Cafe";
  const cats=['All',...new Set(S.menu.map(i=>i.cat))];
  const lines=Object.entries(cart).filter(([,q])=>q>0).map(([id,q])=>({q,m:S.menu.find(i=>i.id===id)})).filter(x=>x.m);
  const count=lines.reduce((a,x)=>a+x.q,0),total=lines.reduce((a,x)=>a+x.q*x.m.price,0);
  const active=S.orders.filter(o=>o.table===T&&!o.paid&&o.status!=='cancelled');
  const openCall=S.calls.find(c=>c.table===T&&!c.done);
  const lastPaid=!active.length&&S.pays.some(p=>p.table===T&&p.status==='paid');
  app.innerHTML=`<div class="stack">
    <div><span class="eyebrow">Table ${pad(T)}</span><h1 style="margin-top:12px">Scan. Menu opens.<br><em>No waiting.</em></h1></div>
    ${detailsCard()}${stampCard(S)}
    <div class="row between wrap"><span class="mute">You are seated at</span><select id="tableSel" aria-label="Table number" style="width:auto">${Array.from({length:st.tables},(_,i)=>`<option value="${i+1}" ${i+1===T?'selected':''}>Table ${pad(i+1)}</option>`).join('')}</select></div>
    <div class="quick">
      <button class="card" data-act="call" ${openCall?'disabled':''}><span class="ico">🛎️</span><b>Call a waiter</b><span class="mute" style="font-size:12px">${openCall?'Sent · staff notified':'No more waving hands'}</span></button>
      <div class="card" style="display:flex;flex-direction:column;gap:8px"><span class="ico">📶</span><b>Free Wi-Fi</b><button class="chip" data-act="wifi" style="text-align:left">${esc(st.wifiPass)} · tap to copy</button></div>
    </div>
    <div class="cats">${cats.map(c=>`<button class="chip ${c===cat?'on':''}" data-act="cat" data-v="${escAttr(c)}">${esc(c)}</button>`).join('')}</div>
    <div class="menu-grid">${menuHtml(S)}</div>
    <h2>Your orders</h2>${ordersHtml(active,lastPaid)}
    ${billHtml(S,T,active)}
    <h2>How was your meal?</h2>
    ${reviewed?`<div class="card" style="text-align:center">Thanks for the feedback. It helps the team.</div>`:`<div class="card stack">
      <div class="stars" role="radiogroup" aria-label="Rating">${[1,2,3,4,5].map(n=>`<button class="${n<=stars?'on':''}" data-act="star" data-v="${n}" role="radio" aria-checked="${n===stars}" aria-label="${n} star${n>1?'s':''}">★</button>`).join('')}</div>
      ${stars?`<div style="text-align:center"><span class="pill warn">${['','Poor','Fair','Good','Great','Excellent'][stars]}</span></div>`:''}
      <div class="tags">${['Tasty food','Fast service','Great ambience','Value for money'].map(t=>`<button class="chip ${tags.includes(t)?'on':''}" data-act="tag" data-v="${escAttr(t)}">${esc(t)}</button>`).join('')}</div>
      <textarea id="revText" rows="2" placeholder="Anything else? (optional)" aria-label="Comment">${esc(text)}</textarea>
      ${stars>=4?`<a class="glink" href="${escAttr(st.googleUrl||'https://www.google.com/search?q='+encodeURIComponent("Beary's Cafe Bengaluru reviews"))}" target="_blank" rel="noopener"><span><b>G</b>&nbsp; Review us on Google</span><span>→</span></a>`:''}
      <button class="btn" data-act="review" ${stars?'':'disabled'}>Send feedback</button></div>`}
  </div>
  ${count?`<div class="cartbar"><div class="in"><span class="num">${count} item${count>1?'s':''} · ${money(total)}</span><button data-act="place">Send to kitchen</button></div></div>`:''}`;
}
TT.onState=()=>softDraw(draw);

document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b||b.disabled)return;
  const a=b.dataset.act,v=b.dataset.v,go=(t,x,m)=>act(t,x).then(()=>m&&toast(m),()=>{});
  if(a==='cat'){cat=v;draw()}
  else if(a==='add'){cart[v]=(cart[v]||0)+1;draw()}
  else if(a==='sub'){cart[v]=Math.max(0,(cart[v]||0)-1);draw()}
  else if(a==='edit'){editing=true;draw()}
  else if(a==='saveCust'){
    const n=$('#cName').value.trim(),p=$('#cPhone').value.trim();
    if(n.length<2)return toast('Please enter your name');
    if(!/^\d{10,13}$/.test(p.replace(/[\s()+-]/g,'')))return toast('Please enter a valid mobile number');
    cust={name:n.slice(0,60),phone:p.slice(0,20)};TT.phone=cust.phone;
    try{localStorage.setItem('tabletap.cust',JSON.stringify(cust))}catch(x){}
    editing=false;live();draw();toast('Details saved');
  }
  else if(a==='place'){
    const items=Object.entries(cart).filter(([,q])=>q>0).map(([id,qty])=>({id,qty}));
    if(!items.length)return;
    if(!hasCust()){editing=true;draw();return toast('Please add your name and mobile number first')}
    act('place',{items,customer:cust}).then(()=>{cart={};toast('Order sent to the kitchen')},()=>{});
  }
  else if(a==='call')go('call',{},'Waiter notified · Table '+pad(TT.table));
  else if(a==='wifi'){const p=TT.S.settings.wifiPass;navigator.clipboard?navigator.clipboard.writeText(p).then(()=>toast('Password copied'),()=>toast('Password: '+p)):toast('Password: '+p)}
  else if(a==='upiShow'){upiOpen=!upiOpen;draw()}
  else if(a==='pay'){upiOpen=false;go('pay',{method:v},'Staff are on their way')}
  else if(a==='star'){stars=+v;draw()}
  else if(a==='tag'){tags=tags.includes(v)?tags.filter(t=>t!==v):[...tags,v];draw()}
  else if(a==='review')act('review',{stars,text:text.trim(),tags}).then(()=>{reviewed=true;stars=0;tags=[];text='';draw()},()=>{});
});
document.addEventListener('input',e=>{if(e.target.id==='revText')text=e.target.value});
document.addEventListener('change',e=>{if(e.target.id==='tableSel')location.hash='table-'+e.target.value});
window.addEventListener('hashchange',()=>{TT.table=readTable();reviewed=false;live();draw()});

function mountHoneycomb(){
  const canvas=document.getElementById('honeycomb-bg');
  if(!canvas)return;
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const colors=['#e8be4a','#a45a2a','#7c8d7a','#637361','#d4a84f'];
  const radius=38,dx=radius*Math.sqrt(3),dy=radius*1.5;
  let w=0,h=0,hexes=[];
  function resize(){
    const dpr=Math.min(window.devicePixelRatio||1,2);
    w=window.innerWidth;h=window.innerHeight;
    canvas.width=Math.floor(w*dpr);canvas.height=Math.floor(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    hexes=[];
    const cols=Math.ceil(w/dx)+2,rows=Math.ceil(h/dy)+2;
    for(let r=-1;r<rows;r++)for(let c=-1;c<cols;c++){
      hexes.push({x:c*dx+(r%2?dx/2:0),y:r*dy,scale:1,targetScale:1,glow:0,color:colors[(r+c+40)%colors.length]});
    }
  }
  function drawHex(x){
    const r=radius*x.scale-2;
    ctx.beginPath();
    for(let i=0;i<6;i++){const a=(Math.PI/3)*i-Math.PI/6,px=x.x+r*Math.cos(a),py=x.y+r*Math.sin(a);i?ctx.lineTo(px,py):ctx.moveTo(px,py)}
    ctx.closePath();
    if(x.glow>.02){
      ctx.save();ctx.shadowBlur=18*x.glow;ctx.shadowColor=x.color;ctx.fillStyle=x.color;ctx.globalAlpha=Math.min(.45,x.glow*.55);ctx.fill();
      ctx.strokeStyle='#fbf8f1';ctx.globalAlpha=x.glow*.7;ctx.lineWidth=1.2;ctx.stroke();ctx.restore();
    }else{ctx.strokeStyle='rgba(124,141,122,.16)';ctx.lineWidth=1;ctx.stroke()}
  }
  function hit(mx,my,p){
    const hr=radius*2.3;
    for(const x of hexes){const d=Math.hypot(x.x-mx,x.y-my);if(d<hr){const s=(1-d/hr)*p;x.glow=Math.max(x.glow,s);x.targetScale=Math.max(x.targetScale,1+.14*s);if(p>1.1)x.color=colors[Math.floor(Math.random()*colors.length)]}}
  }
  window.addEventListener('pointermove',e=>hit(e.clientX,e.clientY,.8),{passive:true});
  window.addEventListener('pointerdown',e=>hit(e.clientX,e.clientY,1.4),{passive:true});
  window.addEventListener('resize',resize);
  resize();
  (function tick(){
    ctx.clearRect(0,0,w,h);
    for(const x of hexes){x.glow*=.94;x.scale+=(x.targetScale-x.scale)*.2;x.targetScale+=(1-x.targetScale)*.1;drawHex(x)}
    requestAnimationFrame(tick);
  })();
}

mountHoneycomb();
live();draw();
})();