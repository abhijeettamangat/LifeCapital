import React,{useEffect,useState,useMemo} from 'react';
import {SPECIES,INVESTMENT_TYPES,clamp,positive,num,lifeStats,careerStats,investmentAt,portfolioAt,debtAt,debtPayoff,forecastAt,goalStats,sum,money,compactMoney,decimal,yearsText,id,dateISO,demoData,emptyData} from './model.js';
import {Icon,Brand,Silhouette,Progress,LifeTimeline,GrowthChart} from './components/Visuals.jsx';
import {Panel,Stat,Button,Field,NumberField,SelectField,Notice,Empty,RecordEditor,RowActions} from './components/UI.jsx';

const STORE='lifecapital-v1', TABS=[
 {id:'overview',name:'Overview',icon:'overview'},
 {id:'life',name:'Life & career',icon:'life'},
 {id:'portfolio',name:'Investments',icon:'portfolio',human:true},
 {id:'forecast',name:'Financial future',icon:'chart',human:true},
 {id:'protection',name:'Insurance & debt',icon:'shield',human:true},
 {id:'goals',name:'Goals',icon:'target',human:true},
 {id:'settings',name:'Settings',icon:'settings'}
];
const N=(v)=>positive(v);
const pct=v=>decimal(v)+'%';
const fmtYears=v=>decimal(v)+' years';
const prettyDate=d=>d.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
const yearsLabel=v=>v===0?'Now':decimal(v, v%1?1:0)+' yrs';
const validData=d=> d&&typeof d==='object'&&d.profile&&d.finance&&['investments','policies','debts','goals'].every(k=>Array.isArray(d[k]))&&SPECIES.some(s=>s.id===d.profile.species);
function load(){
  try{const saved=JSON.parse(localStorage.getItem(STORE));if(validData(saved))return {data:saved,persist:true,demo:!!saved.sample};}catch{}
  return {data:demoData(),persist:false,demo:true};
}
function useLocationTab(){
  const [page,setPage]=useState(()=>location.hash.slice(1)||'overview');
  useEffect(()=>{const listener=()=>setPage(location.hash.slice(1)||'overview');window.addEventListener('hashchange',listener);return()=>window.removeEventListener('hashchange',listener);},[]);
  return [page,(v)=>{if(location.hash.slice(1)!==v)location.hash=v;setPage(v);window.scrollTo({top:0,behavior:'instant'});}];
}
function App(){
  const [initial]=useState(load),[data,setData]=useState(initial.data),[persist,setPersist]=useState(initial.persist),[demo,setDemo]=useState(initial.demo);
  const [storageError,setStorageError]=useState(''),[page,setPage]=useLocationTab(),[mobile,setMobile]=useState(false);
  const [now,setNow]=useState(()=>new Date());
  useEffect(()=>{const t=setInterval(()=>setNow(new Date()),1000);return()=>clearInterval(t);},[]);
  useEffect(()=>{try{if(persist)localStorage.setItem(STORE,JSON.stringify({...data,sample:demo}));else localStorage.removeItem(STORE);setStorageError('');}catch{setStorageError('Browser storage is unavailable. Your data will remain in this session only.');}},[persist,data,demo]);
  const species=SPECIES.find(s=>s.id===data.profile.species)||SPECIES[0], human=species.human;
  const life=lifeStats(data.profile.dob,data.profile.maxAge,now), age=life.age,career=careerStats(age,data.profile);
  const tab=TABS.find(t=>t.id===page&&(!t.human||human))||TABS[0];
  const change=(section,key,val)=>{setData(d=>({...d,[section]:{...d[section],[key]:val}}));};
  const replace=(k,val)=>{setData(d=>({...d,[k]:val}));};
  const go=v=>{setPage(v);setMobile(false);};
  const speciesChange=v=>{const spec=SPECIES.find(s=>s.id===v);if(!spec)return;setData(d=>({...d,profile:{...d.profile,species:v,maxAge:spec.max}}));};
  const reset=(d,isDemo)=>{setData(d);setDemo(isDemo);setPersist(false);go('overview');};
  const ctx={data,life,career,species,human,age,now,change,replace,go,speciesChange};
  return <div className="app">
    <aside className={'sidebar '+(mobile?'mobile-open':'')}><div className="sidebar-top"><Brand/><button className="mobile-close icon-btn" onClick={()=>setMobile(false)} aria-label="Close navigation"><Icon name="close"/></button></div>
      <nav id="main-navigation" aria-label="Main navigation">{TABS.filter(t=>human||!t.human).map(t=><button key={t.id} className={'nav-link '+(tab.id===t.id?'active':'')} onClick={()=>go(t.id)} aria-current={tab.id===t.id?'page':undefined}><Icon name={t.icon}/><span>{t.name}</span>{tab.id===t.id&&<i/>}</button>)}</nav>
      <div className="side-footer"><div className="side-status"><span className="status-dot"/><span>{persist?'Saved on this device':'Private session'}</span></div><button className="sidebar-settings" onClick={()=>go('settings')}>Data & privacy <Icon name="arrow" size={15}/></button><p>No bank connection. All calculations run in your browser.</p></div>
    </aside>
    {mobile&&<button aria-label="Close navigation" className="mobile-overlay" onClick={()=>setMobile(false)}/>}
    <main className="main">
      <header className="topbar"><div className="topbar-left"><button className="menu-toggle icon-btn" onClick={()=>setMobile(true)} aria-label="Open menu" aria-expanded={mobile} aria-controls="main-navigation"><Icon name="menu"/></button><span className="crumb">{tab.name}</span></div><div className="topbar-right"><span className="today"><Icon name="calendar" size={16}/>{prettyDate(now)}</span><button className="avatar" onClick={()=>go('life')} aria-label="Edit profile">{(data.profile.name||species.label).trim().slice(0,1).toUpperCase()||'L'}</button></div></header>
      <div className="content">
        {demo&&<div className="demo-bar"><span><Icon name="info" size={17}/> Sample data is loaded. Replace the example values or start from blank.</span><button onClick={()=>reset(emptyData(),false)}>Start from blank <Icon name="arrow" size={15}/></button></div>}
        {storageError&&<Notice tone="warning">{storageError}</Notice>}
        {tab.id==='overview'&&<Overview {...ctx}/>}
        {tab.id==='life'&&<LifePage {...ctx}/>}
        {tab.id==='portfolio'&&<Portfolio {...ctx}/>}
        {tab.id==='forecast'&&<Forecast {...ctx}/>}
        {tab.id==='protection'&&<Protection {...ctx}/>}
        {tab.id==='goals'&&<Goals {...ctx}/>}
        {tab.id==='settings'&&<Settings {...ctx} persist={persist} setPersist={setPersist} reset={reset}/>}
        <footer>LifeCapital · Estimates for personal planning, not predictions or financial advice.</footer>
      </div>
    </main>
  </div>;
}

