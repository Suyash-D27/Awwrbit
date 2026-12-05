import { useEffect, useRef, useState } from 'react';
import { createFluidSimulation } from './FluidSimulation';
import { createCPUFluidSimulation } from './CPUFluidSimulation';
import './LightReveal.css';
import { useThemeMirror } from './useThemeMirror';

const IDLE_MS = 950;
const LEAVE_MS = 300;
const IDLE_DELAY = 120;
// Presentation resolution only. The solver's velocity/dye grids and all motion
// settings stay unchanged; do not read back a full high-DPI screen for a CSS mask.
const MASK_MAX_EDGE = 768;

function RevealCanvas({ layerRef }) {
  const hostRef=useRef(null);
  useEffect(()=>{
    const makeCanvas=()=>{
      const element=document.createElement('canvas');element.className='light-reveal';element.setAttribute('aria-hidden','true');return element;
    };
    let canvas=makeCanvas();
    let fluid=createFluidSimulation(canvas,{maskOnly:true});
    if(!fluid){canvas=makeCanvas();fluid=createCPUFluidSimulation(canvas,{maskOnly:true});}
    if(!fluid)return;
    hostRef.current.appendChild(canvas);
    const layer=layerRef.current;
    // Publish in the simulation frame: asynchronous canvas encoding is scheduled
    // as idle work in browsers and can leave the visible mask hundreds of ms behind.
    const resetMask=()=>{
      layer.revealActive=false;
      layer.style.maskImage='';
    };
    const updateMask=()=>{
      layer.revealActive=true;
      layer.syncRevealFrame?.();
      layer.style.maskImage='linear-gradient(black, black), url('+canvas.toDataURL()+')';
      layer.style.maskSize='100% 100%, '+innerWidth+'px '+innerHeight+'px';
      layer.style.maskPosition='0 0, '+scrollX+'px '+scrollY+'px';
    };
    const scrollMask=()=>{layerRef.current.style.maskPosition='0 0, '+scrollX+'px '+scrollY+'px';};
    window.addEventListener('scroll',scrollMask,{passive:true});
    let frame=0,lastFrame=0,lastMove=-Infinity,leftAt=null,resizeTimer;
    let pending=null,previous=null,disposed=false;
    const resize=()=>{resetMask();fluid.resize(innerWidth,innerHeight,Math.min(devicePixelRatio||1,2,MASK_MAX_EDGE/Math.max(innerWidth,innerHeight)));pending=null;previous=null;};
    const stop=()=>{cancelAnimationFrame(frame);frame=0;lastFrame=0;pending=null;previous=null;fluid.clear();resetMask();};
    const draw=now=>{
      frame=0;
      if(disposed || document.hidden)return;
      const age=now-lastMove;
      const decay=Math.max(0,1-Math.max(0,age-IDLE_DELAY)/(IDLE_MS-IDLE_DELAY));
      const fade=decay*(leftAt===null?1:Math.max(0,1-(now-leftAt)/LEAVE_MS));
      if(fade<=0){stop();return;}
      const source=document.querySelector('.site-shell > .site-background');
      if(source?.width && source?.height){
        fluid.step(Math.min(1/30,Math.max(1/240,(now-(lastFrame||now-16.67))/1000)),pending,source,fade);
        pending=null;updateMask();
      }
      lastFrame=now;frame=requestAnimationFrame(draw);
    };
    const move=e=>{
      if(disposed || e.pointerType==='touch' || document.hidden)return;
      if(previous && previous.x===e.clientX && previous.y===e.clientY)return;
      const now=performance.now();
      if(now-lastMove>IDLE_MS || leftAt!==null)previous=null;
      const start=pending?{x:pending.px,y:pending.py}:previous;
      // Coalesce pointer events into one continuous impulse each frame.
      pending={x:e.clientX,y:e.clientY,px:start?.x??e.clientX,py:start?.y??e.clientY};
      previous={x:e.clientX,y:e.clientY};lastMove=now;leftAt=null;
      // Paint promptly even when a busy/throttled frame has not consumed the pointer.
      // The fluid still uses the same bounded time step and coalesced stroke.
      if (!lastFrame || now-lastFrame>32) {
        cancelAnimationFrame(frame);draw(now);
      } else if(!frame)frame=requestAnimationFrame(draw);
    };
    const leave=()=>{leftAt=performance.now();pending=null;};
    const visibility=()=>{stop();lastMove=-Infinity;};
    const onResize=()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(resize,120);};
    const contextLost=e=>{
      e.preventDefault();cancelAnimationFrame(frame);frame=0;
      canvas.removeEventListener('webglcontextlost',contextLost);fluid.destroy();
      const replacement=makeCanvas();canvas.replaceWith(replacement);canvas=replacement;
      fluid=createCPUFluidSimulation(canvas,{maskOnly:true});
      if(!fluid){disposed=true;return;}
      resize();lastMove=-Infinity;
    };
    resize();
    window.addEventListener('pointermove',move,{passive:true});
    document.documentElement.addEventListener('pointerleave',leave);
    window.addEventListener('blur',leave);window.addEventListener('resize',onResize);
    document.addEventListener('visibilitychange',visibility);canvas.addEventListener('webglcontextlost',contextLost);
    return ()=>{
      disposed=true;cancelAnimationFrame(frame);clearTimeout(resizeTimer);
      resetMask();window.removeEventListener('scroll',scrollMask);
      window.removeEventListener('pointermove',move);document.documentElement.removeEventListener('pointerleave',leave);
      window.removeEventListener('blur',leave);window.removeEventListener('resize',onResize);
      document.removeEventListener('visibilitychange',visibility);
      canvas.removeEventListener('webglcontextlost',contextLost);fluid?.destroy();canvas.remove();
    };
  },[]);
  return <div className="light-reveal-host" aria-hidden="true" ref={hostRef} />;
}

export default function LightReveal({ theme, children }) {
  const layerRef=useRef(null);
  const mirrorRef=useRef(null);
  const [allowed,setAllowed]=useState(false);
  useEffect(()=>{
    if(theme!=='light'){setAllowed(false);return;}
    const hover=matchMedia('(hover: hover) and (pointer: fine)');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const update=()=>setAllowed(hover.matches && !reduced.matches);
    update();hover.addEventListener('change',update);reduced.addEventListener('change',update);
    return ()=>{hover.removeEventListener('change',update);reduced.removeEventListener('change',update);};
  },[theme]);
  const enabled=theme==='light' && allowed;
  useThemeMirror(layerRef,mirrorRef,enabled);
  return <div className="theme-root">
    <div ref={layerRef} className="theme-layer theme-layer--live" data-theme={theme}>{children}</div>
    {enabled && <div ref={mirrorRef} className="theme-layer theme-layer--mirror" data-theme="dark" aria-hidden="true" inert={true} />}
    {enabled && <RevealCanvas layerRef={layerRef} />}
  </div>;
}
