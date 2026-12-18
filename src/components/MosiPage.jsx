import React, { useEffect, useRef, useState } from 'react';
import './mosi.css';

const prompts = ['Ayudame a organizar una tarea', 'Revisá la claridad de este texto', 'Ayudame a planear un proyecto web'];
const bootLines = ['iniciando interfaz web…', 'preparando espacio de conversación…', 'cargando herramientas visuales…', 'espacio preparado.'];
const initial = { role: 'assistant', content: 'Hola, soy MOSI. ¿Qué vamos a resolver hoy?\nPodés conversar, ordenar ideas y preparar tus próximas tareas.' };
const canRememberBoot = () => { try { return sessionStorage.getItem('mosi-boot') === '1'; } catch { return false; } };

function Globe() {
  return <svg className="mosi-globe" viewBox="0 0 200 200" fill="none" aria-hidden="true"><circle cx="100" cy="100" r="85"/><ellipse cx="100" cy="100" rx="44" ry="85"/><ellipse cx="100" cy="100" rx="70" ry="85"/><ellipse cx="100" cy="100" rx="85" ry="32"/><ellipse cx="100" cy="100" rx="85" ry="60"/><path d="M15 100h170M100 15v170"/></svg>;
}

function Boot({ onReady }) {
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
  return <div className="mosi-boot" role="region" aria-label="Inicio de MOSI"><span className="mosi-kicker">K47SUM070 / WEB TERMINAL</span><div className="mosi-boot-logo" aria-label="MOSI"><b>MOSI</b><span>▌</span></div><p>Mi Óptima Super Inteligencia</p><div className="mosi-boot-lines" aria-hidden="true">{bootLines.map((line, i) => <div key={line} style={{ opacity: elapsed >= i * 1250 ? 1 : 0 }}>› {line}</div>)}</div><progress max="5000" value={elapsed} aria-label="Carga de la interfaz"/><div className="mosi-boot-bottom"><span>{(elapsed / 1000).toFixed(1)} s / 5.0 s · INICIANDO</span><button onClick={onReady}>Omitir intro ↗</button></div><p className="mosi-muted">Una conversación. Un próximo paso.</p></div>;
}

