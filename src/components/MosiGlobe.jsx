import React, { useEffect, useRef, useState } from 'react';
import points from '../data/earth-points.json';
import { projectPoint } from '../lib/globe-geometry';

export default function MosiGlobe() {
  const canvasRef = useRef(null);
  const rotationRef = useRef(-Math.PI / 3);
  const [location, setLocation] = useState({ loading: true, available: false });
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [centerVersion, setCenterVersion] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    const timeout = setTimeout(() => { if (active) setLocation({ loading: false, available: false }); controller.abort(); }, 7000);
    fetch('/api/location', { signal: controller.signal, cache: 'no-store' }).then(async response => {
      if (!response.ok) throw new Error();
      const value = await response.json();
      const valid = value.available === true && typeof value.latitude === 'number' && typeof value.longitude === 'number' && Math.abs(value.latitude) <= 90 && Math.abs(value.longitude) <= 180;
      if (controller.signal.aborted) return;
      if (valid) rotationRef.current = value.longitude * Math.PI / 180;
      setLocation(valid ? { ...value, loading: false } : { loading: false, available: false });
    }).catch(() => { if (active && !controller.signal.aborted) setLocation({ loading: false, available: false }); }).finally(() => clearTimeout(timeout));
    return () => { active = false; clearTimeout(timeout); controller.abort(); };
  }, []);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const changed = () => { if (media.matches) setPaused(true); };
    media.addEventListener('change', changed);
    return () => media.removeEventListener('change', changed);
  }, []);
  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!context) return;
    let frame, previous = 0, onscreen = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = 260 * dpr; canvas.height = 260 * dpr;
    context.scale(dpr, dpr);
    const radius = 103, center = 130;
    function pathLine(coords) {
      context.beginPath(); let pen = false;
      for (const [longitude, latitude] of coords) {
        const p = projectPoint(longitude, latitude, rotationRef.current);
        if (p.depth < 0) { pen = false; continue; }
        if (!pen) context.moveTo(center + p.x * radius, center + p.y * radius);
        else context.lineTo(center + p.x * radius, center + p.y * radius);
        pen = true;
      }
      context.stroke();
    }
    function draw(time) {
      context.clearRect(0, 0, 260, 260);
      const shade = context.createRadialGradient(105, 95, 10, center, center, radius);
      shade.addColorStop(0, '#172e21'); shade.addColorStop(1, '#08110d');
      context.beginPath(); context.arc(center, center, radius, 0, Math.PI * 2); context.fillStyle = shade; context.fill();
      context.strokeStyle = '#91e8a02b'; context.lineWidth = .65;
      for (let latitude = -60; latitude <= 60; latitude += 30) pathLine(Array.from({length:181}, (_,i) => [i*2-180, latitude]));
      for (let longitude = -180; longitude < 180; longitude += 30) pathLine(Array.from({length:91}, (_,i) => [longitude, i*2-90]));
      for (const [longitude, latitude] of points) {
        const p = projectPoint(longitude, latitude, rotationRef.current);
        if (p.depth <= 0) continue;
        context.fillStyle = `rgba(157,231,170,${.22 + p.depth * .68})`;
        context.beginPath(); context.arc(center + p.x*radius, center + p.y*radius, .65 + p.depth*.35, 0, Math.PI*2); context.fill();
      }
      context.beginPath(); context.arc(center, center, radius, 0, Math.PI*2); context.strokeStyle = '#91e8a069'; context.lineWidth = .8; context.stroke();
      context.beginPath(); context.arc(center, center, radius+7, -.7, .5); context.strokeStyle = '#a7ffba55'; context.stroke();
      context.beginPath(); context.arc(center, center, radius+7, 2.4, 3.6); context.strokeStyle = '#a7ffba28'; context.stroke();
      if (location.available) {
        const p = projectPoint(location.longitude, location.latitude, rotationRef.current);
        if (p.depth > 0) {
          const x=center+p.x*radius, y=center+p.y*radius;
          context.fillStyle='#bbff74'; context.shadowColor='#a2ff77'; context.shadowBlur=12;
          context.beginPath(); context.arc(x,y,3.1,0,Math.PI*2); context.fill(); context.shadowBlur=0;
          const pulse = paused ? .45 : (time % 2300)/2300;
          context.strokeStyle=`rgba(187,255,116,${(1-pulse)*.7})`; context.lineWidth=1;
          context.beginPath(); context.arc(x,y,5+pulse*10,0,Math.PI*2); context.stroke();
        }
      }
    }
    function tick(time) {
      if (!document.hidden && onscreen && time-previous >= 66) {
        const delta = previous ? Math.min(time-previous,100) : 0; previous=time;
        if (!paused) rotationRef.current += delta*.00009;
        draw(time);
      }
      if (!paused) frame=requestAnimationFrame(tick);
    }
    const observer = new IntersectionObserver(entries => { onscreen=entries[0].isIntersecting; previous=0; });
    observer.observe(canvas); draw(0);
    if (!paused) frame=requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); };
  }, [location, paused, centerVersion]);
  const country = location.country ? (() => { try { return new Intl.DisplayNames(['es'], {type:'region'}).of(location.country); } catch { return location.country; } })() : '';
  return <div className="mosi-earth"><div className="mosi-earth-top"><span>WORLD / LIVE VIEW</span><span>{paused ? 'PAUSA' : 'ROTACIÓN'}</span></div><canvas ref={canvasRef} className="mosi-earth-canvas" role="img" aria-label={`Globo terráqueo con continentes${location.available ? ' y un punto verde con tu ubicación aproximada por IP' : ''}`}/><div className="mosi-earth-legend"><i className={location.available ? 'has-location' : ''}/><span>{location.loading ? 'Ubicando conexión…' : location.available ? `Tu conexión${country ? ` · ${country}` : ''}` : 'Ubicación no disponible'}</span></div><p className="mosi-earth-note">Ubicación aproximada por IP.<br/>Puede variar si usás una VPN.</p><div className="mosi-earth-controls"><button onClick={() => setPaused(value => !value)} aria-pressed={paused}>{paused ? '↻ Girar' : 'Ⅱ Pausar'}</button><button disabled={!location.available} onClick={() => { rotationRef.current=location.longitude*Math.PI/180; setCenterVersion(value=>value+1); }}>◎ Mi punto</button></div></div>;
}
