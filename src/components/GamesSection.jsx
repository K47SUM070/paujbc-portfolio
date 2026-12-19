import React from 'react';
import Snake from './Snake';
import ExternalLink from './ExternalLink';
import K47GamesVisual from './K47GamesVisual';
import { gamesProject } from '../data/site';
export default function GamesSection() {
 return <section className="section games-section" id="juegos" aria-labelledby="games-title"><div className="shell"><div className="games-heading"><div><p className="eyebrow">02 / PAUJBC ARCADE</p><h2 id="games-title">Un recreo entre proyectos.</h2></div><p>Un arcade propio, clásicos y nuevas ideas en desarrollo.</p></div>
   <article className="k47-games-feature" aria-labelledby="k47-games-title">
     <div className="k47-games-feature-copy">
       <p className="k47-games-kicker"><span/> PROYECTO PROPIO / BETA</p>
       <h3 id="k47-games-title">k47sum070 <em>Games.</em></h3>
       <p>Tu próxima partida tiene su espacio.</p>
       <p>Un arcade personal con identidad retrofuturista. Explorá la biblioteca, armá tus favoritos y conocé lo que estamos construyendo.</p>
       <ul className="k47-games-tags" aria-label="Características del proyecto"><li>Biblioteca</li><li>Favoritos</li><li>PWA</li></ul>
       <div className="k47-games-actions"><ExternalLink className="button button-primary" href={gamesProject.links[0].href}>Entrar a k47sum070 Games</ExternalLink><a href={`#${gamesProject.id}`}>Ver el proyecto ↓</a></div>
       <small>Versión beta · abre en su propio sitio</small>
     </div>
     <K47GamesVisual/>
   </article>
   <div className="games-layout"><Snake/><div className="games-catalog"><article className="game-card game-card--available"><div className="game-card-top"><span>ENLACE EXTERNO</span><span>01 / WEB</span></div><div className="game-card-art" aria-hidden="true">HIT &amp; RUN<span>SPRINGFIELD / WEB EDITION</span></div><h3>The Simpsons: Hit &amp; Run</h3><p>Acceso a la versión web alojada por su desarrollador. Se abre fuera del portafolio.</p><ExternalLink href="https://shar-wasm.cjoseph.workers.dev/?skipmovie">Abrir juego externo</ExternalLink><small>Proyecto de terceros · enlace compartido, no desarrollo propio.</small></article><article className="game-card"><div className="game-card-top"><span>PRÓXIMAMENTE / <span lang="en">COMING SOON</span></span><span>02</span></div><div className="game-card-art game-card-art--own" aria-hidden="true">K47<span>UN NUEVO JUEGO / EN DESARROLLO</span></div><h3>Próximo juego de k47sum070</h3><p>Un nuevo proyecto propio está tomando forma. Su presentación llegará a este espacio.</p><span className="game-pending">En desarrollo · sin fecha anunciada</span></article><article className="game-card game-card--wide"><div className="game-card-top"><span>PRÓXIMAMENTE / <span lang="en">COMING SOON</span></span><span>03 / ARCHIVO</span></div><div><h3>Max Payne 1 · Matrix &amp; Hitman mods</h3><p>Espacio reservado para presentar el material de estos mods. Detalles y disponibilidad por confirmar.</p><span className="game-pending">Próximamente · material en preparación</span></div></article></div></div></div></section>;
}
