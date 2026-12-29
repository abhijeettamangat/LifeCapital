import React,{useEffect,useRef,useState,useId} from 'react';
import {Icon} from './Visuals.jsx';

export function Panel({title,subtitle,action,children,className=''}){return <section className={'panel '+className}>{(title||action)&&<div className="panel-head"><div>{title&&<h2>{title}</h2>}{subtitle&&<p>{subtitle}</p>}</div>{action}</div>}{children}</section>;}
export function Stat({label,value,detail,icon='chart',tone='green'}){return <div className="stat"><div className="stat-top"><span>{label}</span><div className={'stat-icon '+tone}><Icon name={icon} size={19}/></div></div><div className="stat-value">{value}</div>{detail&&<p>{detail}</p>}</div>;}
export function Button({children,icon,variant='primary',...props}){return <button className={'btn '+variant} {...props}>{icon&&<Icon name={icon} size={17}/>} {children}</button>;}
export function Field({label,help,children,unit,...props}){
  const uid=useId();return <label className="field" htmlFor={uid}><span>{label}</span><div className={'input-wrap '+(unit?'has-unit':'')}>{children||<input id={uid} {...props}/>} {unit&&<span className="unit">{unit}</span>}</div>{help&&<small>{help}</small>}</label>;
}
export function NumberField({value,onChange,min=0,max=100000000000,step='any',...rest}){
  return <Field {...rest} type="number" value={value} onChange={e=>onChange(e.target.value===''?'':Number(e.target.value))} min={min} max={max} step={step} onBlur={e=>{const n=Number(e.target.value);onChange(Math.min(max,Math.max(min,Number.isFinite(n)?n:min)));}} />;
}
export function SelectField({label,value,onChange,options,help}){return <label className="field"><span>{label}</span><select value={value} onChange={e=>onChange(e.target.value)}>{options.map(op=> typeof op==='string'?<option key={op}>{op}</option>:<option key={op.value} value={op.value}>{op.label}</option>)}</select>{help&&<small>{help}</small>}</label>;}
export function Notice({children,tone='neutral'}){return <div className={'notice '+tone}><Icon name="info" size={18}/><div>{children}</div></div>;}
export function Empty({title,children,action}){return <div className="empty"><div className="empty-icon"><Icon name="plus" size={24}/></div><h3>{title}</h3><p>{children}</p>{action}</div>;}

export function RecordEditor({title,fields,record,initial,onSave,onClose}){
  const dlg=useRef(null), [draft,setDraft]=useState(record||initial), formId=useId();
  useEffect(()=>{if(dlg.current&&!dlg.current.open)dlg.current.showModal();},[]);
  const set=(key,value)=>setDraft(d=>({...d,[key]:value}));
  function submit(e){e.preventDefault();const next={...draft};for(const f of fields){if(f.type==='number')next[f.key]=Number(next[f.key]);if(typeof next[f.key]==='string')next[f.key]=next[f.key].trim();}onSave(next);}
  return <dialog ref={dlg} className="editor" onCancel={e=>{e.preventDefault();onClose();}} onClick={e=>{if(e.target===dlg.current)onClose();}}>
    <div className="editor-inner"><div className="editor-head"><h2>{title}</h2><button className="icon-btn" aria-label="Close dialog" onClick={onClose}><Icon name="close"/></button></div>
      <form id={formId} onSubmit={submit} className="form-grid">{fields.map(f=>{
        if(f.type==='select')return <SelectField key={f.key} label={f.label} help={f.help} value={draft[f.key]} onChange={v=>set(f.key,v)} options={f.options}/>;
        return <Field key={f.key} label={f.label} type={f.type||'text'} value={draft[f.key]??''} onChange={e=>set(f.key,e.target.value)} required={f.required!==false} min={f.min} max={f.max} step={f.type==='number'?'any':undefined} unit={f.unit} help={f.help} maxLength={f.type==='text'?80:undefined}/>;
      })}</form>
      <div className="editor-actions"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" form={formId} icon="check">Save changes</Button></div>
    </div>
  </dialog>;
}
export function RowActions({item,onEdit,onDelete}){return <div className="row-actions"><button className="icon-btn" title="Edit" aria-label={'Edit '+item.name} onClick={()=>onEdit(item)}><Icon name="edit" size={17}/></button><button className="icon-btn danger" title="Delete" aria-label={'Delete '+item.name} onClick={()=>onDelete(item)}><Icon name="trash" size={17}/></button></div>;}
