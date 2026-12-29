// Shared helpers: talks to the server (same API as before) and keeps the page live.
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>'Rs '+Math.round(n).toLocaleString('en-US');
const pad=n=>String(n).padStart(2,'0');
const TT={S:null,pin:'',table:1,phone:'',err:'',es:null,onState(){}};
try{TT.pin=sessionStorage.getItem('tabletap.pin')||''}catch(e){}
function toast(m){const e=document.createElement('div');e.className='toast';e.textContent=m;e.setAttribute('role','status');document.body.appendChild(e);setTimeout(()=>e.remove(),1800)}
async function act(type,extra){
  const r=await fetch('/api/act',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type,table:TT.table,pin:TT.pin,phone:TT.phone,...extra})});
  const j=await r.json().catch(()=>({}));
  if(!r.ok){toast(j.error||'Something went wrong');throw new Error(j.error)}
  TT.S=j;TT.onState();return j;
}
function live(){
  if(TT.es)TT.es.close();
  TT.es=new EventSource('/api/events?table='+TT.table+(TT.pin?'&pin='+encodeURIComponent(TT.pin):'')+'&phone='+encodeURIComponent(TT.phone));
  TT.es.onmessage=e=>{TT.err='';TT.S=JSON.parse(e.data);TT.onState()};
  TT.es.onerror=()=>{if(!TT.S){TT.err='Cannot reach the restaurant right now. Check your connection and refresh.';TT.onState()}};
}
// keep typing undisturbed: if a field is focused, redraw after it loses focus
function softDraw(draw){
  const a=document.activeElement;
  if(a&&$('#app').contains(a)&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)){a.addEventListener('blur',draw,{once:true});return}
  draw();
}
