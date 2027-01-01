import React, { useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { addDoc, collection, deleteDoc, doc, onSnapshot, serverTimestamp, updateDoc } from "firebase/firestore";
import { Activity, CreditCard, LayoutDashboard, LogOut, Menu, Plus, Router, Search, Settings, ShieldCheck, Users, Wifi, X, AlertTriangle, CheckCircle2 } from "lucide-react";
import { auth, db } from "./firebase";

const nav = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Customers", icon: Users },
  { label: "Packages", icon: Wifi },
  { label: "Payments", icon: CreditCard },
  { label: "Routers", icon: Router },
  { label: "Network", icon: Activity },
  { label: "Settings", icon: Settings }
];
const money = n => "KES " + Number(n || 0).toLocaleString("en-KE");

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError("");
    try { await signInWithEmailAndPassword(auth, email.trim(), password); }
    catch (err) { setError(err.code === "auth/invalid-credential" ? "Email or password is incorrect." : err.message); }
    finally { setBusy(false); }
  }
  return <div className="login-shell"><div className="login-card"><div className="brand-mark"><Wifi size={25}/></div><div className="eyebrow">BIT MTAANI / ISP MANAGEMENT</div><h1>Welcome to ISP GURU</h1><p>Sign in to manage your subscribers and billing workspace.</p><form onSubmit={submit}><label>Administrator email<input type="email" required autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} placeholder="admin@example.com"/></label><label>Password<input type="password" required autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password"/></label>{error&&<div className="login-error">{error}</div>}<button className="primary-btn full" disabled={busy}>{busy?"Signing in…":"Sign in securely"}</button></form><small>Access is limited to authorised ISP GURU administrators.</small></div></div>;
}