function Heading({title,subtitle,children}){return <div className="page-heading"><div><h1>{title}</h1><p>{subtitle}</p></div>{children}</div>;}
function AgeCard({life,species,data,go}){
 const p=data.profile, max=clamp(p.maxAge,1,300);
 return <Panel title="Your life, in perspective" subtitle={species.label+' · '+max+'-year planning lifespan'} action={<button className="text-btn" onClick={()=>go('life')}>Edit profile <Icon name="arrow" size={15}/></button>} className="life-panel">
   {!life.valid?<Empty title="Set a birth date" action={<Button onClick={()=>go('life')}>Set birth date</Button>}>Choose a valid date to begin visualizing time.</Empty>:<div className="life-layout">
      <div className="figure-stage"><div className="figure-grid"/><div className="figure-scale"><span>{max} yrs</span><span>{Math.round(max*.75)}</span><span>{Math.round(max*.5)}</span><span>{Math.round(max*.25)}</span><span>0</span></div><Silhouette species={p.species} percent={life.percent} large/><div className="figure-caption"><span className="dot green"/> Remaining <span className="dot red"/> Lived</div></div>
      <div className="life-data"><div className="eyebrow">CURRENT AGE</div><div className="big-age">{decimal(life.age)}<small> years</small></div><div className="life-percent"><div><strong>{pct(life.percent)}</strong><span>of selected lifespan lived</span></div><Progress value={life.percent} color="red" label="Life lived"/></div><div className="life-pair"><div><span><i className="dot red"/> Time lived</span><strong>{Math.floor(life.days).toLocaleString('en-IN')}</strong><small>days</small></div><div><span><i className="dot green"/> Time remaining</span><strong>{decimal(life.remaining)}</strong><small>years*</small></div></div>{life.percent>=100&&<Notice tone="warning">The selected planning limit has been reached. This is not a prediction of lifespan.</Notice>}<p className="micro">*An illustrative planning horizon, not a prediction of death.</p></div>
   </div>}
 </Panel>;
}
function PrimeCard({age,life,career,profile}){
 const pre=age<25, inPrime=age>=25&&age<40;
 return <Panel className="prime-panel"><div className="prime-icon"><Icon name="bolt" size={24}/></div><h2>Prime earning years</h2><p className="prime-range">Age 25–40</p><div className="prime-value">{life.valid?decimal(career.primeLeft):'—'}<small> years</small></div><p>remaining in your chosen prime phase</p><Progress value={career.primeProgress} color="gold" label="Prime age elapsed"/><div className="split-label"><span>25</span><span>40</span></div><div className="prime-message">{!life.valid?'Set a birth date to see your timeline.':profile.occupation==='Retired'?'You have marked yourself as retired.':pre?'Build your skills and good financial habits now.':inPrime?'Invest in your skills, career, relationships and financial habits. Make these years count.':'Your experience is valuable. There is no age limit on growth.'}</div><p className="micro">A motivational planning stage, not a limit on success.</p></Panel>;
}
function projectionPoints(data,age,years,adjustment=0){
 return Array.from({length:years>0?25:1},(_,i)=>{const y=years*i/24;return {...forecastAt(data,age,y,adjustment),label:i===0?'Now':'Age '+Math.round(age+y)};});
}
function Overview(ctx){
 const {data,life,career,human,age,go}=ctx;
 const nowP=portfolioAt(data.investments,0), retirementP=forecastAt(data,age,career.untilRetirement), net=forecastAt(data,age,0);
 const horizon=career.untilRetirement, points=projectionPoints(data,age,horizon);
 return <>
   <Heading title={data.profile.name?'Welcome, '+data.profile.name:'Make time count.'} subtitle="See where you are today — and plan what comes next."><Button variant="secondary" icon="edit" onClick={()=>go('life')}>Edit life plan</Button></Heading>
   <div className="stat-grid">
      <Stat label="Current age" value={life.valid?yearsText(age):'—'} detail={life.valid?'Born '+data.profile.dob:'Set your date of birth'} icon="clock"/>
      <Stat label="Assumed time remaining" value={life.valid?yearsText(life.remaining):'—'} detail={'Selected limit: '+data.profile.maxAge+' years'} icon="life"/>
      {human&&<><Stat label="Working years left" value={life.valid?yearsText(career.workingYears):'—'} detail={'Retirement target: '+career.retirement} icon="portfolio" tone="gold"/><Stat label="Current net worth" value={compactMoney(net.netWorth)} detail={'Investments '+compactMoney(nowP.value)} icon="wallet"/></>}
   </div>
   <div className={'overview-hero '+(!human?'single':'')}><AgeCard {...ctx}/>{human&&<PrimeCard age={age} life={life} career={career} profile={data.profile}/>}</div>
   <Panel title="Life timeline" subtitle={human?'Key life stages and your retirement target':'Selected lifespan'}><LifeTimeline age={age} max={clamp(data.profile.maxAge,1,300)} retirement={career.retirement} human={human}/></Panel>
   {human&&<div className="overview-bottom"><Panel title="Financial trajectory" subtitle="Investment growth based on your current portfolio" action={<button className="text-btn" onClick={()=>go('forecast')}>Explore <Icon name="arrow" size={15}/></button>}><div className="trajectory-value"><span>Projected portfolio at retirement</span><strong>{life.valid?compactMoney(retirementP.value):'—'}</strong></div>{life.valid?<GrowthChart points={points}/>:<Notice>Enter your birth date to project retirement.</Notice>}</Panel>
     <Panel title="Your money today"><div className="money-overview"><span>Investment balances</span><b>{compactMoney(nowP.value)}</b><span>Cash / other non-invested assets</span><b>{compactMoney(data.finance.cash)}</b><span>Outstanding debt</span><b className="negative">{compactMoney(net.debt)}</b><div className="line"/><span>Net worth</span><strong>{compactMoney(net.netWorth)}</strong></div><Button variant="secondary" icon="arrow" onClick={()=>go('portfolio')}>Manage portfolio</Button></Panel></div>}
 </>;
}
function LifePage(ctx){
 const {data,species,human,life,career,age,now,change,speciesChange}=ctx;
 const p=data.profile,[search,setSearch]=useState('');
 const speciesList=SPECIES.filter(s=>s.label.toLowerCase().includes(search.toLowerCase()));
 return <>
  <Heading title="Life & career" subtitle="Select a living being and personalize your planning horizon."/>
  <div className="life-page-grid">
    <Panel title="Life profile"><div className="form-grid">
      <Field label="Name (optional)" type="text" value={p.name} maxLength={40} placeholder="Your name" onChange={e=>change('profile','name',e.target.value)}/>
      <Field label="Date of birth" type="date" max={dateISO(now)} min="1700-01-01" value={p.dob} onChange={e=>change('profile','dob',e.target.value)}/>
      <div className="span-two"><label className="field"><span>Filter living beings</span><div className="input-icon"><Icon name="search" size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search male, female, dog, cat…"/></div></label>
      <div className="species-grid" role="group" aria-label="Select living being">{speciesList.map(s=><button key={s.id} className={'species-option '+(p.species===s.id?'selected':'')} aria-pressed={p.species===s.id} onClick={()=>speciesChange(s.id)}><Silhouette species={s.id} percent={0}/><span>{s.label}</span></button>)}{speciesList.length===0&&<p className="micro">No matching silhouettes. Try a different search.</p>}</div></div>
      <NumberField label="Assumed maximum lifespan" value={p.maxAge} onChange={v=>change('profile','maxAge',v)} min={1} max={300} step="1" unit="years" help="Editable example, not a medical or biological prediction."/>
      {human&&<SelectField label="Occupation" value={p.occupation} onChange={v=>change('profile','occupation',v)} options={['Employee','Business owner','Self-employed','Student','Retired','Other']}/>}
    </div>{!life.valid&&<Notice tone="warning">Enter a valid past or present date of birth.</Notice>}</Panel>
    <AgeCard {...ctx}/>
  </div>
  {life.valid&&<Panel title="Live time counter" subtitle="Precise to seconds since the start of your selected birth date (local time)."><div className="stat-grid four">
    <Stat label="Days lived" value={Math.floor(life.seconds/86400).toLocaleString('en-IN')} icon="calendar"/>
    <Stat label="Hours lived" value={Math.floor(life.seconds/3600).toLocaleString('en-IN')} icon="clock"/>
    <Stat label="Minutes lived" value={Math.floor(life.seconds/60).toLocaleString('en-IN')} icon="clock"/>
    <Stat label="Seconds lived" value={life.seconds.toLocaleString('en-IN')} icon="bolt"/>
  </div></Panel>}
  {human&&<div className="overview-hero"><Panel title="Career planning" subtitle="Age 60 is the default; change it to suit your own goals.">
    <div className="form-grid"><NumberField label="Working start age" value={p.workStart} min={0} max={99} step="1" unit="yrs" onChange={v=>change('profile','workStart',v)}/><NumberField label="Retirement target" value={p.retirementAge} min={Math.max(1,N(p.workStart))} max={100} step="1" unit="yrs" onChange={v=>change('profile','retirementAge',v)}/></div>
    <div className="career-result"><span>Working years remaining</span><strong>{life.valid?decimal(career.workingYears):'—'} <small>years</small></strong><Progress value={p.occupation==='Retired'?100:career.progress} label="Working phase elapsed"/><div className="split-label"><span>Age {career.start}</span><span>Age {career.retirement}</span></div></div>
    {p.occupation==='Business owner'&&<Notice>Business income can continue beyond the target age. Customize your retirement date for your plan.</Notice>}
    {N(p.retirementAge)>N(p.maxAge)&&<Notice tone="warning">Your retirement target is beyond your selected lifespan horizon. Review your assumptions.</Notice>}
  </Panel><PrimeCard age={age} life={life} career={career} profile={p}/></div>}
  <Panel title="Life stages"><LifeTimeline age={age} max={clamp(p.maxAge,1,300)} retirement={career.retirement} human={human}/></Panel>
 </>;
}

