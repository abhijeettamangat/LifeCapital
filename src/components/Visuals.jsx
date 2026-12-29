import React, {useId, useState} from 'react';
import {clamp,compactMoney,decimal} from '../model.js';

const paths={
  overview:<><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>,
  life:<><circle cx="12" cy="4.5" r="2.6"/><path d="M8 21l1-7-1-5-3 5m11 7-1-7 1-5 3 5M8 9h8M9 14h6"/></>,
  portfolio:<><rect x="3" y="6" width="18" height="15" rx="3"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M3 12h18m-11 0v2h4v-2"/></>,
  chart:<><path d="M3 3v18h18M6 16l5-5 4 3 6-8m-5 0h5v5"/></>,
  shield:<><path d="M12 3l8 3v6c0 4-3.3 7.2-8 9-4.7-1.8-8-5-8-9V6z"/><path d="m9 12 2 2 4-4"/></>,
  target:<><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/></>,
  settings:<><circle cx="12" cy="12" r="3"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M19 5l-3 3m-8 8-3 3"/></>,
  clock:<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  arrow:<path d="M4 12h15m-6-6 6 6-6 6"/>,
  plus:<path d="M12 5v14M5 12h14"/>,
  edit:<><path d="M4 20l4-.8L20 7l-3-3L5 16zM14 7l3 3"/></>,
  trash:<><path d="M4 7h16M9 7V4h6v3m3 0-1 14H7L6 7m4 4v6m4-6v6"/></>,
  wallet:<><rect x="3" y="5" width="18" height="15" rx="3"/><path d="M3 8h17m-5 4h6v4h-6a2 2 0 0 1 0-4z"/></>,
  calendar:<><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/></>,
  bolt:<path d="M13 2 5 14h6l-1 8 9-12h-7z"/>,
  close:<path d="m6 6 12 12M18 6 6 18"/>,
  search:<><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></>,
  download:<><path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/></>,
  check:<path d="m5 12 4 4L19 6"/>,
  menu:<path d="M4 6h16M4 12h16M4 18h16"/>,
  info:<><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></>,
};
export function Icon({name,size=20,...props}){return <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name]||paths.info}</svg>;}
export function Brand(){return <div className="brand"><div className="brand-icon"><i/><i/><i/></div><div>Life<span>Capital</span></div></div>;}

const silhouettes = {
  male:{box:'0 0 220 320',height:320,top:7,bottom:312,path:'M110 7c-14 0-25 12-25 28 0 14 7 25 16 29v8l-23 6c-13 4-22 12-27 25l-24 70c-2 7 2 14 8 16 6 2 12-2 14-8l22-52 4 44-7 60-3 67c0 7 5 12 12 12h11c6 0 10-5 11-11l8-75 3-21 4 21 7 75c1 6 5 11 11 11h11c7 0 12-5 12-12l-3-67-7-60 4-44 22 52c2 6 8 10 14 8 6-2 10-9 8-16l-24-70c-5-13-14-21-27-25l-23-6v-8c9-4 16-15 16-29 0-16-11-28-25-28z'},
  female:{box:'0 0 220 320',height:320,top:7,bottom:312,path:'M110 7c-17 0-28 13-28 32 0 14 8 22 19 26v6l-18 6c-12 4-20 12-24 24l-24 70c-2 6 2 12 8 14 6 2 11-1 14-7l21-53 8 37-15 49 10 0 2 89c0 7 4 12 11 12h8c6 0 10-5 10-11l-2-81 3-8 3 8-2 81c0 6 4 11 10 11h8c7 0 11-5 11-12l2-89h10l-15-49 8-37 21 53c3 6 8 9 14 7 6-2 10-8 8-14l-24-70c-4-12-12-20-24-24l-18-6v-6c11-4 19-12 19-26 0-19-11-32-28-32z'},
  dog:{box:'0 0 320 240',height:240,top:27,bottom:221,path:'M59 49 41 29 24 35l5 28-18 11C4 79 6 91 17 94l28 6 16 35 14 30 3 47c0 6 5 9 11 9h13l2-57 23-10 72 6 12 54c1 5 4 7 10 7h13l-2-62 15-29c18-3 39-20 53-47 3-6 1-10-3-12-4-2-8 0-11 5-12 19-26 26-37 25-21-21-53-24-85-21l-73-5-14-32-18-4z'},
  cat:{box:'0 0 320 240',height:240,top:18,bottom:221,path:'M55 38 40 18 31 48c-12 8-19 20-19 32 0 18 16 30 42 31l5 36 13 67c1 5 5 7 11 7h12l3-65 27-2 61 4 9 56c1 5 5 7 11 7h11l7-62c11-2 22-10 29-24 16-7 43-18 51-47 8-29-8-50-26-52-9-1-16 4-17 10-1 5 2 9 8 9 13-2 19 13 15 27-5 18-25 27-36 30-17-27-45-33-73-28l-80 13c-8-7-11-12-13-22 2-8 0-20-6-28L68 18 55 38z'},
  elephant:{box:'0 0 320 240',height:240,top:32,bottom:221,path:'M35 49c23-16 63-17 94-13 34-8 81-5 111 10 29 14 44 40 45 74l12 35c3 8 1 14-3 14-4 0-7-3-8-8l-10-28-7 81c0 5-4 7-9 7h-25l-6-77-63 2-6 68c-1 5-5 7-10 7h-24l-5-68-36-4c-2 23-5 44-18 53-12 9-31 8-42-4-5-5-4-12 0-15 4-3 9-2 14 3 5 5 12 6 17 0 9-12 7-46 5-63-25-8-40-28-40-51 0-10 5-19 14-23z'},
  horse:{box:'0 0 320 240',height:240,top:12,bottom:221,path:'M64 40 56 15 45 12l-5 29-21 27C9 81 10 93 18 97c7 4 17 0 30-8l14 40 13 33-6 51c-1 5 4 8 9 8h13l17-66 22-3 72 4 13 57c1 5 5 8 10 8h13v-63l7-34c17 4 24 26 29 45 3 10 7 14 15 15l-5-47c-5-35-24-53-48-52-40-19-94-10-125-9L84 52 74 15z'},
  rabbit:{box:'0 0 320 240',height:240,top:10,bottom:221,path:'M73 85C50 64 42 23 54 13c12-10 28 22 39 57C96 34 107 7 121 10c15 3 11 46-3 77 13 12 17 25 11 42 47-25 114-2 133 43 17-9 32-1 31 13-1 12-15 22-30 17-10 13-37 19-73 19H67c-16 0-21-9-13-15l30-17-16-37c-19-2-33-13-33-29 0-15 16-31 38-38z'},
  turtle:{box:'0 0 320 240',height:240,top:58,bottom:221,path:'M49 131c11-47 51-73 105-73 54 0 96 25 111 70l30 5c16 3 20 15 14 25-5 9-19 11-39 9l-9 17 9 23c3 7-1 14-9 14h-22l-19-31H106l-18 31H65c-8 0-12-7-9-14l9-24-18-17-28 1c-10 0-13-6-7-10z'},
  bird:{box:'0 0 320 240',height:240,top:24,bottom:221,path:'M210 24c19 0 34 14 37 32l55 17-54 13c-8 30-28 58-62 76l-9 25 21 24c4 5 0 10-7 10h-24l-17-31-16 31h-24c-8 0-10-6-5-10l22-24-2-13c-36-1-80-26-108-55l69 9-45-61 72 45c27-7 56-19 66-49 7-22 16-39 31-39z'},
};

