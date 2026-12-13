import React, { useEffect, useRef, useState } from 'react';
import { site } from '../data/site';

const menu = {
  perfil: 'Conocé a Pau',
  proyectos: 'Sitios y repositorios',
  musica: 'Videos y reproductor',
  soc: 'Laboratorio de seguridad',
  contacto: 'Trabajo y redes',
  mosi: 'Sobre esta terminal',
};
const aliases = { help:'ayuda', clear:'limpiar', cls:'limpiar', bio:'perfil', pau:'perfil',
  whoami:'perfil', trabajo:'contacto', redes:'contacto', github:'proyectos', music:'musica', lab:'soc', exit:'salir' };
const commands = [...Object.keys(menu), 'ayuda', 'limpiar', 'salir'];
const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase().replace(/^\//,'');
const css = `
.mosi-access{display:flex;align-items:center;gap:16px;margin-top:24px;font:14px ui-monospace,monospace;color:#c6b8bb}
.mosi-access button{background:#090809;color:#ff5265;border:1px solid #75283a;border-radius:4px;padding:12px 18px;font:600 16px ui-monospace,monospace;cursor:pointer;white-space:nowrap}
.mosi-dialog{position:fixed;top:var(--mosi-top,50%);bottom:auto;transform:translateY(-50%);margin:0 auto;padding:0;border:1px solid #75283a;border-radius:8px;background:#080709;color:#eee5e7;width:min(640px,calc(100% - 24px));max-width:none;max-height:calc(100dvh - 24px);box-shadow:0 24px 100px #000c;font:16px/1.55 ui-monospace,SFMono-Regular,Consolas,monospace;overflow:hidden}
.mosi-dialog::backdrop{background:#000b;backdrop-filter:blur(4px)}
.mosi-window{display:flex;flex-direction:column;height:540px;max-height:calc(var(--mosi-height,100dvh) - 32px);min-height:0}
.mosi-title{display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-bottom:1px solid #51202e;flex-shrink:0}
.mosi-title strong{color:#ff5265;letter-spacing:.2em}.mosi-title span{font-size:13px;color:#b9a2a8;letter-spacing:0}
.mosi-dialog button{font:inherit;cursor:pointer}.mosi-close{background:transparent;color:#e9d9dd;border:1px solid #633140;border-radius:4px;min-height:44px;min-width:44px}
.mosi-log{overflow:auto;overscroll-behavior:contain;flex:1;min-height:0;padding:16px;scrollbar-color:#75283a #080709;overflow-wrap:anywhere}
.mosi-log p{margin:0 0 12px}.mosi-entry{margin:18px 0}.mosi-command{color:#ff7182}.mosi-result{padding:6px 0}.mosi-result strong{display:block;color:#eee5e7}.mosi-dialog a{color:#ff8c9a;text-decoration:underline;text-underline-offset:3px}.mosi-links{display:flex;flex-wrap:wrap;gap:8px 16px}.mosi-dialog ul{padding-left:20px;margin:8px 0}
.mosi-suggestions{display:flex;flex-wrap:wrap;gap:6px;padding:10px 16px;border-top:1px solid #39202a;flex-shrink:0}.mosi-suggestions button{background:#190d12;color:#e6c3cc;border:1px solid #633140;border-radius:4px;padding:8px 10px;font-size:14px;min-height:44px}
.mosi-form{display:flex;align-items:center;gap:8px;padding:10px 16px 16px;flex-shrink:0}.mosi-form label{white-space:nowrap;color:#ff7182}.mosi-form input{min-width:0;width:100%;background:#080709;color:#fff;border:0;border-bottom:1px solid #633140;border-radius:0;padding:10px 4px;font:inherit}.mosi-form button{background:#75283a;color:#fff;border:0;border-radius:4px;padding:10px;min-height:44px}.mosi-dialog :focus-visible,.mosi-access button:focus-visible{outline:2px solid #ff8c9a;outline-offset:3px}
@media(max-width:480px){.mosi-access{align-items:flex-start;flex-direction:column;gap:8px}.mosi-dialog{margin:0 auto}.mosi-window{height:600px}.mosi-title{padding:8px 12px}.mosi-log{padding:12px}.mosi-form{gap:6px;padding:8px 12px 12px}.mosi-suggestions{padding:8px 12px}.mosi-title span{display:block}}

.mosi-access button{display:flex;align-items:center;gap:12px;border-radius:8px;background:linear-gradient(115deg,#30101b,#100c10)}
.mosi-access button:hover,.mosi-dialog button:hover{background:#52202d;color:white}
.mosi-dialog{border-radius:14px;width:min(690px,calc(100% - 20px));text-align:left;letter-spacing:normal;text-transform:none}
.mosi-window{height:610px;max-height:calc(var(--mosi-height,100dvh) - 16px)}
.mosi-title{background:linear-gradient(95deg,#260e17,#100c10)}
.mosi-title strong:before,.mosi-access button:before{content:'';width:8px;height:8px;background:#8cf9bd;display:inline-block;border-radius:50%;box-shadow:0 0 10px #65ffa68c;margin-right:8px}
.mosi-log{padding:18px;background:radial-gradient(ellipse at top right,#63132630,transparent 65%),#0c0a0e}
.mosi-log h2{font:700 clamp(21px,4vw,30px)/1.2 Arial,sans-serif;color:#fff;margin:4px 0 10px;letter-spacing:-.03em}
.mosi-log p{font:15px/1.5 Arial,sans-serif;color:#ddcdd2;max-width:60ch}
.mosi-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.mosi-grid button{display:grid;text-align:left;border:1px solid #512832;color:#ff8694;background:#1c1117;padding:12px;border-radius:8px;gap:4px;min-height:46px}
.mosi-grid small{color:#e5d7db;font:14px/1.35 Arial,sans-serif}
.mosi-command{margin-bottom:10px}
.mosi-entry{border-top:1px dashed #512832;padding-top:14px}
.mosi-links a{display:inline-block;padding:6px 0}
.mosi-suggestions{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:thin}
.mosi-form button{background:#ff5265;color:#16050a;font-weight:bold}
.mosi-form input{flex:1;width:0}
.mosi-title span{letter-spacing:.08em}
@media(max-width:480px){.mosi-grid button{padding:9px;font-size:14px}.mosi-log{padding:12px}.mosi-grid small{font-size:13px}}
@media(max-height:440px){.mosi-title,.mosi-form{padding:4px 10px}.mosi-suggestions{display:none}}
`;
function Links({links, onInternal}) {
  return <div className="mosi-links">{links.map(link => <a key={link.href} href={link.href} onClick={link.href.startsWith('#') ? onInternal : undefined} {...(link.href.startsWith('https:') ? {target:'_blank',rel:'noopener noreferrer'} : {})}>{link.label}{link.href.startsWith('https:') && <span className="sr-only"> (abre en una pestaña nueva)</span>}</a>)}</div>;
}
function Answer({command, onInternal, run}) {
  if(command === 'ayuda') return <>
    <p>Elegí una opción o escribí el comando. Usá ↑ y ↓ para recorrer el historial y → para completar una palabra. Con limpiar borrás el historial y con salir cerrás la terminal.</p>
    <Menu run={run}/>
  </>;
  if(command === 'perfil') return <><strong>{site.name} / {site.alias}</strong><p>{site.summary}</p>
    <Links links={[{label:'Más sobre Pau',href:'#sobre-mi'}]} onInternal={onInternal}/></>;
  if(command === 'soc') return <><strong>{site.lab.title}</strong><p>{site.lab.description}</p>
    <ul>{site.lab.cases.map(c => <li key={c.id}>{c.title} · {c.state}</li>)}</ul>
    <Links links={[site.lab.link,{label:'Ver prácticas',href:'#soc'}]} onInternal={onInternal}/></>;
  if(command === 'proyectos') return <>{site.projects.map(project =>
    <div className="mosi-result" key={project.name}><strong>{project.name}</strong>
      <p>{project.description}</p><Links links={project.links} onInternal={onInternal}/>
    </div>)}
    <Links links={[{label:'Todos los proyectos',href:'#proyectos'},site.lab.link]} onInternal={onInternal}/>
  </>;
  if(command === 'musica') return <><p>{site.music.description}</p>
    <Links links={[{label:'Abrir reproductor',href:'#musica'},site.music.link]} onInternal={onInternal}/>
    {site.music.videos.map(v => <Links key={v.id} links={[{label:v.title+' · '+v.note,href:'https://www.youtube.com/watch?v='+v.id}]}/>)}
  </>;
  if(command === 'contacto') return <><p>{site.hiring.intro}</p>
    <Links links={[{label:site.email,href:'mailto:'+site.email},...site.social]}/></>;
  if(command === 'mosi') return <p>MOSI es el asistente que Pau desarrolla en Kali Linux. Esta versión pública usa comandos locales para recorrer el portfolio. No accede a su equipo ni envía lo que escribís a un servidor.</p>;
  return <p>No reconozco ese comando. Probá con ayuda.</p>;
}

function Menu({run}) {
  return <div className="mosi-grid">{Object.entries(menu).map(([key,description]) =>
    <button type="button" key={key} onClick={() => run(key)}>
      <span>› {key === 'musica' ? 'música' : key}</span><small>{description}</small>
    </button>)}</div>;
}

export default function MiniMosi() {
  const dialog = useRef(null), trigger = useRef(null), input = useRef(null), log = useRef(null);
  const [entries,setEntries] = useState([]), [value,setValue] = useState(''), [open,setOpen] = useState(false);
  const close = () => { dialog.current.close(); };
  useEffect(() => {
    if(!open) return;
    const viewport = window.visualViewport;
    const resize = () => {const height = viewport?.height || window.innerHeight;dialog.current?.style.setProperty('--mosi-height',`${height}px`);dialog.current?.style.setProperty('--mosi-top',`${(viewport?.offsetTop || 0) + height / 2}px`);};
    resize(); viewport?.addEventListener('resize',resize);viewport?.addEventListener('scroll',resize);
    return () => {viewport?.removeEventListener('resize',resize);viewport?.removeEventListener('scroll',resize);};
  },[open]);
  const sequence = useRef(0), cursor = useRef(0), draft = useRef('');
  useEffect(() => {
    const panel = log.current;
    panel.scrollTop = panel.lastElementChild?.offsetTop - panel.offsetTop || 0;
  },[entries]);
  function run(raw) {
    const key = normalize(raw);
    if (!key) return;
    const command = Object.hasOwn(aliases,key) ? aliases[key] : key;
    setValue('');
    cursor.current = 0;
    draft.current = '';
    if (command === 'salir') return close();
    const entry = {id: ++sequence.current, command, raw};
    setEntries(previous => command === 'limpiar' ? [] : [...previous.slice(-49),entry]);
    if (window.matchMedia('(pointer:fine)').matches) input.current?.focus();
  }
  function keyboard(event) {
    if (event.nativeEvent.isComposing) return;
    const field = event.currentTarget;
    if (event.key === 'ArrowRight' && field.selectionStart === value.length && value.trim()) {
      const matches = commands.filter(c => c.startsWith(normalize(value)));
      if (matches.length === 1) setValue(matches[0]);
    }
    if (!['ArrowUp','ArrowDown'].includes(event.key) || !entries.length) return;
    event.preventDefault();
    if (!cursor.current) draft.current = value;
    cursor.current = Math.max(0,Math.min(entries.length,cursor.current + (event.key === 'ArrowUp' ? 1 : -1)));
    setValue(cursor.current ? entries.at(-cursor.current).raw : draft.current);
  }
  function launch() {
    dialog.current.showModal();
    setOpen(true);
    if (window.matchMedia('(pointer:fine)').matches) input.current.focus();
  }
  return <>
    <style>{css}</style>
    <div className="mosi-access">
      <button ref={trigger} type="button" aria-haspopup="dialog" aria-controls="mini-mosi" onClick={launch}>Mini MOSI ❯</button>
      <span>Explorá mi trabajo desde la terminal.</span>
    </div>
    <dialog id="mini-mosi" ref={dialog} className="mosi-dialog" aria-labelledby="mosi-title"
      onClose={() => {setOpen(false);trigger.current?.focus({preventScroll:true});}}>
      <div className="mosi-window">
        <div className="mosi-title">
          <strong id="mosi-title">MINI MOSI <span>/ PAUJBC</span></strong>
          <button className="mosi-close" aria-label="Cerrar Mini MOSI" onClick={close}>×</button>
        </div>
        <div ref={log} className="mosi-log" role="log" aria-label="Historial de Mini MOSI" aria-live="polite" aria-relevant="additions" tabIndex={0}>
          <div>
            <h2>¿Qué querés conocer de Pau?</h2>
            <p>Elegí una tarjeta o escribí un comando. Probá con ayuda para ver los atajos.</p>
            <Menu run={run}/>
          </div>
          {entries.map(entry => <div className="mosi-entry" key={entry.id}>
            <div className="mosi-command">mosi ❯ {entry.raw}</div>
            <Answer command={entry.command} onInternal={close} run={run}/>
          </div>)}
        </div>
        <div className="mosi-suggestions" role="group" aria-label="Acciones rápidas">
          {['ayuda','contacto','limpiar'].map(c => <button type="button" key={c} onClick={() => run(c)}>{c}</button>)}
        </div>
        <form className="mosi-form" onSubmit={event => {event.preventDefault();run(value);}}>
          <label htmlFor="mosi-input">mosi ❯</label>
          <input id="mosi-input" ref={input} value={value} placeholder="Comando" onKeyDown={keyboard}
            onChange={event => {cursor.current = 0;setValue(event.target.value);}}
            aria-label="Comando de MOSI" autoComplete="off" autoCapitalize="none" spellCheck={false} enterKeyHint="send" maxLength={120}/>
          <button type="submit" aria-label="Ejecutar comando">↵</button>
        </form>
      </div>
    </dialog>
  </>;
}