const nf=(key,label,min=0,max=1e11,unit,help)=>({key,label,type:'number',min,max,unit,help});
const investmentFields=[{key:'name',label:'Investment name',type:'text'},{key:'type',label:'Investment type',type:'select',options:INVESTMENT_TYPES},nf('balance','Current value',0,1e11,'₹','Opening value from today'),nf('monthly','Monthly contribution',0,1e9,'₹'),nf('rate','Annual return assumption',-99,100,'%','Negative returns are supported'),nf('years','Years of future contributions',0,100,'yrs','Balance stays invested after contributions stop')];
const invInitial={name:'',type:INVESTMENT_TYPES[0],balance:0,monthly:1000,rate:8,years:10};
function useEditor(data,replace,key,initial){
 const [editing,setEditing]=useState(null);
 const open=item=>setEditing(item||{...initial,id:id()});
 const close=()=>setEditing(null);
 const save=item=>{const exists=data[key].some(r=>r.id===item.id);replace(key,exists?data[key].map(r=>r.id===item.id?item:r):[...data[key],item]);close();};
 const remove=item=>{if(window.confirm('Remove “'+item.name+'” from your plan?'))replace(key,data[key].filter(r=>r.id!==item.id));};
 return {editing,open,close,save,remove};
}
function Portfolio({data,replace,career,life,age}){
 const ed=useEditor(data,replace,'investments',invInitial),[years,setYears]=useState(Math.max(1,Math.min(60,Math.round(career.untilRetirement)||10))),[adjust,setAdjust]=useState(0);
 const horizon=clamp(years,1,60),total=portfolioAt(data.investments,horizon,adjust);
 const points=useMemo(()=>Array.from({length:25},(_,i)=>{let y=horizon*i/24;return {...portfolioAt(data.investments,y,adjust),label:i===0?'Now':Math.round(y)+' yrs'};}),[data.investments,horizon,adjust]);
 return <>
  <Heading title="Investments" subtitle="Manage your portfolio and see how your assumptions change future wealth."><Button icon="plus" onClick={()=>ed.open()}>Add investment</Button></Heading>
  <div className="stat-grid"><Stat label="Current investment value" value={compactMoney(sum(data.investments,'balance'))} icon="wallet"/><Stat label="Monthly contributions" value={money(sum(data.investments,'monthly'))} icon="calendar"/><Stat label={'Projected value · '+horizon+' yrs'} value={compactMoney(total.value)} icon="chart"/><Stat label="Projected growth / loss" value={compactMoney(total.gain)} icon="bolt" tone={total.gain<0?'red':'gold'}/></div>
  <Panel title="Your investment portfolio" subtitle="Track SIPs, mutual funds, fixed deposits and other assets." action={<Button variant="secondary" icon="plus" onClick={()=>ed.open()}>Add</Button>}>
   {data.investments.length===0?<Empty title="No investments yet" action={<Button icon="plus" onClick={()=>ed.open()}>Add your first investment</Button>}>Start with a SIP, a deposit, or an existing balance.</Empty>:<div className="table-wrap"><table><thead><tr><th>Investment</th><th>Opening value</th><th>Monthly</th><th>Return / yr</th><th>Contribution years</th><th>Projected value</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{data.investments.map(item=><tr key={item.id}><td><strong>{item.name}</strong><small>{item.type}</small></td><td>{money(item.balance)}</td><td>{money(item.monthly)}</td><td>{pct(num(item.rate))}</td><td>{item.years}</td><td className="positive">{compactMoney(investmentAt(item,horizon,adjust).value)}</td><td><RowActions item={item} onEdit={ed.open} onDelete={ed.remove}/></td></tr>)}</tbody></table></div>}
  </Panel>
  <div className="analytics-grid"><Panel title="Compound growth simulator" subtitle="Change the horizon and return assumption to compare scenarios.">
    <div className="slider-box"><div className="slider-heading"><label htmlFor="invest-years">Projection horizon</label><strong>{horizon} years</strong></div><input id="invest-years" type="range" min="1" max="60" value={horizon} onChange={e=>setYears(Number(e.target.value))}/><div className="split-label"><span>1 year</span><span>60 years</span></div></div>
    <div className="slider-box"><div className="slider-heading"><label htmlFor="adjust-rate">Return adjustment (all assets)</label><strong>{adjust>0?'+':''}{adjust} pp</strong></div><input id="adjust-rate" type="range" min="-10" max="10" step=".5" value={adjust} onChange={e=>setAdjust(Number(e.target.value))}/><div className="split-label"><span>−10 pp</span><span>Base rates</span><span>+10 pp</span></div></div>
    <div className="result-block"><span>Projected portfolio value</span><strong>{compactMoney(total.value)}</strong><div className="allocation"><i style={{width:clamp(total.value?total.principal/total.value*100:0,0,100)+'%'}}/></div><div className="split-label"><span>Opening + contributions</span><span>{compactMoney(total.principal)}</span></div><div className="split-label"><span>Growth / loss</span><strong className={total.gain<0?'negative':'positive'}>{compactMoney(total.gain)}</strong></div></div>
    <Button variant="secondary" onClick={()=>setAdjust(0)}>Reset to base returns</Button>
  </Panel><Panel title="Portfolio growth"><GrowthChart points={points}/><div className="scenario-row">{[-3,0,3].map(a=><div key={a}><small>{a===0?'Base':a<0?'Lower return −3pp':'Higher return +3pp'}</small><strong>{compactMoney(portfolioAt(data.investments,horizon,a).value)}</strong></div>)}</div></Panel></div>
  <Notice>Returns are hypothetical effective annual rates, compounded monthly. Contributions are made at month-end and stop after their selected term. Funds stay invested thereafter; fixed deposits are assumed to renew at the same rate. Taxes, fees and market volatility are excluded. SIP is a contribution method, not an asset class.</Notice>
  {ed.editing&&<RecordEditor title={data.investments.some(x=>x.id===ed.editing.id)?'Edit investment':'Add investment'} fields={investmentFields} record={ed.editing} initial={invInitial} onSave={ed.save} onClose={ed.close}/>}
 </>;
}

