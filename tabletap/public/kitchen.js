// Kitchen page: staff PIN, live order board, waiter calls.
(function(){
const COLS=[['new','New'],['cooking','Cooking'],['ready','Ready']],BTN={new:'Start cooking',cooking:'Mark ready',ready:'Served'};
const mmss=ms=>{const s=Math.max(0,Math.floor(ms/1000));return pad(Math.floor(s/60))+':'+pad(s%60)};
function pinView(){return `<div class="card stack" style="max-width:360px;margin:40px auto"><span class="eyebrow">Staff only</span><h1 style="font-size:22px">Enter staff PIN</h1>
  <form id="pinForm" class="stack" style="gap:10px"><label>PIN<input id="pinIn" type="password" inputmode="numeric" autocomplete="current-password" required></label>
  <div id="pinErr" style="color:var(--bad);font-size:12px;min-height:16px"></div><button class="btn" type="submit">Open</button></form></div>`}
function draw(){
  const S=TT.S,app=$('#app');
  const brandEl=$('#brandName');
  if(brandEl)brandEl.textContent="Beary’s Cafe";
  if(!S||S.role!=='staff'){app.innerHTML=TT.err&&!S?`<div class="empty">${esc(TT.err)}</div>`:pinView();return}
  const open=S.calls.filter(c=>!c.done);
  app.innerHTML=`${open.length?`<div class="card row wrap calls">${open.map(c=>`<span class="pill warn">🛎️ Table ${pad(c.table)} needs a waiter</span><button class="btn small ghost" data-act="callDone" data-v="${esc(c.id)}">Done</button>`).join('')}</div>`:''}
  <div class="row between wrap" style="margin-bottom:14px"><h1 style="font-size:22px">Beary’s Cafe · Kitchen display</h1><span class="pill">● Live</span></div>
  <div class="board">${COLS.map(([k,label])=>{
    const list=S.orders.filter(o=>o.status===k).sort((a,b)=>a.t-b.t);
    return `<section class="col" aria-label="${esc(label)}"><div class="hd ${k}"><span>${esc(label)}</span><span>${list.length}</span></div>
    ${list.length?list.map(o=>`<article class="ticket ${Date.now()-o.t>15*60000&&k!=='ready'?'late':''}">
      <div class="h"><span>#${esc(o.id)}</span><span>T${pad(o.table)}</span></div>
      <ul>${o.items.map(i=>`<li>${i.qty}× ${esc(i.name)}</li>`).join('')}</ul>
      <div class="tm" data-since="${o.t}">${mmss(Date.now()-o.t)}</div>
      ${k!=='ready'?`<button class="cancel" data-act="cancel" data-v="${esc(o.id)}">Cancel order</button>`:''}
      <button class="btn" data-act="advance" data-v="${esc(o.id)}">${BTN[k]}</button></article>`).join(''):`<div class="empty" style="font-size:12px">${k==='new'?'Waiting for next order':'Nothing here'}</div>`}</section>`}).join('')}</div>`;
}
TT.onState=()=>softDraw(draw);
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b)return;
  act(b.dataset.act,{id:b.dataset.v}).then(()=>{if(b.dataset.act==='cancel')toast('Order cancelled, stock returned')},()=>{});
});
document.addEventListener('submit',async e=>{
  if(e.target.id!=='pinForm')return;e.preventDefault();
  const p=$('#pinIn').value.trim(),r=await fetch('/api/state?table=1&pin='+encodeURIComponent(p));
  if(!r.ok){$('#pinErr').textContent='That PIN is not right.';$('#pinIn').select();return}
  TT.pin=p;try{sessionStorage.setItem('tabletap.pin',p)}catch(x){}
  TT.S=await r.json();live();draw();
});
setInterval(()=>document.querySelectorAll('[data-since]').forEach(el=>{el.textContent=mmss(Date.now()-(+el.dataset.since))}),1000);
(async function(){
  if(TT.pin){const r=await fetch('/api/state?table=1&pin='+encodeURIComponent(TT.pin));if(r.ok){TT.S=await r.json();live()}else TT.pin=''}
  draw();
})();
})();