import React, { useEffect, useState } from 'react';
import './mosi-boot.css';

const letters = [
  ['10001','11011','10101','10101','10001','10001','10001'],
  ['01110','10001','10001','10001','10001','10001','01110'],
  ['01111','10000','10000','01110','00001','00001','11110'],
  ['11111','00100','00100','00100','00100','00100','11111'],
];
const pixels = letters.flatMap((rows, letter) => rows.flatMap((row, y) => [...row].flatMap((value, x) => value === '1' ? [{ x: (letter * 6 + x) * 16, y: y * 16 }] : [])));
const rain = Array.from({ length: 26 }, (_, i) => ({ left: `${(i * 37 % 97) + 1}%`, delay: `${-(i * 1.37)}s`, duration: `${4 + i % 5}s`, text: [...'MOSI047K47SUM070'].slice(i % 8).join('\n') }));

export default function MosiBoot({ onReady }) {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const timer = setInterval(() => {
      const value = Math.min(5000, Date.now() - start);
      setElapsed(value);
      if (value >= 5000) { clearInterval(timer); onReady(); }
    }, 50);
    return () => clearInterval(timer);
  }, [onReady]);
  const percentage = Math.floor(elapsed / 50);
  return <div className="mosi-boot mosi-boot--matrix" role="region" aria-label="Inicio de MOSI">
    <div className="matrix-rain" aria-hidden="true">{rain.map((column, i) => <span key={i} style={{ left: column.left, animationDelay: column.delay, animationDuration: column.duration }}>{column.text}</span>)}</div>
    <div className="matrix-center"><div className="matrix-circuit" aria-hidden="true"><i/><i/><i/></div>
      <svg className="matrix-logo" viewBox="0 0 368 112" role="img" aria-label="MOSI"><title>MOSI</title>{pixels.map((pixel, i) => <rect key={i} x={pixel.x} y={pixel.y} width="15" height="15" rx=".4" className={pixel.x / 368 * 100 <= percentage ? 'is-filled' : 'is-waiting'}/>)}</svg>
      <div className="matrix-circuit matrix-circuit--bottom" aria-hidden="true"><i/><i/><i/></div>
      <div className="matrix-identity"><p>MOSI · Mi Óptima Super Inteligencia</p><p>UNIVERSAL INTELLIGENCE V1.2</p><p>Desarrollado por K47SUM070</p><p>MOSI ASSIST © 2026 · WEB EDITION</p></div>
      <div className="matrix-load"><progress max="100" value={percentage} aria-label="Carga de la interfaz"/><span aria-hidden="true">{percentage}%</span></div>
      <p className="matrix-note">Animación de inicio · no es diagnóstico</p><p className="matrix-motto">Cooperation over competition.</p>
    </div><button className="matrix-skip" onClick={onReady}>Omitir intro ↗</button><span className="matrix-duration" aria-hidden="true">{(elapsed / 1000).toFixed(1)} / 5.0 s</span>
  </div>;
}
