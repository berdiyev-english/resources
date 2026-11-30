import { useEffect, useState, type ReactNode } from 'react';

export default function LaunchSplash({children,loading}:{children:ReactNode;loading:boolean}){
 const [minimumElapsed,setMinimumElapsed]=useState(()=>performance.now()-((window as Window&{__bematBootAt?:number}).__bematBootAt??performance.now())>=1200);
 useEffect(()=>{document.getElementById('bemat-static-splash')?.remove();const started=(window as Window&{__bematBootAt?:number}).__bematBootAt??performance.now();const timer=window.setTimeout(()=>setMinimumElapsed(true),Math.max(0,1200-(performance.now()-started)));return()=>clearTimeout(timer);},[]);
 const visible=!minimumElapsed||loading;
 return <><div style={{display:'contents'}} inert={visible||undefined} aria-hidden={visible||undefined}>{children}</div>{visible&&<div className="launch-splash" role="status" aria-live="polite" aria-label="BEMAT загружается"><div className="launch-splash-content"><div className="launch-splash-mascot"><img src="/images/wema-icon.webp" alt="Вема" width={112} height={112} fetchPriority="high"/></div><div className="launch-splash-name">bemat<span>.</span></div><div className="launch-splash-track" aria-hidden="true"><i/></div><p>Загрузка…</p></div></div>}</>;
}
