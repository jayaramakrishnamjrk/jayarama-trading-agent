const START=5000, DAILY_LIMIT=50;
const $=id=>document.getElementById(id);
let state=load();
function load(){try{return JSON.parse(localStorage.getItem("jayarama-paper-v1"))||fresh()}catch{return fresh()}}
function fresh(){return {cash:START,positions:[],ledger:[],realised:0,dayKey:new Date().toLocaleDateString("en-CA")}}
function save(){localStorage.setItem("jayarama-paper-v1",JSON.stringify(state));render()}
function money(n){return "₹"+Number(n).toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2})}
function todayRealised(){const k=new Date().toLocaleDateString("en-CA");return state.ledger.filter(x=>x.day===k&&x.type==="SELL").reduce((s,x)=>s+x.pnl,0)}
function unrealised(){return state.positions.reduce((s,p)=>s+(p.last-p.entry)*p.qty,0)}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function render(){
 const up=unrealised(), net=state.realised+up, today=todayRealised();
 $("wallet").textContent=money(START+state.realised+up);
 $("cash").textContent=money(state.cash);
 $("netPnl").textContent=money(net);$("netPnl").className=net>=0?"positive":"negative";
 $("todayPnl").textContent=money(today);$("todayPnl").className=today>=0?"positive":"negative";
 $("riskStatus").textContent=today<=-DAILY_LIMIT?"Daily paper loss threshold reached":"Daily loss warning: ₹50";
 $("openCount").textContent=state.positions.length+" open position"+(state.positions.length===1?"":"s");
 if(!state.positions.length){$("positions").className="empty";$("positions").textContent="No open positions yet."}
 else {$("positions").className="";$("positions").innerHTML=state.positions.map(p=>{let pl=(p.last-p.entry)*p.qty;return `<div class="position"><div class="rowtop"><div><span class="symbol">${escapeHtml(p.symbol)}</span><div class="sub">${p.qty} shares · Entry ${money(p.entry)} · Last ${money(p.last)}</div></div><strong class="pnl ${pl>=0?"positive":"negative"}">${money(pl)}</strong></div><div class="sub">Stop: ${p.stop?money(p.stop):"—"} · Target: ${p.target?money(p.target):"—"}</div><div class="position-actions"><button class="mini" data-update="${p.id}">Update price</button><button class="mini" data-close="${p.id}">Close position</button></div></div>`}).join("");}
 if(!state.ledger.length){$("ledger").className="empty";$("ledger").textContent="No trades recorded."}
 else {$("ledger").className="";$("ledger").innerHTML=state.ledger.slice().reverse().map(x=>`<div class="ledger-row"><div class="rowtop"><strong>${escapeHtml(x.type)} · ${escapeHtml(x.symbol)}</strong><strong class="${(x.pnl||0)>=0?"positive":"negative"}">${x.type==="SELL"?money(x.pnl):money(x.value)}</strong></div><div class="sub">${x.qty} shares at ${money(x.price)} · ${escapeHtml(x.day)} ${escapeHtml(x.time)}</div></div>`).join("")}
}
function msg(t,err=false){$("formMessage").textContent=t;$("formMessage").className="message"+(err?" error":"")}
$("tradeForm").addEventListener("submit",e=>{
 e.preventDefault();let symbol=$("symbol").value.trim().toUpperCase(),side=$("side").value,qty=Number($("qty").value),price=Number($("price").value),stop=Number($("stop").value)||null,target=Number($("target").value)||null;
 if(!symbol||!Number.isInteger(qty)||qty<1||!Number.isFinite(price)||price<=0)return msg("Enter a valid symbol, whole-number quantity and price.",true);
 if(todayRealised()<=-DAILY_LIMIT)return msg("Daily paper loss threshold reached. No new trades today.",true);
 const now=new Date(),day=now.toLocaleDateString("en-CA"),time=now.toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"});
 if(side==="BUY"){
  if(state.positions.length>=1)return msg("Only one open paper position is allowed.",true);
  let value=qty*price;if(value>state.cash)return msg("Insufficient virtual cash for this paper order.",true);
  if(stop!==null&&stop>=price)return msg("For a BUY, stop-loss should be below entry price.",true);
  if(target!==null&&target<=price)return msg("For a BUY, target should be above entry price.",true);
  state.cash-=value;let p={id:Date.now(),symbol,qty,entry:price,last:price,stop,target,opened:day};state.positions.push(p);
  state.ledger.push({type:"BUY",symbol,qty,price,value,day,time,pnl:0});msg("Paper BUY recorded. No real order was sent.");
 }else{
  let p=state.positions.find(p=>p.symbol===symbol);if(!p)return msg("You can only close a paper position opened by this simulator.",true);
  if(qty!==p.qty)return msg("For this first version, close the full paper position quantity.",true);
  let pnl=(price-p.entry)*qty;state.cash+=qty*price;state.realised+=pnl;state.positions=state.positions.filter(x=>x.id!==p.id);
  state.ledger.push({type:"SELL",symbol,qty,price,value:qty*price,day,time,pnl});msg("Paper position closed. Simulated P&L: "+money(pnl));
 }
 $("tradeForm").reset();$("qty").value=1;save();
});
$("positions").addEventListener("click",e=>{
 let u=e.target.dataset.update,c=e.target.dataset.close;
 if(u){let p=state.positions.find(x=>String(x.id)===u);if(!p)return;let v=prompt("Enter latest observed price for "+p.symbol+" (₹):",p.last);if(v===null)return;let n=Number(v);if(!Number.isFinite(n)||n<=0)return alert("Enter a valid positive price.");p.last=n;save();}
 if(c){let p=state.positions.find(x=>String(x.id)===c);if(!p)return;let v=prompt("Enter simulated exit price for "+p.symbol+" (₹):",p.last);if(v===null)return;let n=Number(v);if(!Number.isFinite(n)||n<=0)return alert("Enter a valid positive price.");let pnl=(n-p.entry)*p.qty,now=new Date();state.cash+=n*p.qty;state.realised+=pnl;state.positions=state.positions.filter(x=>x.id!==p.id);state.ledger.push({type:"SELL",symbol:p.symbol,qty:p.qty,price:n,value:n*p.qty,day:now.toLocaleDateString("en-CA"),time:now.toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"}),pnl});save();}
});
$("resetBtn").addEventListener("click",()=>{if(confirm("Delete all simulated trades and reset the virtual wallet to ₹5,000?")){state=fresh();save();msg("Simulation reset.");}});
$("refreshBtn").addEventListener("click",render);
render();
if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});