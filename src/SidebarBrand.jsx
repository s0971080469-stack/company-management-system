import React, { useId } from "react";
import "./SidebarBrand.css";

// Approved proposal 03. Shared by the live sidebar and isolated design previews.
export default function SidebarBrand({ paused = false }) {
  const id = `bio-orbit-${useId().replace(/:/g, "")}`;
  return <span className="sidebar-brand-orbit" data-paused={paused ? "true" : undefined} aria-hidden="true">
    <svg viewBox="0 0 96 96" focusable="false">
      <defs>
        <linearGradient id={`${id}-canopy`} x1="0" y1="0" x2=".6" y2="1"><stop stopColor="#79C986"/><stop offset="1" stopColor="#26764A"/></linearGradient>
        <radialGradient id={`${id}-aura`}><stop stopColor="#8FEF9B" stopOpacity=".45"/><stop offset=".6" stopColor="#66CE7F" stopOpacity=".2"/><stop offset="1" stopColor="#66CE7F" stopOpacity="0"/></radialGradient>
      </defs>
      <circle className="bio-aura" cx="48" cy="43" r="41" fill={`url(#${id}-aura)`}/>
      <circle cx="48" cy="48" r="44" fill="none" stroke="#76DFBE" strokeOpacity=".13" strokeWidth="1"/>
      <g className="bio-orbit-back"><ellipse cx="48" cy="48" rx="42" ry="29" transform="rotate(40 48 48)" fill="none" stroke="#78BFAB" strokeOpacity=".5" strokeWidth="1.4"/><circle cx="80.2" cy="75" r="5" fill="#91E5B2" opacity=".13"/><circle cx="80.2" cy="75" r="2.4" fill="#C6F5D5"/></g>
      <ellipse cx="48" cy="84" rx="22" ry="3.5" fill="#77BD70" opacity=".15"/>
      <ellipse cx="48" cy="84" rx="27" ry="6" fill="#60DAA6" fillOpacity=".04" stroke="#6FCDA9" strokeOpacity=".4" strokeWidth="1"/>
      <ellipse className="bio-platform" cx="48" cy="84" rx="27" ry="6" pathLength="100" fill="none" stroke="#BEFFE1" strokeWidth="1.5" strokeLinecap="round"/>
      <ellipse className="bio-ripple" cx="48" cy="84" rx="18" ry="4" fill="none" stroke="#95DE9E" strokeWidth="1"/>
      <g transform="translate(5 5) scale(.89)"><g className="bio-canopy">
        <path d="M29 61C16 61 11 52 16 43 11 32 19 23 29 24 29 12 43 9 50 16 60 9 73 18 71 29 83 30 86 43 78 49 79 61 65 67 57 61 48 68 38 66 29 61Z" fill={`url(#${id}-canopy)`} stroke="#95D697" strokeWidth="1.3"/>
        <path d="M25 40c-2-13 10-20 20-14-1 11-9 18-20 14Z" fill="#ADE2A0" opacity=".48"/>
        <path d="M54 29c8-7 17-1 17 9-9 5-16 0-17-9Z" fill="#BAEA9A" opacity=".5"/>
        <path d="M48 80V37m0 20L32 44m16 9 15-12m-15 4 8-13" fill="none" stroke="#DBF3BD" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"/>
        <path className="bio-sap" pathLength="100" d="M48 80V57L32 44" fill="none" stroke="#F0FFD9" strokeWidth="2.5" strokeLinecap="round"/>
        <path className="bio-sap bio-branch-right" pathLength="100" d="M48 80V53L63 41" fill="none" stroke="#F0FFD9" strokeWidth="2.5" strokeLinecap="round"/>
        <g className="bio-leaf bio-left"><path d="M32 44c-10 0-12-7-11-12 9-1 14 3 11 12Z" fill="#86CE8D"/></g>
        <g className="bio-leaf bio-right"><path className="bio-leaf-glow" d="M63 41c-1-10 5-15 12-15 2 9-2 16-12 15Z" fill="#BBECA3"/></g>
        <g className="bio-leaf bio-crown"><path className="bio-leaf-glow bio-second" d="M48 37c-8-5-8-14-2-20 8 5 10 13 2 20Z" fill="#9DE7AA"/></g>
        <path d="m48 77-11 6m11-6 11 6" fill="none" stroke="#DBF3BD" strokeWidth="2.5" strokeLinecap="round"/>
      </g></g>
      <g className="bio-orbit-front"><ellipse cx="48" cy="48" rx="43" ry="25" transform="rotate(-30 48 48)" fill="none" stroke="#7CEAC8" strokeOpacity=".66" strokeWidth="1.6"/><circle cx="85.2" cy="26.5" r="6" fill="#84F3CF" opacity=".14"/><circle cx="85.2" cy="26.5" r="3" fill="#C7FFED"/><circle cx="85.2" cy="26.5" r="1.2" fill="#FFFFFF"/></g>
    </svg>
  </span>;
}
