import React, { useMemo, useState } from 'react';
import {
  Activity, Bell, ChevronDown, CircleDollarSign, CreditCard, Gauge, LayoutDashboard,
  Menu, Network, Plus, Router, Search, Settings, ShieldCheck, Users, Wifi,
  X, ArrowUpRight, ArrowDownRight, MoreHorizontal, CheckCircle2, Clock3,
  AlertTriangle, LogOut, Zap, CalendarDays, SlidersHorizontal
} from 'lucide-react';

const initialCustomers = [
  {id:1,name:'Mary Wanjiku',phone:'0712 345 678',service:'Hotspot',plan:'Home 10 Mbps',status:'Active',due:'Jan 12, 2027',balance:0},
  {id:2,name:'John Kamau',phone:'0722 456 789',service:'PPPoE',plan:'Business 20 Mbps',status:'Active',due:'Jan 08, 2027',balance:0},
  {id:3,name:'Peter Mwangi',phone:'0701 234 567',service:'Hotspot',plan:'Daily 5 Mbps',status:'Expired',due:'Dec 30, 2026',balance:200},
  {id:4,name:'Grace Njeri',phone:'0798 765 432',service:'PPPoE',plan:'Home 10 Mbps',status:'Pending',due:'Jan 02, 2027',balance:1500},
  {id:5,name:'David Otieno',phone:'0718 222 333',service:'Hotspot',plan:'Weekly 8 Mbps',status:'Active',due:'Jan 05, 2027',balance:0},
];
const initialPlans = [
  {id:1,name:'Daily 5 Mbps',price:50,duration:'1 day',type:'Hotspot'},
  {id:2,name:'Weekly 8 Mbps',price:300,duration:'7 days',type:'Hotspot'},
  {id:3,name:'Home 10 Mbps',price:1500,duration:'30 days',type:'PPPoE'},
  {id:4,name:'Business 20 Mbps',price:3000,duration:'30 days',type:'PPPoE'},
];
const initialPayments = [
  {id:'BM-1048',customer:'Mary Wanjiku',method:'M-Pesa',amount:1500,date:'Today, 10:42 AM',status:'Completed'},
  {id:'BM-1047',customer:'John Kamau',method:'M-Pesa',amount:3000,date:'Today, 09:18 AM',status:'Completed'},
  {id:'BM-1046',customer:'Peter Mwangi',method:'Cash',amount:200,date:'Yesterday, 04:31 PM',status:'Pending'},
  {id:'BM-1045',customer:'David Otieno',method:'M-Pesa',amount:300,date:'Yesterday, 01:06 PM',status:'Completed'},
];
const money = n => 'KES ' + Number(n).toLocaleString('en-KE');
const nav = [
  {label:'Overview',icon:LayoutDashboard},
  {label:'Customers',icon:Users},
  {label:'Packages',icon:Wifi},
  {label:'Payments',icon:CreditCard},
  {label:'Routers',icon:Router},
  {label:'Network',icon:Network},
  {label:'Reports',icon:Activity},
  {label:'Settings',icon:Settings},
];