export default function App() {
  const [user,setUser]=useState(undefined);
  const [profile,setProfile]=useState(null);
  const [page,setPage]=useState("Overview");
  const [mobileOpen,setMobileOpen]=useState(false);
  const [customers,setCustomers]=useState([]);
  const [plans,setPlans]=useState([]);
  const [payments,setPayments]=useState([]);
  const [query,setQuery]=useState("");
  const [modal,setModal]=useState("");
  const [notice,setNotice]=useState("");
  const [busy,setBusy]=useState(false);
  const [form,setForm]=useState({name:"",phone:"",service:"Hotspot",plan:""});
  const [planForm,setPlanForm]=useState({name:"",price:"",duration:"30 days",type:"Hotspot"});
  const [paymentForm,setPaymentForm]=useState({customerId:"",amount:"",method:"Cash",reference:""});
  const [error,setError]=useState("");

  useEffect(()=>onAuthStateChanged(auth,setUser),[]);
  useEffect(()=>{
    if(!user){setProfile(null);return;}
    return onSnapshot(doc(db,"users",user.uid),snap=>setProfile(snap.exists()?snap.data():null),err=>setError(err.message));
  },[user]);
  useEffect(()=>{
    if(!user || profile?.role!=="admin" || profile?.active!==true)return;
    const unsubscribers=[
      onSnapshot(collection(db,"customers"),s=>setCustomers(s.docs.map(d=>({id:d.id,...d.data()}))),e=>setError(e.message)),
      onSnapshot(collection(db,"packages"),s=>setPlans(s.docs.map(d=>({id:d.id,...d.data()}))),e=>setError(e.message)),
      onSnapshot(collection(db,"payments"),s=>setPayments(s.docs.map(d=>({id:d.id,...d.data()}))),e=>setError(e.message))
    ];
    return ()=>unsubscribers.forEach(fn=>fn());
  },[user,profile]);
  const active=customers.filter(c=>c.status==="Active").length;
  const total=payments.filter(p=>p.status==="Completed").reduce((s,p)=>s+Number(p.amount||0),0);
  const filtered=useMemo(()=>customers.filter(c=>(c.name+" "+c.phone+" "+c.plan).toLowerCase().includes(query.toLowerCase())),[customers,query]);
  const flash=t=>{setNotice(t);setTimeout(()=>setNotice(""),3000)};
  async function addCustomer(e){e.preventDefault();setBusy(true);try{await addDoc(collection(db,"customers"),{...form,status:"Pending",balance:0,createdAt:serverTimestamp()});setModal("");setForm({name:"",phone:"",service:"Hotspot",plan:""});flash("Customer saved to Firestore.");}catch(e){setError(e.message)}finally{setBusy(false)}}
  async function addPlan(e){e.preventDefault();setBusy(true);try{await addDoc(collection(db,"packages"),{...planForm,price:Number(planForm.price),createdAt:serverTimestamp()});setModal("");setPlanForm({name:"",price:"",duration:"30 days",type:"Hotspot"});flash("Package saved to Firestore.");}catch(e){setError(e.message)}finally{setBusy(false)}}
  async function addPayment(e){e.preventDefault();const customer=customers.find(c=>c.id===paymentForm.customerId);if(!customer)return;setBusy(true);try{await addDoc(collection(db,"payments"),{customerId:customer.id,customer:customer.name,method:paymentForm.method,reference:paymentForm.reference.trim(),amount:Number(paymentForm.amount),status:"Recorded",createdAt:serverTimestamp()});setModal("");setPaymentForm({customerId:"",amount:"",method:"Cash",reference:""});flash("Payment recorded. Internet access has NOT been activated automatically.");}catch(e){setError(e.message)}finally{setBusy(false)}}
  async function removeCustomer(c){if(!confirm("Delete "+c.name+"?"))return;try{await deleteDoc(doc(db,"customers",c.id));flash("Customer deleted.");}catch(e){setError(e.message)}}
  async function toggleStatus(c){try{await updateDoc(doc(db,"customers",c.id),{status:c.status==="Active"?"Suspended":"Active"});}catch(e){setError(e.message)}}
  if(user===undefined)return <div className="loading-screen">Loading ISP GURU…</div>;
  if(!user)return <Login/>;
  if(!profile)return <div className="loading-screen"><div className="login-card"><h2>Administrator profile not configured</h2><p>Your Firebase account is signed in, but its Firestore administrator profile is missing. Add a <b>users/{user.uid}</b> document as described in the setup guide.</p><button className="outline-btn" onClick={()=>signOut(auth)}>Sign out</button></div></div>;
  if(profile.role!=="admin" || profile.active!==true)return <div className="loading-screen"><div className="login-card"><h2>Access not authorised</h2><p>This account is not enabled as an ISP GURU administrator.</p><button className="outline-btn" onClick={()=>signOut(auth)}>Sign out</button></div></div>;

  const statusClass=s=>s==="Active"?"green":s==="Pending"?"amber":s==="Expired"?"red":"blue";
  const Sidebar=()=> <aside className={"sidebar "+(mobileOpen?"open":"")}><div className="brand"><div className="brand-mark"><Wifi size={21}/></div><div><strong>ISP GURU</strong><small>BIT MTAANI</small></div><button className="close-nav" onClick={()=>setMobileOpen(false)}><X size={19}/></button></div><div className="workspace"><span className="workspace-dot"></span><div><b>Bit Mtaani</b><small>Live Firebase workspace</small></div></div><div className="nav-caption">WORKSPACE</div><nav>{nav.map(item=><button key={item.label} className={"nav-item "+(page===item.label?"selected":"")} onClick={()=>{setPage(item.label);setMobileOpen(false)}}><item.icon size={18}/><span>{item.label}</span>{item.label==="Customers"&&<em>{customers.length}</em>}</button>)}</nav><div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><ShieldCheck size={17}/></div><b>Secure workspace</b><p>Signed in as an authorised administrator.</p></div><div className="user-mini"><div className="avatar">BM</div><div><b>{profile.name||user.email}</b><small>Administrator · BIT MTAANI</small></div><button className="icon-btn" title="Sign out" onClick={()=>signOut(auth)}><LogOut size={17}/></button></div></div></aside>;
  return <div className="app-shell"><Sidebar/>{mobileOpen&&<div className="scrim" onClick={()=>setMobileOpen(false)}/>}<main className="main"><header className="topbar"><div className="top-left"><button className="menu-btn" onClick={()=>setMobileOpen(true)}><Menu/></button><div className="crumb">Workspace <span>/</span> <b>{page}</b></div></div><div className="top-actions"><span className="demo-pill live-pill"><span/> FIRESTORE CONNECTED</span><button className="profile-btn" onClick={()=>signOut(auth)}><div className="avatar">BM</div><span>Sign out</span><LogOut size={14}/></button></div></header><div className="content">
    {error&&<div className="notice"><AlertTriangle size={18}/><div><b>Firebase error</b><p>{error}</p></div><button onClick={()=>setError("")}>Dismiss</button></div>}
    {page==="Overview"&&<><div className="welcome-row"><div><div className="eyebrow">BIT MTAANI / LIVE WORKSPACE</div><h1>Network overview</h1><p>Your subscriber and billing records are stored in Cloud Firestore.</p></div><button className="primary-btn" onClick={()=>setModal("customer")}><Plus size={17}/> Add customer</button></div><section className="stats-grid"><Stat icon={Users} label="Total customers" value={customers.length} color="purple"/><Stat icon={Wifi} label="Active subscribers" value={active} color="green"/><Stat icon={CreditCard} label="Payments recorded" value={money(total)} color="blue"/><Stat icon={AlertTriangle} label="Packages" value={plans.length} color="orange"/></section><div className="notice"><AlertTriangle size={18}/><div><b>Network and payment integrations are not connected yet.</b><p>Firestore stores your records. M-Pesa, MikroTik, FreeRADIUS and automatic activation still need secure backend services.</p></div></div><section className="panel table-panel"><div className="panel-head"><div><h3>Recent customers</h3><p>Live records from Firestore</p></div><button className="text-btn" onClick={()=>setPage("Customers")}>View all</button></div><CustomerTable rows={customers.slice(0,8)} statusClass={statusClass} onToggle={toggleStatus} onDelete={removeCustomer}/></section></>}
    {page==="Customers"&&<><PageHeader title="Customers" sub="Manage subscriber records stored in Firestore." action={()=>setModal("customer")} actionText="Add customer"/><div className="panel table-panel"><div className="table-tools"><div className="searchbox"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search customers…"/></div></div><CustomerTable rows={filtered} statusClass={statusClass} onToggle={toggleStatus} onDelete={removeCustomer}/></div></>}
    {page==="Packages"&&<><PageHeader title="Internet packages" sub="Create Hotspot and PPPoE packages in Firestore." action={()=>setModal("plan")} actionText="Create package"/><div className="plan-grid">{plans.map(p=><div className="plan-card" key={p.id}><div className="plan-top"><span className="plan-icon"><Wifi size={18}/></span><span className={"type-tag "+String(p.type).toLowerCase()}>{p.type}</span></div><h3>{p.name}</h3><div className="plan-price">{money(p.price)}<small> / {p.duration}</small></div><button className="outline-btn full" onClick={async()=>{if(confirm("Delete this package?"))try{await deleteDoc(doc(db,"packages",p.id))}catch(e){setError(e.message)}}}>Delete package</button></div>)}</div></>}
    {page==="Payments"&&<><PageHeader title="Payments" sub="Record manually verified payments. M-Pesa automation is not connected." action={()=>setModal("payment")} actionText="Record payment"/><div className="stats-grid compact"><Stat icon={CreditCard} label="Recorded amount" value={money(total)} color="green"/><Stat icon={Activity} label="Transactions" value={payments.length} color="blue"/></div><div className="panel table-panel"><PaymentTable rows={payments}/></div></>}
    {page==="Routers"&&<><PageHeader title="Routers" sub="MikroTik RouterOS 7 connectivity."/><div className="empty-state panel"><div className="empty-icon"><Router size={28}/></div><h3>No routers connected</h3><p>Router management requires the secure server and WireGuard connection. Do not put router passwords in this website.</p></div></>}
    {page==="Network"&&<><PageHeader title="Network operations" sub="Hotspot, PPPoE, RADIUS and router connectivity."/><div className="network-cards"><InfoCard icon={Router} title="MikroTik RouterOS 7" text="Secure router gateway is not configured."/><InfoCard icon={ShieldCheck} title="WireGuard VPN" text="A secure site-to-cloud tunnel is required."/><InfoCard icon={Users} title="FreeRADIUS" text="Authentication and accounting server is not connected."/><InfoCard icon={Activity} title="Sessions" text="Live session tracking is not yet enabled."/></div></>}
    {page==="Settings"&&<><PageHeader title="System setup" sub="Current production integration status."/><div className="setup-list">{[["01","Firebase Authentication","Administrator sign-in","Connected"],["02","Cloud Firestore","Customer, package and payment records","Connected"],["03","Secure backend VPS","WireGuard and FreeRADIUS","Required"],["04","MikroTik RouterOS 7","Hotspot and PPPoE operations","Required"],["05","M-Pesa Daraja","Verified payment callbacks","Required"]].map(x=><div className="setup-row" key={x[0]}><div className="setup-number">{x[0]}</div><div><b>{x[1]}</b><p>{x[2]}</p></div><span className={x[3]==="Connected"?"setup-ready":"setup-required"}>{x[3]}</span></div>)}</div></>}
    </div><footer>© 2027 ISP GURU <span>Built for BIT MTAANI</span><span className="footer-demo">FIREBASE WORKSPACE</span></footer></main>
    {modal&&<div className="modal-backdrop" onClick={()=>setModal("")}><div className="modal" onClick={e=>e.stopPropagation()}><div className="modal-head"><div><h2>{modal==="customer"?"Add customer":modal==="plan"?"Create package":"Record payment"}</h2><p>Changes are saved directly to Cloud Firestore.</p></div><button className="icon-btn" onClick={()=>setModal("")}><X size={19}/></button></div>
    {modal==="customer"?<form onSubmit={addCustomer}><label>Customer name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>Phone number<input required value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/></label><label>Service type<select value={form.service} onChange={e=>setForm({...form,service:e.target.value,plan:""})}><option>Hotspot</option><option>PPPoE</option></select></label><label>Package<select required value={form.plan} onChange={e=>setForm({...form,plan:e.target.value})}><option value="">Select package</option>{plans.filter(p=>p.type===form.service).map(p=><option key={p.id}>{p.name}</option>)}</select></label><div className="modal-actions"><button type="button" className="outline-btn" onClick={()=>setModal("")}>Cancel</button><button disabled={busy} className="primary-btn">Save customer</button></div></form>:modal==="plan"?<form onSubmit={addPlan}><label>Package name<input required value={planForm.name} onChange={e=>setPlanForm({...planForm,name:e.target.value})}/></label><label>Price (KES)<input required type="number" min="1" value={planForm.price} onChange={e=>setPlanForm({...planForm,price:e.target.value})}/></label><label>Duration<select value={planForm.duration} onChange={e=>setPlanForm({...planForm,duration:e.target.value})}><option>1 day</option><option>7 days</option><option>30 days</option><option>90 days</option></select></label><label>Service type<select value={planForm.type} onChange={e=>setPlanForm({...planForm,type:e.target.value})}><option>Hotspot</option><option>PPPoE</option></select></label><div className="modal-actions"><button type="button" className="outline-btn" onClick={()=>setModal("")}>Cancel</button><button disabled={busy} className="primary-btn">Save package</button></div></form>:<form onSubmit={addPayment}><label>Customer<select required value={paymentForm.customerId} onChange={e=>setPaymentForm({...paymentForm,customerId:e.target.value})}><option value="">Select customer</option>{customers.map(c=><option value={c.id} key={c.id}>{c.name}</option>)}</select></label><label>Amount (KES)<input type="number" min="1" required value={paymentForm.amount} onChange={e=>setPaymentForm({...paymentForm,amount:e.target.value})}/></label><label>Method<select value={paymentForm.method} onChange={e=>setPaymentForm({...paymentForm,method:e.target.value})}><option>Cash</option><option>M-Pesa (verified externally)</option><option>Bank</option></select></label><label>Reference<input value={paymentForm.reference} onChange={e=>setPaymentForm({...paymentForm,reference:e.target.value})} placeholder="Receipt / transaction reference"/></label><div className="modal-actions"><button type="button" className="outline-btn" onClick={()=>setModal("")}>Cancel</button><button disabled={busy} className="primary-btn">Save payment</button></div></form>}</div></div>}
    {notice&&<div className="toast"><CheckCircle2 size={17}/>{notice}</div>}
  </div>;
}
function Stat({icon:Icon,label,value,color}){return <div className="stat-card"><div className={"stat-icon "+color}><Icon size={19}/></div><div className="stat-label">{label}</div><div className="stat-value">{value}</div></div>}
function PageHeader({title,sub,action,actionText}){return <div className="page-header"><div><div className="eyebrow">BIT MTAANI / ISP MANAGEMENT</div><h1>{title}</h1><p>{sub}</p></div>{action&&<button className="primary-btn" onClick={action}><Plus size={17}/>{actionText}</button>}</div>}
function CustomerTable({rows,statusClass,onToggle,onDelete}){return <div className="table-wrap"><table><thead><tr><th>CUSTOMER</th><th>PHONE</th><th>SERVICE</th><th>PACKAGE</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{rows.map(c=><tr key={c.id}><td><b>{c.name}</b></td><td>{c.phone}</td><td>{c.service}</td><td>{c.plan}</td><td><span className={"status "+statusClass(c.status)}>{c.status}</span></td><td><button className="row-action" onClick={()=>onToggle(c)}>{c.status==="Active"?"Suspend":"Activate"}</button> <button className="row-action" onClick={()=>onDelete(c)}>Delete</button></td></tr>)}</tbody></table>{!rows.length&&<div className="empty-table">No customer records yet.</div>}</div>}
function PaymentTable({rows}){return <div className="table-wrap"><table><thead><tr><th>CUSTOMER</th><th>METHOD</th><th>REFERENCE</th><th>AMOUNT</th><th>STATUS</th></tr></thead><tbody>{rows.map(p=><tr key={p.id}><td>{p.customer}</td><td>{p.method}</td><td>{p.reference||"—"}</td><td><b>{money(p.amount)}</b></td><td><span className={"status "+(p.status==="Completed"?"green":"amber")}>{p.status}</span></td></tr>)}</tbody></table>{!rows.length&&<div className="empty-table">No payment records yet.</div>}</div>}
function InfoCard({icon:Icon,title,text}){return <div className="panel info-card"><div className="stat-icon blue"><Icon size={19}/></div><h3>{title}</h3><p>{text}</p><span className="setup-required">Not connected</span></div>}
