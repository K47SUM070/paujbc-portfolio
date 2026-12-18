import React, { useEffect, useState } from 'react';
const columns=Array.from({length:32},(_,i)=>({left:`${(i*29)%99}%`,delay:`${-i*1.8}s`,duration:`${12+i%7}s`,text:[...['k47sum070','M0S1','0471700107'][i%3].repeat(12)].join('\n')}));
export default function MatrixAmbient() {
 const [enabled,setEnabled]=useState(()=>!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 const [visible,setVisible]=useState(()=>!document.hidden);
 useEffect(()=>{const change=()=>setVisible(!document.hidden);document.addEventListener('visibilitychange',change);return()=>document.removeEventListener('visibilitychange',change);},[]);
 useEffect(()=>{const media=window.matchMedia('(prefers-reduced-motion: reduce)');const change=()=>{if(media.matches)setEnabled(false);};media.addEventListener('change',change);return()=>media.removeEventListener('change',change);},[]);
 return <><div className={`mosi-ambient ${enabled&&visible?'':'is-paused'}`} aria-hidden="true">{columns.map((column,i)=><span key={i} style={{left:column.left,animationDelay:column.delay,animationDuration:column.duration}}>{column.text}</span>)}</div><button className="mosi-ambient-toggle" onClick={()=>setEnabled(value=>!value)} aria-pressed={enabled}>{enabled?'Ⅱ Pausar lluvia':'↻ Activar lluvia'}</button></>;
}
