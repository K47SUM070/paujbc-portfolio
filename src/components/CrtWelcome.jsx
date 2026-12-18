import React,{useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import './crt-welcome.css';
const SESSION_KEY='paujbc-crt-welcome-v1';
const columns=['k47sum070','M0S1','04770107','k47sum070'];
export default function CrtWelcome(){
 const [visible,setVisible]=useState(()=>{try{return !sessionStorage.getItem(SESSION_KEY)&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches;}catch{return false;}});
 const [elapsed,setElapsed]=useState(0);
 const skipRef=useRef(null);
 const finish=React.useCallback(()=>{try{sessionStorage.setItem(SESSION_KEY,'1');}catch{}setVisible(false);},[]);
 useEffect(()=>{
  if(!visible)return;
  const start=performance.now();
  const timer=setInterval(()=>{const value=Math.min(6000,performance.now()-start);setElapsed(value);if(value>=6000){clearInterval(timer);finish();}},50);
  return()=>clearInterval(timer);
 },[visible,finish]);
 useEffect(()=>{
  if(!visible)return;
  const root=document.getElementById('root');const previousInert=root?.inert;const previousOverflow=document.documentElement.style.overflow;const focus=document.activeElement;
  if(root)root.inert=true;document.documentElement.style.overflow='hidden';skipRef.current?.focus({preventScroll:true});
  const escape=event=>{if(event.key==='Escape')finish();};document.addEventListener('keydown',escape);
  return()=>{if(root)root.inert=previousInert;document.documentElement.style.overflow=previousOverflow;document.removeEventListener('keydown',escape);if(focus instanceof HTMLElement&&focus!==document.body)focus.focus({preventScroll:true});};
 },[visible,finish]);
 if(!visible)return null;
 const progress=Math.min(100,Math.floor(elapsed/55));
 return createPortal(<div className={`crt-welcome ${elapsed>=5700?'is-leaving':''}`} role="dialog" aria-modal="true" aria-labelledby="crt-welcome-title"><button className="crt-skip" ref={skipRef} onClick={finish}>Omitir bienvenida ↗</button><div className="crt-monitor-stage"><img className="crt-monitor-image" src="/crt-monitor.webp" alt="Monitor de tubo retro con luz verde" width="1536" height="1024" fetchPriority="high" onError={finish}/><div className={`crt-screen-content ${elapsed>.35*1000?'is-on':''}`}><div className="crt-screen-rain" aria-hidden="true">{columns.map((word,i)=><span key={i} style={{left:`${i<2?3+i*7:80+(i-2)*9}%`,animationDelay:`${-i*1.3}s`}}>{[...word.repeat(3)].join('\n')}</span>)}</div><p className="crt-eyebrow">PAUJBC / CREATIVE SYSTEM</p><h2 id="crt-welcome-title">k47sum070<span aria-hidden="true">▌</span></h2><p className="crt-tags">CÓDIGO · SONIDO · IDEAS</p><div className="crt-load"><progress value={progress} max="100" aria-label="Carga visual de bienvenida"/><span aria-hidden="true">{progress}%</span></div><p className="crt-status" role="status">{progress===100?'Entrando al portafolio…':'Cargando experiencia…'}</p><div className="crt-motto"><strong>Cooperación antes que competición.</strong><span lang="en">Cooperation over competition.</span></div><p className="crt-credit">Desarrollado por / <span lang="en">Developed by</span> k47sum070</p><div className="crt-scanlines" aria-hidden="true"/></div></div><span className="crt-caption">BIENVENIDO AL UNIVERSO K47 / <span lang="en">WELCOME TO K47</span></span></div>,document.body);
}
