import React from 'react';
export default function ProjectMark({index=0}){
 return <svg className="project-mark" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{index===0?<><circle cx="11" cy="29" r="5"/><circle cx="29" cy="29" r="5"/><path d="m14 25 15-18M26 25 11 7M20 17v4"/><circle cx="20" cy="20" r="1"/></>:index===1?<><path d="m13 33 3-19h8l3 19M11 33h18M15 14h10V9H15zM17 9V6h6v3M19 25h2v8M17 19h6M6 11l5 1M29 12l5-1"/></>:<><path d="m13 9 4-2c1 4 5 4 6 0l4 2 8 7-5 6-4-3v14H14V19l-4 3-5-6z"/><path d="M17 15h6M18 19h4"/></>}</svg>;
}