export function Silhouette({species='male',percent=0,large=false}){
  const s=silhouettes[species]||silhouettes.male, uid=useId(), p=clamp(percent,0,100);
  const boundary=s.bottom-(s.bottom-s.top)*p/100;
  const wide=s.box.includes('320 240');
  return <div className={'silhouette '+(large?'large':'')} aria-label={large?decimal(p)+'% of assumed lifespan lived':undefined} aria-hidden={!large}>
    <svg viewBox={s.box} role={large?'img':undefined} aria-label={large?species+' silhouette, red years lived and green remaining':undefined}>
      <defs>
        <clipPath id={uid}><path d={s.path}/></clipPath>
        <linearGradient id={uid+'g'} x1="0" x2="1"><stop stopColor="#71b681"/><stop offset=".5" stopColor="#3d9861"/><stop offset="1" stopColor="#2c7951"/></linearGradient>
        <linearGradient id={uid+'r'} x1="0" x2="1"><stop stopColor="#ed927e"/><stop offset=".5" stopColor="#d96353"/><stop offset="1" stopColor="#bd4b43"/></linearGradient>
      </defs>
      <g stroke="#b9c6b9" strokeDasharray="3 5" strokeWidth=".7" opacity=".8">
        {[0,.25,.5,.75,1].map(t=><line key={t} x1="4" x2={wide?316:216} y1={s.bottom-(s.bottom-s.top)*t} y2={s.bottom-(s.bottom-s.top)*t}/>)}
      </g>
      <path d={s.path} fill={'url(#'+uid+'g)'}/>
      <g clipPath={'url(#'+uid+')'}><rect x="0" y={boundary} width={wide?320:220} height={s.height-boundary} fill={'url(#'+uid+'r)'} className="fill-animation"/>{p>0&&p<100&&<line x1="0" x2="320" y1={boundary} y2={boundary} stroke="#fff" strokeWidth="2" opacity=".9"/>}</g>
      <path d={s.path} stroke="#244d3c" strokeWidth="0.7" fill="none" opacity=".4"/>
    </svg>
  </div>;
}