export default function MosiPage() {
  const [booted, setBooted] = useState(canRememberBoot);
  const [tab, setTab] = useState('Chat');
  const [messages, setMessages] = useState([initial]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [connection, setConnection] = useState({ ready: false, checked: false });
  const inputRef = useRef(null);
  const logRef = useRef(null);
  const requestRef = useRef(null);
  const ready = React.useCallback(() => {
    try { sessionStorage.setItem('mosi-boot', '1'); } catch {}
    setBooted(true);
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/chat', { signal: controller.signal }).then(async response => {
      if (!response.ok) throw new Error();
      const data = await response.json();
      setConnection({ ready: data.ready === true, checked: true, provider: data.provider });
    }).catch(() => { if (!controller.signal.aborted) setConnection({ ready: false, checked: true }); });
    return () => { controller.abort(); requestRef.current?.abort(); };
  }, []);
  useEffect(() => { if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight; }, [messages, busy, error]);
  const choosePrompt = value => { setTab('Chat'); setInput(value); requestAnimationFrame(() => inputRef.current?.focus()); };
  const reset = () => { requestRef.current?.abort(); requestRef.current = null; setBusy(false); setMessages([initial]); setInput(''); setError(''); inputRef.current?.focus(); };
  async function send(event) {
    event.preventDefault();
    if (!input.trim() || busy) return;
    if (!connection.ready) { setError('Le estamos preparando su motor de IA. El envío estará disponible cuando la conexión esté activada.'); return; }
    const next = [...messages, { role: 'user', content: input.trim() }];
    setMessages(next); setInput(''); setError(''); setBusy(true);
    const controller = new AbortController(); requestRef.current = controller;
    const timeout = setTimeout(() => controller.abort(), 30000);
    try {
      const response = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: next.slice(1).slice(-5).map(message => ({ ...message, content: message.content.slice(0, 2000) })) }), signal: controller.signal });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'No se pudo completar el mensaje.');
      if (typeof data.reply !== 'string' || !data.reply.trim()) throw new Error('El motor no devolvió una respuesta.');
      setMessages([...next, { role: 'assistant', content: data.reply }]);
    } catch (cause) {
      if (requestRef.current === controller) {
        setError(cause.name === 'AbortError' ? 'La respuesta tardó demasiado. Probá nuevamente.' : cause.message);
        setMessages(next.slice(0, -1)); setInput(next.at(-1).content);
      }
    } finally { clearTimeout(timeout); if (requestRef.current === controller) { setBusy(false); requestRef.current = null; } }
  }
  return <section className="mosi-page" id="mosi" aria-labelledby="mosi-title"><div className="mosi-shell"><a href="#inicio" className="mosi-back">← Volver al portafolio</a><div className="mosi-heading"><div><p className="mosi-kicker">PORTAFOLIO / LABORATORIO MOSI</p><h1 id="mosi-title"><span className="mosi-symbol" aria-hidden="true">›_</span>MOSI<span className="mosi-subtitle">Mi Óptima Super Inteligencia</span></h1></div><span className="mosi-badge">EN DESARROLLO</span></div>
    {!booted ? <Boot onReady={ready}/> : <div className="mosi-window"><div className="mosi-titlebar"><span><b>MOSI</b> / TERMINAL WEB</span><button onClick={reset}>Nueva conversación ↗</button></div><div className="mosi-layout"><aside className="mosi-sidebar"><p className="mosi-kicker">EXPLORAR</p><nav aria-label="Secciones de MOSI">{['Chat', 'Herramientas', 'Acerca de MOSI'].map((name, i) => <button key={name} aria-current={tab === name ? 'page' : undefined} onClick={() => setTab(name)}><span aria-hidden="true">{['▱', '⌘', 'ⓘ'][i]}</span>{name}</button>)}</nav><div className="mosi-suggestions"><p className="mosi-kicker">PROBÁ CON</p>{prompts.map((prompt, i) => <button key={prompt} onClick={() => choosePrompt(prompt)}>› {['Organizar una tarea', 'Revisar un texto', 'Planear un proyecto'][i]}</button>)}</div><button className="mosi-replay" onClick={() => setBooted(false)}>↻ Repetir inicio</button></aside>
    <div className="mosi-workspace">{tab === 'Chat' ? <><div className="mosi-connection"><span className={connection.ready ? 'mosi-dot is-ready' : 'mosi-dot'}/>{connection.ready ? 'mosi > conexión preparada' : connection.checked ? 'mosi > interfaz lista · conexión de IA pendiente' : 'mosi > consultando conexión…'}</div><div className="mosi-chat-log" ref={logRef} role="log" aria-label="Conversación" aria-live="polite"><div className="mosi-welcome"><span className="mosi-kicker">TU ESPACIO PARA CREAR</span><h2>Hola, soy MOSI.</h2><p>¿Qué vamos a resolver hoy?</p><small>Conversá, organizá ideas y avanzá con tus tareas.</small></div>{messages.slice(1).map((message, index) => <article key={index} className={`mosi-message mosi-message--${message.role}`}><span>{message.role === 'user' ? 'VOS' : 'MOSI ›'}</span><p>{message.content}</p></article>)}{!connection.ready && connection.checked && <div className="mosi-pending"><span>01 / PRÓXIMAMENTE</span><p>La terminal ya tiene su espacio. Estamos preparando la conexión para que puedas conversar con MOSI.</p><small>Por ahora podés explorar la interfaz y preparar tu mensaje.</small></div>}{busy && <p className="mosi-thinking" role="status">mosi › preparando respuesta…</p>}</div><form onSubmit={send} className="mosi-composer"><label htmlFor="mosi-prompt">PROMPT <small>Enter para enviar · Shift + Enter para nueva línea</small></label><div><textarea id="mosi-prompt" ref={inputRef} value={input} maxLength={2000} rows="2" placeholder="Escribí tu mensaje…" onChange={event => setInput(event.target.value)} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); send(event); } }} disabled={busy}/><button type="submit" disabled={busy || !input.trim() || !connection.ready}>{busy ? 'Pensando…' : connection.ready ? 'Enviar ↵' : 'Próximamente'}</button></div>{error && <p className="mosi-error" role="alert">Error: {error}</p>}<div className="mosi-composer-foot"><span>{connection.ready ? 'Al enviar, el mensaje se procesa con el proveedor de IA.' : 'Chat en desarrollo · IA todavía sin conectar'}</span><span>{connection.ready ? `Motor: ${connection.provider || 'IA externa'}` : 'Proveedor por definir'}</span></div></form></> : tab === 'Herramientas' ? <div className="mosi-info"><span className="mosi-kicker">CONVERSACIÓN + DIRECCIÓN</span><h2>Una tarea. Un próximo paso.</h2><p>Estos accesos preparan tu mensaje. Las respuestas estarán disponibles al activar el motor de IA.</p>{prompts.map((prompt, i) => <button className="mosi-tool" key={prompt} onClick={() => choosePrompt(prompt)}><b>0{i + 1}</b><span>{prompt}</span><span>↗</span></button>)}</div> : <div className="mosi-info"><span className="mosi-kicker">EL PROYECTO</span><h2>Curiosidad que se convierte en herramientas.</h2><p>MOSI es un asistente en desarrollo creado por k47sum070 para conversar, organizar ideas y avanzar con tareas.</p><p>Esta interfaz web está inspirada en la terminal MOSI V1.2: verde sobre negro, líneas finas y una conversación en el centro.</p><p>El motor de lenguaje será provisto por una IA externa. La experiencia y las herramientas se desarrollan como parte de MOSI.</p><div className="mosi-version"><span>EN EXPLORACIÓN</span><h3>MOSI k47sum070 v4.0</h3><p>La presentación visual de la próxima interfaz llegará a este espacio con capturas de su desarrollo.</p></div></div>}</div>
    <aside className="mosi-context"><p className="mosi-kicker">ESPACIO DE TRABAJO</p><span>Chat y tareas</span><Globe/><h2>MOSI k47sum070</h2><p>Tu espacio para crear.</p><div className="mosi-context-note"><span>COOPERATION<br/>OVER COMPETITION.</span><p>Una idea, una conversación, un próximo paso.</p></div><small>{connection.ready ? '● Motor conectado' : '○ Motor pendiente'}</small></aside></div><div className="mosi-statusbar"><span>MOSI / WEB EDITION</span><span>DISEÑO INSPIRADO EN V1.2 <span aria-hidden="true">▌</span></span></div></div>}
    <div className="mosi-bottom"><span>Desarrollado por k47sum070</span><a href="#proyectos">Explorar otros proyectos ↗</a></div></div></section>;
}
