import React, {useEffect,useState} from 'react';
const greetings=['Una idea. Un próximo paso.','Cooperación antes que competición.','Cooperation over competition.','¿Qué vamos a crear hoy?'];
export default function HomeCharacter(){
 const [paused,setPaused]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 const [greeting,setGreeting]=useState(0);
 useEffect(()=>{const media=window.matchMedia('(prefers-reduced-motion: reduce)');const change=()=>{if(media.matches)setPaused(true);};media.addEventListener('change',change);return()=>media.removeEventListener('change',change);},[]);
 return <div className={`home-character ${paused?'is-paused':''}`}><div className="home-character-label"><span>MINI PAU / K47SUM070</span><span>PIXEL EDITION</span></div><div className="home-character-stage"><div className="home-character-halo" aria-hidden="true"/><img src="/mini-pau-green.png" alt="Mini Pau, personaje de MOSI con trenzas, campera negra y detalles verde fósforo" width="1024" height="1792" fetchPriority="high"/><div className="home-character-shadow" aria-hidden="true"/><p className="home-character-speech" role="status">{greetings[greeting]}</p></div><div className="home-character-controls"><button onClick={()=>setGreeting(value=>(value+1)%greetings.length)}>Saludar ↗</button><button onClick={()=>setPaused(value=>!value)} aria-pressed={paused}>{paused?'↻ Animar':'Ⅱ Pausar personaje'}</button></div></div>;
}
