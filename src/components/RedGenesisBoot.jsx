import React, {useEffect, useState} from 'react';
import BrandSignature from './BrandSignature';
const rain=Array.from({length:22},(_,i)=>({left:`${(i*31)%98}%`,delay:`${-i*1.2}s`,text:['k47sum070','M0S1','04710170'][i%3].split('').join('\n')}));
export default function RedGenesisBoot({onReady}) {
 const [elapsed,setElapsed]=useState(0);
 useEffect(()=>{const start=Date.now();const timer=setInterval(()=>{const time=Math.min(5000,Date.now()-start);setElapsed(time);if(time>=5000){clearInterval(timer);onReady();}},50);return()=>clearInterval(timer);},[onReady]);
 return <section className="red-startup" aria-label="Bienvenida a Red Genesis"><div className="red-startup-rain" aria-hidden="true">{rain.map((column,i)=><span key={i} style={{left:column.left,animationDelay:column.delay}}>{column.text}</span>)}</div><div className="red-startup-center"><p>K47SUM070 / PUBLIC EDITION</p><span className="red-startup-mosi">MOSI</span><h1>RED GENESIS</h1><p>Bienvenido a tu espacio de trabajo.</p><p lang="en">Welcome to your workspace.</p><div className="red-startup-progress"><progress value={elapsed} max="5000" aria-label="Carga de Red Genesis"/><span>{Math.floor(elapsed/50)}%</span></div><small>Secuencia visual de bienvenida · 5 segundos</small><BrandSignature tone="red"/></div><button className="red-button" onClick={onReady}>Omitir bienvenida ↗</button></section>;
}
