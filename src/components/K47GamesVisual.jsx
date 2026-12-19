import React from 'react';
import { gamesProject } from '../data/site';
import './games-feature.css';

export default function K47GamesVisual() {
  return <div className="k47-games-visual" aria-hidden="true">
    <div className="k47-games-visual-label"><span>PERSONAL PORTABLE ARCADE</span><span>K47 / WEB</span></div>
    <div className="k47-portable">
      <span className="k47-portable-dpad" />
      <div className="k47-portable-screen">
        <img src={gamesProject.image} alt="" width="960" height="202" loading="lazy" decoding="async" />
        <span>BIBLIOTECA · FAVORITOS · PLAY</span>
      </div>
      <span className="k47-portable-buttons"><i/><i/><i/><i/></span>
    </div>
    <div className="k47-games-visual-footer"><span>DESARROLLADO POR K47SUM070</span><span>EDICIÓN BETA</span></div>
  </div>;
}
