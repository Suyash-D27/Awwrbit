// Low-resolution stable-fluids fallback. Uses the same pressure/advection model,
// with fewer cells and iterations so unsupported GPUs still get moving fluid.
export function createCPUFluidSimulation(canvas, { maskOnly = false } = {}) {
  const ctx=canvas.getContext('2d');
  if(!ctx)return null;
  const mask=document.createElement('canvas'),m=mask.getContext('2d');
  let w,h,width,height,u,v,un,vn,dye,nextDye,pressure,nextPressure,div,curl,pixels;
  const sample=(a,x,y)=>{
    x=Math.max(.5,Math.min(w-1.5,x));y=Math.max(.5,Math.min(h-1.5,y));
    const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,i=iy*w+ix;
    return (a[i]*(1-fx)+a[i+1]*fx)*(1-fy)+(a[i+w]*(1-fx)+a[i+w+1]*fx)*fy;
  };
  const project=()=>{
    pressure.fill(0);nextPressure.fill(0);
    for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
      const i=y*w+x;div[i]=.5*(u[i+1]-u[i-1]+v[i+w]-v[i-w]);
    }
    for(let n=0;n<14;n++){
      for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
        const i=y*w+x;nextPressure[i]=(pressure[i-1]+pressure[i+1]+pressure[i-w]+pressure[i+w]-div[i])*.25;
      }
      [pressure,nextPressure]=[nextPressure,pressure];
    }
    for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
      const i=y*w+x;u[i]-=.5*(pressure[i+1]-pressure[i-1]);v[i]-=.5*(pressure[i+w]-pressure[i-w]);
    }
    for(let x=0;x<w;x++){u[x]=v[x]=u[(h-1)*w+x]=v[(h-1)*w+x]=0;}
    for(let y=0;y<h;y++){u[y*w]=v[y*w]=u[y*w+w-1]=v[y*w+w-1]=0;}
  };
  const clear=()=>{
    for(const a of [u,v,un,vn,dye,nextDye,pressure,nextPressure,div,curl])a?.fill(0);
    ctx.clearRect(0,0,canvas.width,canvas.height);
  };
  return {
    resize(cw,ch,dpr){
      width=cw;height=ch;canvas.width=Math.round(cw*dpr);canvas.height=Math.round(ch*dpr);
      const scale=144/Math.max(cw,ch);w=Math.max(24,Math.round(cw*scale));h=Math.max(24,Math.round(ch*scale));
      [u,v,un,vn,dye,nextDye,pressure,nextPressure,div,curl]=Array.from({length:10},()=>new Float32Array(w*h));
      mask.width=w;mask.height=h;pixels=m.createImageData(w,h);clear();
    },
    step(dt,stroke,source,fade){
      const damp=Math.exp(-dt*2);
      for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
        const i=y*w+x,bx=x-dt*u[i],by=y-dt*v[i];un[i]=sample(u,bx,by)*damp;vn[i]=sample(v,bx,by)*damp;
      }
      [u,un]=[un,u];[v,vn]=[vn,v];
      if(stroke){
        const dx=stroke.x-stroke.px,dy=stroke.y-stroke.py,len=dx*dx+dy*dy;
        const radius=60*(.8+Math.min(1,Math.hypot(dx,dy)/40)*.3);
        for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
          const px=x/w*width,py=y/h*height;
          const t=Math.max(0,Math.min(1,((px-stroke.px)*dx+(py-stroke.py)*dy)/Math.max(.001,len)));
          const d=(px-stroke.px-t*dx)**2+(py-stroke.py-t*dy)**2;
          const weight=Math.exp(-d/(radius*radius)*3),i=y*w+x;
          u[i]=Math.max(-140,Math.min(140,u[i]+dx*w/width*8*weight));
          v[i]=Math.max(-140,Math.min(140,v[i]+dy*h/height*8*weight));dye[i]=Math.min(1.6,dye[i]+.5*weight);
        }
      }
      for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
        const i=y*w+x;curl[i]=.5*(v[i+1]-v[i-1]-u[i+w]+u[i-w]);
      }
      for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
        const i=y*w+x,nx=Math.abs(curl[i+1])-Math.abs(curl[i-1]),ny=Math.abs(curl[i+w])-Math.abs(curl[i-w]);
        const len=Math.hypot(nx,ny)+.0001;u[i]+=dt*8*ny/len*curl[i];v[i]-=dt*8*nx/len*curl[i];
      }
      project();
      for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
        const i=y*w+x;nextDye[i]=sample(dye,x-dt*u[i],y-dt*v[i])*Math.exp(-dt*2.4);
      }
      [dye,nextDye]=[nextDye,dye];
      for(let i=0;i<dye.length;i++){
        const a=Math.max(0,Math.min(1,(dye[i]*fade-.19)/.1));pixels.data[i*4+3]=Math.round(a*a*(3-2*a)*255);
      }
      m.putImageData(pixels,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
      ctx.globalCompositeOperation='source-over';ctx.drawImage(mask,0,0,canvas.width,canvas.height);
      if(!maskOnly){ctx.globalCompositeOperation='source-in';ctx.drawImage(source,0,0,canvas.width,canvas.height);}
      ctx.globalCompositeOperation='source-over';
    },clear,destroy(){clear();mask.width=mask.height=0;},
  };
}