function Forecast({data,age,career,life,change}){
 const f=data.finance, [scenario,setScenario]=useState(0),[custom,setCustom]=useState(false),[customAge,setCustomAge]=useState(Math.min(100,Math.max(1,Math.ceil(age+10))));
 const horizon=custom?Math.max(0,clamp(customAge,0,150)-age):career.untilRetirement;
 const result=forecastAt(data,age,horizon,scenario),ret=forecastAt(data,age,career.untilRetirement,scenario);
 const monthly=N(f.annualIncome)/12, contrib=sum(data.investments,'monthly'), premiums=sum(data.policies,'premium')/12, repayments=sum(data.debts.filter(d=>N(d.balance)>0),'emi'), available=monthly-N(f.expenses)-contrib-premiums-repayments;
 const monthlyPassive=ret.value*clamp(f.passiveRate,0,100)/100/12, retirementExpenses=N(f.expenses)*ret.inflation;
 const points=Array.from({length:horizon>0?25:1},(_,i)=>{let y=horizon*i/24;return {...forecastAt(data,age,y,scenario),label:i===0?'Now':'Age '+Math.round(age+y)};});
 const endAge=age+horizon;
 const milestoneYears=[0,...[25,30,35,40,45,50,55,60,65,70,80,90,100].filter(a=>a>age&&a<endAge-0.01).map(a=>a-age),...(horizon>0?[horizon]:[])];
 const field=(key,label,unit,min=0,max=1e11,help)=> <NumberField label={label} unit={unit} value={f[key]} min={min} max={max} help={help} onChange={v=>change('finance',key,v)}/>;
 return <>
  <Heading title="Financial future" subtitle="Model your income, wealth and retirement under different assumptions."/>
  {!life.valid&&<Notice tone="warning">Set a birth date before relying on age-based projections. Current age is temporarily treated as 0.</Notice>}
  <div className="stat-grid"><Stat label="Net worth today" value={compactMoney(forecastAt(data,age,0).netWorth)} icon="wallet"/><Stat label="Projection net worth" value={compactMoney(result.netWorth)} detail={'At age '+decimal(endAge)} icon="chart"/><Stat label="In today’s purchasing power" value={compactMoney(result.realWorth)} detail={pct(clamp(f.inflation,0,30))+' assumed inflation'} icon="chart" tone="gold"/><Stat label="Monthly cash available" value={money(available)} detail="After listed outgoings, before tax" icon="wallet" tone={available<0?'red':'green'}/></div>
  <div className="analytics-grid">
    <Panel title="Income & assumptions"><div className="form-grid">
      {field('annualIncome','Annual income / salary','₹',0,1e11,'Gross income or business profit before tax')}
      {field('salaryGrowth','Annual salary growth','%',-50,50)}
      {field('expenses','Monthly living expenses','₹',0,1e9)}
      {field('cash','Cash / other non-invested assets','₹')}
      {field('inflation','Assumed inflation','%',0,30)}
      {field('passiveRate','Retirement return assumption','%',0,100)}
    </div><div className="cashflow"><div><span>Monthly income</span><b>{money(monthly)}</b></div><div><span>Expenses</span><b>{money(N(f.expenses))}</b></div><div><span>Investments</span><b>{money(contrib)}</b></div><div><span>Insurance & loan payments</span><b>{money(premiums+repayments)}</b></div><div className="cashflow-total"><span>Unallocated cash flow</span><b className={available<0?'negative':'positive'}>{money(available)}</b></div></div>{available<0&&<Notice tone="warning">Your listed expenses and commitments exceed your income. Review the budget assumptions.</Notice>}<p className="micro">Unallocated income is not automatically saved or included in future net worth. Taxes are not modeled.</p></Panel>
    <Panel title="Wealth projection" subtitle="Portfolio plus cash minus outstanding loans.">
      <div className="segmented"><button className={!custom?'active':''} onClick={()=>setCustom(false)}>At retirement ({career.retirement})</button><button className={custom?'active':''} onClick={()=>setCustom(true)}>Custom age</button></div>
      {custom&&<NumberField label="Target age" value={customAge} min={Math.min(150,Math.ceil(age))} max={150} step="1" unit="yrs" onChange={setCustomAge}/>}
      <div className="slider-box"><div className="slider-heading"><label htmlFor="forecast-return">Investment return adjustment</label><b>{scenario>0?'+':''}{scenario} pp</b></div><input id="forecast-return" type="range" min="-10" max="10" step=".5" value={scenario} onChange={e=>setScenario(Number(e.target.value))}/><div className="split-label"><span>Lower</span><span>Base</span><span>Higher</span></div></div>
      <GrowthChart points={points} series={[{key:'netWorth',label:'Nominal net worth',color:'#3a9165'},{key:'realWorth',label:'Today’s purchasing power',color:'#b39a66'}]}/>
    </Panel>
  </div>
  <Panel title="Age-wise financial outlook" subtitle="Annual earnings end at your selected retirement age. Investments follow their own contribution terms.">
   <div className="table-wrap"><table><thead><tr><th>Age</th><th>Annual income</th><th>Portfolio value</th><th>Debt balance</th><th>Net worth</th><th>Real net worth</th></tr></thead><tbody>{milestoneYears.map((y,i)=>{const r=forecastAt(data,age,y,scenario);return <tr key={i}><td><b>{i===0?'Now · ':''}{decimal(r.age,1)}</b></td><td>{compactMoney(r.salary)}</td><td>{compactMoney(r.value)}</td><td>{compactMoney(r.debt)}</td><td className={r.netWorth<0?'negative':'positive'}>{compactMoney(r.netWorth)}</td><td>{compactMoney(r.realWorth)}</td></tr>;})}</tbody></table></div>
  </Panel>
  <div className="analytics-grid"><Panel title="Retirement income scenario" subtitle={'At your chosen retirement age · '+career.retirement}><div className="retirement-result"><span>Projected investable portfolio</span><strong>{compactMoney(ret.value)}</strong><div className="line"/><span>Illustrative monthly return</span><strong className="positive">{money(monthlyPassive)}</strong><span>Monthly expenses at retirement (inflation-adjusted)</span><b>{money(retirementExpenses)}</b></div></Panel>
    <Panel title="Retirement coverage"><div className="retirement-result"><span>Estimated monthly surplus / shortfall</span><strong className={monthlyPassive>=retirementExpenses?'positive':'negative'}>{money(monthlyPassive-retirementExpenses)}</strong>{retirementExpenses>0&&<><Progress value={monthlyPassive/retirementExpenses*100} label="Retirement expense coverage"/><p>{decimal(monthlyPassive/retirementExpenses*100,0)}% of projected expenses covered by this hypothetical return.</p></>}<Notice>Returns are not guaranteed or necessarily safe to withdraw. This is a simple interest-income scenario, not a sustainable withdrawal or retirement recommendation.</Notice></div></Panel>
  </div>
  <Notice>Projection uses the entered investment balances, monthly terms and estimated loan repayment only. Cash stays constant; inflation applies to spending power and retirement expenses. Salary growth does not automatically increase contributions. No tax, fees, withdrawals, pension or guaranteed returns are assumed.</Notice>
 </>;
}