export function Progress({value,color='green',label}){return <div role="progressbar" aria-label={label||'Progress'} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(clamp(value,0,100))} className="progress"><span className={color} style={{width:clamp(value,0,100)+'%'}}/></div>;}
export function LifeTimeline({age,max=100,retirement=60,human=true}){
  const stages=human?[{label:'Childhood',start:0,end:18,color:'#a9b6ab'},{label:'Foundation',start:18,end:25,color:'#97b9c6'},{label:'Prime years',start:25,end:40,color:'#e2af59'},{label:'Wealth building',start:40,end:retirement,color:'#77a88a'},{label:'Later years',start:Math.max(40,retirement),end:max,color:'#cbd8c4'}]:[{label:'Assumed lifespan',start:0,end:max,color:'#9ac5a4'}];
  // A fixed prime 25–40 band, retirement marker independent of life stages.
  if(human){stages[3].end=60;stages[4].start=60;}
  return <div className="timeline">
    <div className="timeline-label"><span>Birth · 0</span><span>Assumed lifespan · {max}</span></div>
    <div className="timeline-track">
      {stages.map(s=> <div key={s.label} style={{background:s.color,width:Math.max(0,Math.min(max,s.end)-Math.min(max,s.start))/max*100+'%'}} title={s.label}/>)}
      <div className="timeline-marker" style={{left:clamp(age/max*100,0,100)+'%'}}><span>Now</span></div>
      {human&&retirement<=max&&<div className="retire-marker" style={{left:clamp(retirement/max*100,0,100)+'%'}} title={'Retirement at '+retirement}/>}
    </div>
    <div className="timeline-legend">{stages.map(s=><span key={s.label}><i style={{background:s.color}}/>{s.label}</span>)}{human&&<span><i className="dash"/>Retirement</span>}</div>
  </div>;
}

export function GrowthChart({points,series=[{key:'value',label:'Portfolio value',color:'#3d9861'},{key:'principal',label:'Opening + contributions',color:'#b39a66'}],title='Projected portfolio growth'}){
  const uid=useId(), [highlight,setHighlight]=useState(null);
  const W=640,H=260,L=90,R=18,T=16,B=34;
  const all=points.flatMap(p=>series.map(s=>Number(p[s.key])||0));
  const lo=Math.min(0,...all), hi=Math.max(1,...all);
  const span=hi-lo||1;
  const x=i=>L+(W-L-R)*i/Math.max(1,points.length-1), y=v=>T+(H-T-B)*(hi-v)/span;
  const chosen=highlight===null?points.length-1:Math.min(points.length-1,highlight);
  const current=points[chosen];
  if(!points.length)return <div className="empty">No projection data.</div>;
  return <div className="growth-chart">
    <div className="chart-legend">{series.map(s=><span key={s.key}><i style={{background:s.color}}/>{s.label}</span>)}</div>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={title} onMouseLeave={()=>setHighlight(null)}>
      <defs><linearGradient id={uid} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={series[0].color} stopOpacity=".20"/><stop offset="100%" stopColor={series[0].color} stopOpacity=".015"/></linearGradient></defs>
      {[0,.25,.5,.75,1].map(t=>{const v=lo+span*t;return <g key={t}><line x1={L} x2={W-R} y1={y(v)} y2={y(v)} stroke="#e0e5df"/><text x={L-8} y={y(v)+4} textAnchor="end" fill="#62746f" fontSize="11">{compactMoney(v)}</text></g>})}
      <path d={`M${x(0)} ${y(lo)} L`+points.map((p,i)=>`${x(i)} ${y(p[series[0].key])}`).join(' L')+` L${x(points.length-1)} ${y(lo)} Z`} fill={'url(#'+uid+')'}/>
      {series.map(s=><polyline key={s.key} points={points.map((p,i)=>`${x(i)},${y(p[s.key])}`).join(' ')} fill="none" stroke={s.color} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round"/>)}
      {points.map((p,i)=>{const step=Math.max(1,Math.ceil((points.length-1)/5));return (i%step===0||i===points.length-1)&&!(i%step===0&&points.length-1-i<step/2&&i!==points.length-1)?<text key={i} x={x(i)} y={H-10} textAnchor="middle" fill="#62746f" fontSize="11">{p.label}</text>:null;})}
      <line x1={x(chosen)} x2={x(chosen)} y1={T} y2={H-B} stroke="#9fb2a8" strokeDasharray="4 4"/>
      {series.map(s=><circle key={s.key} cx={x(chosen)} cy={y(current[s.key])} r="4" fill={s.color} stroke="white" strokeWidth="1.6"/>)}
      {points.map((p,i)=><rect key={i} x={i===0?L:x(i)-(W-L-R)/Math.max(1,points.length-1)/2} y={T} width={(W-L-R)/Math.max(1,points.length-1)} height={H-B-T} fill="transparent" onMouseEnter={()=>setHighlight(i)}/>)}
    </svg>
    <div className="chart-readout"><strong>{current.label}</strong>{series.map(s=><span key={s.key}>{s.label}: <b>{compactMoney(current[s.key])}</b></span>)}</div>
    <label className="sr-only" htmlFor={uid+'slider'}>Explore projection point</label><input className="chart-scrubber" id={uid+'slider'} aria-label="Explore projection point" type="range" min="0" max={points.length-1} value={chosen} onChange={e=>setHighlight(Number(e.target.value))}/>
  </div>;
}