function App(){
  const [page,setPage]=useState('Overview');
  const [mobileOpen,setMobileOpen]=useState(false);
  const [customers,setCustomers]=useState(()=>{try{return JSON.parse(localStorage.getItem('ig-customers'))||initialCustomers}catch{return initialCustomers}});
  const [payments,setPayments]=useState(()=>{try{return JSON.parse(localStorage.getItem('ig-payments'))||initialPayments}catch{return initialPayments}});
  const [plans,setPlans]=useState(initialPlans);
  const [query,setQuery]=useState('');
  const [modal,setModal]=useState('');
  const [notice,setNotice]=useState('');
  const [form,setForm]=useState({name:'',phone:'',service:'Hotspot',plan:'Daily 5 Mbps'});
  const [planForm,setPlanForm]=useState({name:'',price:'',duration:'30 days',type:'Hotspot'});
  const [showProfile,setShowProfile]=useState(false);
  const active=customers.filter(c=>c.status==='Active').length;
  const filtered=useMemo(()=>customers.filter(c=>(c.name+' '+c.phone+' '+c.plan).toLowerCase().includes(query.toLowerCase())),[customers,query]);
  const total=payments.filter(p=>p.status==='Completed').reduce((s,p)=>s+p.amount,0);
  const saveCustomers=next=>{setCustomers(next);localStorage.setItem('ig-customers',JSON.stringify(next))};
  const savePayments=next=>{setPayments(next);localStorage.setItem('ig-payments',JSON.stringify(next))};
  const flash=t=>{setNotice(t);setTimeout(()=>setNotice(''),3200)};
  const addCustomer=e=>{e.preventDefault();if(!form.name.trim()||!form.phone.trim())return;saveCustomers([{id:Date.now(),...form,status:'Pending',due:'Not set',balance:0},...customers]);setModal('');setForm({name:'',phone:'',service:'Hotspot',plan:'Daily 5 Mbps'});flash('Customer added. Configure payment and network access before activation.')};
  const addPlan=e=>{e.preventDefault();if(!planForm.name||!planForm.price)return;setPlans([...plans,{id:Date.now(),...planForm,price:Number(planForm.price)}]);setModal('');setPlanForm({name:'',price:'',duration:'30 days',type:'Hotspot'});flash('Package added to this demo workspace.')};
  const recordPayment=c=>{const p={id:'BM-'+(1050+payments.length),customer:c.name,method:'Manual',amount:c.balance||1500,date:'Just now',status:'Completed'};savePayments([p,...payments]);saveCustomers(customers.map(x=>x.id===c.id?{...x,status:'Active',balance:0}:x));flash('Demo payment recorded and customer marked active.')};
  const statusClass=s=>s==='Active'?'green':s==='Pending'?'amber':s==='Expired'?'red':'blue';
  const pageTitle=page==='Overview'?'Network overview':page;
  const Sidebar=()=> <aside className={'sidebar '+(mobileOpen?'open':'')}>
    <div className="brand"><div className="brand-mark"><Wifi size={21}/></div><div><strong>ISP GURU</strong><small>BIT MTAANI</small></div><button className="close-nav" onClick={()=>setMobileOpen(false)}><X size={19}/></button></div>
    <div className="workspace"><span className="workspace-dot"></span><div><b>Bit Mtaani</b><small>ISP workspace</small></div><ChevronDown size={15}/></div>
    <div className="nav-caption">WORKSPACE</div>
    <nav>{nav.map(item=><button key={item.label} className={'nav-item '+(page===item.label?'selected':'')} onClick={()=>{setPage(item.label);setMobileOpen(false)}}><item.icon size={18}/><span>{item.label}</span>{item.label==='Customers'&&<em>{customers.length}</em>}</button>)}</nav>
    <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><ShieldCheck size={17}/></div><b>Network health</b><p>Monitoring is not connected yet.</p><button onClick={()=>setPage('Network')}>View setup <ArrowUpRight size={14}/></button></div><div className="user-mini"><div className="avatar">BM</div><div><b>Administrator</b><small>Bit Mtaani</small></div><MoreHorizontal size={18}/></div></div>
  </aside>;
  return <div className="app-shell"><Sidebar/>{mobileOpen&&<div className="scrim" onClick={()=>setMobileOpen(false)}></div>}
    <main className="main">
      <header className="topbar"><div className="top-left"><button className="menu-btn" onClick={()=>setMobileOpen(true)}><Menu/></button><div className="crumb">Workspace <span>/</span> <b>{pageTitle}</b></div></div><div className="top-actions"><span className="demo-pill"><span></span> DEMO MODE</span><button className="icon-btn" onClick={()=>flash('You are all caught up.')}><Bell size={18}/><i></i></button><button className="profile-btn" onClick={()=>setShowProfile(!showProfile)}><div className="avatar">BM</div><span>Admin</span><ChevronDown size={14}/></button>{showProfile&&<div className="profile-menu"><b>Bit Mtaani Admin</b><small>Administrator access</small><button onClick={()=>{setPage('Settings');setShowProfile(false)}}><Settings size={15}/> Account settings</button><button onClick={()=>setShowProfile(false)}><LogOut size={15}/> Close menu</button></div>}</div></header>
      <div className="content">
        {page==='Overview'&&<><div className="welcome-row"><div><div className="eyebrow">THURSDAY, JANUARY 1, 2027</div><h1>Good afternoon, Admin <span>✦</span></h1><p>Here’s what’s happening across your network today.</p></div><button className="primary-btn" onClick={()=>setModal('customer')}><Plus size={17}/> Add customer</button></div>
          <div className="notice"><div className="notice-icon"><AlertTriangle size={17}/></div><div><b>Demo workspace — no live router or M-Pesa connection</b><p>Data entered here is saved in this browser only. Connect the backend before serving real customers.</p></div><button onClick={()=>setPage('Settings')}>Setup guide <ArrowUpRight size={15}/></button></div>
          <section className="stats-grid">
            <Stat icon={Users} label="Total customers" value={customers.length} trend="+8.2%" foot="vs. last month" color="purple"/>
            <Stat icon={Wifi} label="Active subscribers" value={active} trend="+5.4%" foot="vs. last month" color="green"/>
            <Stat icon={CircleDollarSign} label="Payments collected" value={money(total)} trend="+12.8%" foot="demo records" color="blue"/>
            <Stat icon={Clock3} label="Pending / expired" value={customers.filter(c=>c.status!=='Active').length} trend="Needs attention" foot="accounts to review" color="orange"/>
          </section>
          <div className="dashboard-grid"><section className="panel revenue-panel"><div className="panel-head"><div><h3>Revenue overview</h3><p>Recorded successful payments</p></div><button className="select-lite">This month <ChevronDown size={14}/></button></div><div className="revenue-total">{money(total)} <span className="positive"><ArrowUpRight size={14}/> Demo total</span></div><div className="chart"><div className="chart-y"><span>4k</span><span>3k</span><span>2k</span><span>1k</span><span>0</span></div><div className="chart-area"><div className="grid-lines"><i></i><i></i><i></i><i></i><i></i></div><svg viewBox="0 0 600 180" preserveAspectRatio="none"><defs><linearGradient id="area" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#6558e8" stopOpacity=".24"/><stop offset="100%" stopColor="#6558e8" stopOpacity="0"/></linearGradient></defs><path d="M0 140 C45 130 55 145 95 110 S160 118 195 92 S250 110 290 75 S350 100 390 62 S455 85 490 45 S555 60 600 20 L600 180 L0 180Z" fill="url(#area)"/><path d="M0 140 C45 130 55 145 95 110 S160 118 195 92 S250 110 290 75 S350 100 390 62 S455 85 490 45 S555 60 600 20" fill="none" stroke="#6658e8" strokeWidth="3" vectorEffect="non-scaling-stroke"/></svg><div className="chart-x"><span>Dec 1</span><span>Dec 7</span><span>Dec 14</span><span>Dec 21</span><span>Dec 28</span></div></div></div></section>
            <section className="panel health-panel"><div className="panel-head"><div><h3>Network status</h3><p>Live monitoring summary</p></div><span className="live-label"><i></i> DEMO</span></div><div className="health-score"><div className="health-ring"><Gauge size={25}/><b>—</b></div><div><b>Not connected</b><p>Router monitoring is not configured.</p></div></div><div className="health-list"><div><span><Router size={16}/> Routers online</span><b>0 / 0</b></div><div><span><Users size={16}/> Active sessions</span><b>—</b></div><div><span><Activity size={16}/> Network uptime</span><b>—</b></div></div><button className="outline-btn full" onClick={()=>setPage('Routers')}>Configure routers <ArrowUpRight size={15}/></button></section></div>
          <section className="panel table-panel"><div className="panel-head"><div><h3>Recent customers</h3><p>Latest subscriber activity</p></div><button className="text-btn" onClick={()=>setPage('Customers')}>View all customers <ArrowUpRight size={15}/></button></div><CustomerTable rows={customers.slice(0,4)} statusClass={statusClass} onPay={recordPayment}/></section>
        </>}
        {page==='Customers'&&<><PageHeader title="Customers" sub="Manage subscribers, service types and account status." action={()=>setModal('customer')} actionText="Add customer"/><div className="panel table-panel"><div className="table-tools"><div className="searchbox"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search customers..."/></div><button className="outline-btn"><SlidersHorizontal size={15}/> Filter</button></div><CustomerTable rows={filtered} statusClass={statusClass} onPay={recordPayment}/></div></>}
        {page==='Packages'&&<><PageHeader title="Internet packages" sub="Create and manage Hotspot and PPPoE plans." action={()=>setModal('plan')} actionText="Create package"/><div className="plan-grid">{plans.map(p=><div className="plan-card" key={p.id}><div className="plan-top"><span className="plan-icon"><Zap size={18}/></span><span className={'type-tag '+p.type.toLowerCase()}>{p.type}</span></div><h3>{p.name}</h3><div className="plan-price">{money(p.price)}<small> / {p.duration}</small></div><div className="plan-meta"><span>Service type</span><b>{p.type}</b></div><div className="plan-meta"><span>Billing period</span><b>{p.duration}</b></div><button className="outline-btn full" onClick={()=>flash('Package editing will be enabled with the backend.')}>Manage package <ArrowUpRight size={14}/></button></div>)}</div></>}
        {page==='Payments'&&<><PageHeader title="Payments" sub="Review collections and payment activity."/><div className="stats-grid compact"><Stat icon={CircleDollarSign} label="Collected" value={money(total)} color="green"/><Stat icon={Clock3} label="Transactions" value={payments.length} color="blue"/><Stat icon={AlertTriangle} label="Pending" value={payments.filter(p=>p.status==='Pending').length} color="orange"/></div><div className="panel table-panel"><PaymentTable rows={payments}/></div></>}
        {page==='Routers'&&<><PageHeader title="Routers" sub="Register MikroTik RouterOS 7 devices and monitor connectivity." action={()=>flash('Router registration will be available after secure backend setup.')} actionText="Add router"/><div className="empty-state panel"><div className="empty-icon"><Router size={28}/></div><h3>No routers connected</h3><p>Connect your MikroTik router through a secure WireGuard tunnel. Router credentials must be stored on the server, never in this browser.</p><button className="primary-btn" onClick={()=>setPage('Settings')}>View connection requirements <ArrowUpRight size={15}/></button></div></>}
        {page==='Network'&&<><PageHeader title="Network operations" sub="Monitor Hotspot, PPPoE, RADIUS and router connectivity."/><div className="network-cards"><InfoCard icon={Router} title="MikroTik RouterOS 7" text="Router API access is not configured."/><InfoCard icon={ShieldCheck} title="WireGuard VPN" text="A secure site-to-cloud tunnel is required."/><InfoCard icon={Users} title="FreeRADIUS" text="Authentication and accounting server is not connected."/><InfoCard icon={Activity} title="Sessions" text="Live session tracking becomes available after RADIUS setup."/></div></>}
        {page==='Reports'&&<><PageHeader title="Reports & analytics" sub="A snapshot of your subscriber and payment records."/><div className="stats-grid"><Stat icon={Users} label="Subscribers" value={customers.length} color="purple"/><Stat icon={Wifi} label="Active" value={active} color="green"/><Stat icon={CircleDollarSign} label="Collected" value={money(total)} color="blue"/><Stat icon={AlertTriangle} label="Needs review" value={customers.filter(c=>c.status!=='Active').length} color="orange"/></div><div className="panel report-note"><CalendarDays size={20}/><div><b>Reporting period: demo records</b><p>Financial reports, exports and reconciliation require verified backend payment records.</p></div></div></>}
        {page==='Settings'&&<><PageHeader title="System setup" sub="Prepare ISP Guru for secure production deployment."/><div className="setup-list">{[['01','Cloud application','Netlify frontend hosting','Ready to connect'],['02','Database','Managed PostgreSQL for customers, plans, payments and RADIUS','Required'],['03','Network gateway','Linux VPS for WireGuard, FreeRADIUS and background services','Required'],['04','MikroTik routers','RouterOS 7 with restricted API access over VPN','Required'],['05','M-Pesa Daraja','Payment initiation, signed callbacks and transaction verification','Required'],['06','Notifications','SMS provider and customer billing reminders','Optional']].map(x=><div className="setup-row" key={x[0]}><div className="setup-number">{x[0]}</div><div><b>{x[1]}</b><p>{x[2]}</p></div><span className={x[3]==='Ready to connect'?'setup-ready':'setup-required'}>{x[3]}</span></div>)}</div><div className="notice setup-warning"><AlertTriangle size={18}/><div><b>Important before going live</b><p>This starter interface is not yet connected to a billing database, M-Pesa, FreeRADIUS or MikroTik. Do not use demo records to grant real internet access.</p></div></div></>}
      </div><footer>© 2027 ISP GURU <span>Built for BIT MTAANI</span><span className="footer-demo">DEMO ENVIRONMENT</span></footer>
    </main>
    {modal&&<div className="modal-backdrop" onClick={()=>setModal('')}><div className="modal" onClick={e=>e.stopPropagation()}><div className="modal-head"><div><h2>{modal==='customer'?'Add customer':'Create package'}</h2><p>{modal==='customer'?'Add a subscriber to your workspace.':'Set up an internet package.'}</p></div><button className="icon-btn" onClick={()=>setModal('')}><X size={19}/></button></div><form onSubmit={modal==='customer'?addCustomer:addPlan}>{modal==='customer'?<><label>Customer name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Full name"/></label><label>Phone number<input required value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="07xx xxx xxx"/></label><label>Service type<select value={form.service} onChange={e=>setForm({...form,service:e.target.value})}><option>Hotspot</option><option>PPPoE</option></select></label><label>Package<select value={form.plan} onChange={e=>setForm({...form,plan:e.target.value})}>{plans.filter(p=>p.type===form.service).map(p=><option key={p.id}>{p.name}</option>)}</select></label></>:<><label>Package name<input required value={planForm.name} onChange={e=>setPlanForm({...planForm,name:e.target.value})} placeholder="e.g. Home 15 Mbps"/></label><label>Price (KES)<input required type="number" min="1" value={planForm.price} onChange={e=>setPlanForm({...planForm,price:e.target.value})} placeholder="1500"/></label><label>Duration<select value={planForm.duration} onChange={e=>setPlanForm({...planForm,duration:e.target.value})}><option>1 day</option><option>7 days</option><option>30 days</option><option>90 days</option></select></label><label>Service type<select value={planForm.type} onChange={e=>setPlanForm({...planForm,type:e.target.value})}><option>Hotspot</option><option>PPPoE</option></select></label></>}<div className="modal-actions"><button type="button" className="outline-btn" onClick={()=>setModal('')}>Cancel</button><button type="submit" className="primary-btn"><Plus size={16}/> {modal==='customer'?'Add customer':'Create package'}</button></div></form></div></div>}
    {notice&&<div className="toast"><CheckCircle2 size={17}/>{notice}</div>}
  </div>;
}
function Stat({icon:Icon,label,value,trend,foot,color}){return <div className="stat-card"><div className={'stat-icon '+color}><Icon size={19}/></div><div className="stat-label">{label}</div><div className="stat-value">{value}</div>{trend&&<div className="stat-foot"><span className={trend==='Needs attention'?'attention':'positive'}>{trend}</span> {foot}</div>}</div>}
function PageHeader({title,sub,action,actionText}){return <div className="page-header"><div><div className="eyebrow">BIT MTAANI / ISP MANAGEMENT</div><h1>{title}</h1><p>{sub}</p></div>{action&&<button className="primary-btn" onClick={action}><Plus size={17}/>{actionText}</button>}</div>}
function CustomerTable({rows,statusClass,onPay}){return <div className="table-wrap"><table><thead><tr><th>CUSTOMER</th><th>SERVICE</th><th>PACKAGE</th><th>STATUS</th><th>NEXT DUE</th><th></th></tr></thead><tbody>{rows.map(c=><tr key={c.id}><td><div className="customer-cell"><div className="avatar small">{c.name.split(' ').map(x=>x[0]).slice(0,2).join('')}</div><div><b>{c.name}</b><small>{c.phone}</small></div></div></td><td>{c.service}</td><td>{c.plan}</td><td><span className={'status '+statusClass(c.status)}><i></i>{c.status}</span></td><td>{c.due}</td><td>{c.status!=='Active'&&<button className="row-action" onClick={()=>onPay(c)}>Record payment</button>}</td></tr>)}</tbody></table>{!rows.length&&<div className="empty-table">No customers match your search.</div>}</div>}
function PaymentTable({rows}){return <div className="table-wrap"><table><thead><tr><th>REFERENCE</th><th>CUSTOMER</th><th>METHOD</th><th>DATE</th><th>AMOUNT</th><th>STATUS</th></tr></thead><tbody>{rows.map(p=><tr key={p.id}><td><b>{p.id}</b></td><td>{p.customer}</td><td>{p.method}</td><td>{p.date}</td><td><b>{money(p.amount)}</b></td><td><span className={'status '+(p.status==='Completed'?'green':'amber')}><i></i>{p.status}</span></td></tr>)}</tbody></table></div>}
function InfoCard({icon:Icon,title,text}){return <div className="panel info-card"><div className="stat-icon blue"><Icon size={19}/></div><h3>{title}</h3><p>{text}</p><span className="setup-required">Not configured</span></div>}
export default App;