const policyFields=[{key:'name',label:'Policy name',type:'text'},{key:'type',label:'Insurance type',type:'select',options:['Health insurance','Term life insurance','Life insurance','Other insurance']},nf('premium','Annual premium',0,1e9,'₹'),nf('coverage','Coverage / sum insured',0,1e11,'₹'),{key:'renewal',label:'Renewal date',type:'date',required:false}];
const policyInitial={name:'',type:'Health insurance',premium:0,coverage:0,renewal:''};
const debtFields=[{key:'name',label:'Loan / liability name',type:'text'},nf('balance','Outstanding balance',0,1e11,'₹'),nf('rate','Annual loan rate',0,100,'%'),nf('emi','Monthly repayment / EMI',0,1e10,'₹')];
const debtInitial={name:'',balance:0,rate:9,emi:0};
function Protection({data,replace,career,now}){
 const pol=useEditor(data,replace,'policies',policyInitial), debt=useEditor(data,replace,'debts',debtInitial);
 return <>
  <Heading title="Insurance & debt" subtitle="Separate financial protection from investments and manage liabilities."/>
  <div className="stat-grid"><Stat label="Health coverage (sum of policies)" value={compactMoney(sum(data.policies.filter(p=>p.type==='Health insurance'),'coverage'))} icon="shield"/><Stat label="Annual insurance premiums" value={money(sum(data.policies,'premium'))} icon="calendar"/><Stat label="Outstanding debt" value={compactMoney(sum(data.debts,'balance'))} icon="wallet" tone="red"/><Stat label="Monthly loan payments" value={money(sum(data.debts.filter(d=>N(d.balance)>0),'emi'))} icon="clock"/></div>
  <Panel title="Insurance policies" subtitle="Health and term insurance protect against financial shocks." action={<Button icon="plus" onClick={()=>pol.open()}>Add policy</Button>}>
    {data.policies.length===0?<Empty title="No policies added" action={<Button variant="secondary" onClick={()=>pol.open()}>Add policy</Button>}>Track your coverage and renewal dates.</Empty>:<div className="table-wrap"><table><thead><tr><th>Policy</th><th>Annual premium</th><th>Coverage</th><th>Renewal date</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{data.policies.map(p=><tr key={p.id}><td><b>{p.name}</b><small>{p.type}</small></td><td>{money(p.premium)}</td><td>{money(p.coverage)}</td><td>{p.renewal||'Not set'}{p.renewal&&p.renewal<dateISO(now)&&<small className="negative">Date passed</small>}</td><td><RowActions item={p} onEdit={pol.open} onDelete={pol.remove}/></td></tr>)}</tbody></table></div>}
    <Notice>Insurance coverage is not an investment balance or guaranteed payout. Coverage is subject to policy terms, limits and eligibility; the sum of policies may overstate available coverage. Premiums are included in cash flow, not portfolio value.</Notice>
  </Panel>
  <Panel title="Loans & liabilities" subtitle="Calculate estimated payoff timelines and remaining balances." action={<Button icon="plus" onClick={()=>debt.open()}>Add loan</Button>}>
   {data.debts.length===0?<Empty title="No liabilities added" action={<Button variant="secondary" onClick={()=>debt.open()}>Add loan</Button>}>Record outstanding loans to include them in net worth.</Empty>:<div className="table-wrap"><table><thead><tr><th>Loan</th><th>Outstanding</th><th>Interest / yr</th><th>Monthly EMI</th><th>Estimated payoff</th><th>Balance at retirement</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{data.debts.map(d=>{const payoff=debtPayoff(d);return <tr key={d.id}><td><b>{d.name}</b></td><td>{money(d.balance)}</td><td>{pct(num(d.rate))}</td><td>{money(d.emi)}</td><td>{Number.isFinite(payoff)?payoff===0?'Paid off':yearsText(payoff):<span className="negative">EMI too low / over 100 yrs</span>}</td><td>{compactMoney(debtAt(d,career.untilRetirement).balance)}</td><td><RowActions item={d} onEdit={debt.open} onDelete={debt.remove}/></td></tr>;})}</tbody></table></div>}
   <p className="micro">Loan calculation uses monthly interest (annual nominal rate ÷ 12), fixed repayment and no additional fees, penalties or prepayments.</p>
  </Panel>
  {pol.editing&&<RecordEditor title="Insurance policy" fields={policyFields} record={pol.editing} initial={policyInitial} onSave={pol.save} onClose={pol.close}/>}
  {debt.editing&&<RecordEditor title="Loan details" fields={debtFields} record={debt.editing} initial={debtInitial} onSave={debt.save} onClose={debt.close}/>}
 </>;
}
const goalFields=[{key:'name',label:'Goal name',type:'text'},nf('target','Target amount in today’s money',0,1e11,'₹'),nf('saved','Already earmarked',0,1e11,'₹'),nf('years','Years until goal',0,100,'yrs')];
const goalInitial={name:'',target:100000,saved:0,years:5};
function Goals({data,replace,age}){
 const editor=useEditor(data,replace,'goals',goalInitial),stats=data.goals.map(g=>({...g,...goalStats(g,data.finance.inflation)}));
 return <>
  <Heading title="Financial goals" subtitle="Make plans for a home, a business, education or your next milestone."><Button icon="plus" onClick={()=>editor.open()}>Add goal</Button></Heading>
  <div className="stat-grid"><Stat label="Total future targets" value={compactMoney(sum(stats,'target'))} icon="target"/><Stat label="Already earmarked" value={compactMoney(sum(stats,'saved'))} icon="wallet"/><Stat label="Remaining target" value={compactMoney(sum(stats,'remaining'))} icon="chart"/><Stat label="Needed monthly saving" value={money(sum(stats,'perMonth'))} icon="calendar"/></div>
  {stats.length?<div className="goal-grid">{stats.map(g=><Panel key={g.id} title={g.name} subtitle={g.years+' years · around age '+decimal(age+N(g.years),1)} action={<RowActions item={g} onEdit={x=>editor.open(data.goals.find(d=>d.id===x.id))} onDelete={editor.remove}/>}><div className="goal-target"><span>Inflation-adjusted target</span><strong>{compactMoney(g.target)}</strong></div><Progress value={g.progress} label={g.name+' progress'}/><div className="split-label"><span>Earmarked {compactMoney(g.saved)}</span><b>{decimal(g.progress,0)}%</b></div><div className="goal-foot"><div><small>Remaining</small><strong>{compactMoney(g.remaining)}</strong></div><div><small>Monthly saving needed</small><strong>{g.years===0&&g.remaining>0?'Due now':money(g.perMonth)}</strong></div></div></Panel>)}</div>:<Panel><Empty title="No goals yet" action={<Button icon="plus" onClick={()=>editor.open()}>Create a goal</Button>}>Create a goal and estimate how much you need to set aside each month.</Empty></Panel>}
  <Notice>Goals use your inflation assumption ({pct(data.finance.inflation)}) and no growth on earmarked savings. Goals are planning labels, not separate assets: earmarked money should not be added twice to your portfolio. Goal savings are not deducted automatically from cash flow.</Notice>
  {editor.editing&&<RecordEditor title="Financial goal" fields={goalFields} record={editor.editing} initial={goalInitial} onSave={editor.save} onClose={editor.close}/>}
 </>;
}
function Settings({data,persist,setPersist,reset}){
 function exportData(){const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='lifecapital-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 return <>
  <Heading title="Settings" subtitle="Control how your planning data is stored."/>
  <Panel title="Local storage & privacy"><div className="setting-row"><div><h3>Remember data on this browser</h3><p>Off by default. If enabled, your inputs stay in localStorage on this device until cleared. Other people with access to this browser may be able to see them.</p></div><label className="toggle"><input type="checkbox" checked={persist} onChange={e=>setPersist(e.target.checked)} aria-label="Remember data on this browser"/><span/></label></div><Notice>There is no backend, account, bank connection or external financial API. Avoid entering account numbers, passwords, identity documents or highly sensitive information. Closing or reloading a private session discards edits unless local storage is enabled.</Notice><div className="setting-row"><div><h3>Export planning data</h3><p>Download a local JSON copy of your inputs. Keep it private.</p></div><Button variant="secondary" icon="download" onClick={exportData}>Export JSON</Button></div></Panel>
  <Panel title="Reset your workspace"><div className="setting-row"><div><h3>Load example portfolio</h3><p>Replace current inputs with fictional sample data.</p></div><Button variant="secondary" onClick={()=>{if(confirm('Replace your current inputs with example data?'))reset(demoData(),true);}}>Load demo</Button></div><div className="setting-row"><div><h3>Clear data</h3><p>Remove all saved information and begin with a blank profile.</p></div><Button variant="danger-btn" onClick={()=>{if(confirm('Clear all your LifeCapital data? This cannot be undone.'))reset(emptyData(),false);}}>Clear all</Button></div></Panel>
  <Panel title="About the calculations"><p className="body-copy">LifeCapital is a simple planning tool. The maximum lifespan, retirement age and prime earning years are user-defined or illustrative. The project uses an effective annual investment rate converted to a monthly rate, month-end contributions, and fixed monthly loan repayments. All financial values are in Indian rupees (INR). Projections exclude taxes and fees, and market returns are never guaranteed.</p></Panel>
 </>;
}
export default App;
