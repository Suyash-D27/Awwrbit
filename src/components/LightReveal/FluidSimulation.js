// Stable-fluids solver: velocity advection, vorticity confinement, pressure
// projection and dye transport. Method: NVIDIA GPU Gems chapter 38 / Stam.
export const FLUID_SETTINGS = {
  resolution: 256, dyeResolution: 768, radius: 60, force: 8,
  curl: 8, pressureIterations: 20, velocityDamping: 2.0, dyeDissipation: 2.4,
};

export function createFluidSimulation(canvas, { maskOnly = false } = {}) {
  const gl = canvas.getContext('webgl2', { alpha:true, antialias:false, premultipliedAlpha:false, depth:false });
  if (!gl) return null;
  let program;
  const shaders=[], targets=[];
  const destroy=()=>{
    targets.forEach(t=>{gl.deleteTexture(t.texture);gl.deleteFramebuffer(t.framebuffer);});targets.length=0;
    shaders.forEach(s=>gl.deleteShader(s));if(program)gl.deleteProgram(program);
  };
  try {
    if (!gl.getExtension('EXT_color_buffer_float')) { destroy(); return null; }
    const compile=(type,source)=>{
      const shader=gl.createShader(type);shaders.push(shader);gl.shaderSource(shader,source);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(shader));
      return shader;
    };
    program=gl.createProgram();
    gl.attachShader(program,compile(gl.VERTEX_SHADER,`#version 300 es
      precision highp float;
      out vec2 uv;
      void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));uv=p;gl_Position=vec4(p*2.-1.,0.,1.);}`));
    gl.attachShader(program,compile(gl.FRAGMENT_SHADER,`#version 300 es
      precision highp float;
      in vec2 uv; out vec4 result;
      uniform sampler2D field, other, scene;
      uniform int mode;
      uniform vec2 grid, viewport, point, impulse, previous;
      uniform float dt, radius, amount, fade;
      void main(){
        vec2 e=1./grid; vec4 c=texture(field,uv);
        vec4 l=texture(field,uv-vec2(e.x,0.)),r=texture(field,uv+vec2(e.x,0.));
        vec4 b=texture(field,uv-vec2(0.,e.y)),t=texture(field,uv+vec2(0.,e.y));
        result=vec4(0.);
        if(mode==0 || mode==8){
          vec2 back=clamp(uv-dt*texture(other,uv).xy/grid,vec2(0.),vec2(1.));
          result=texture(field,back)*exp(-dt*(mode==0?${FLUID_SETTINGS.velocityDamping.toFixed(2)}:${FLUID_SETTINGS.dyeDissipation.toFixed(2)}));
        }else if(mode==1){
          float cl=abs(texture(other,uv-vec2(e.x,0.)).x),cr=abs(texture(other,uv+vec2(e.x,0.)).x);
          float cb=abs(texture(other,uv-vec2(0.,e.y)).x),ct=abs(texture(other,uv+vec2(0.,e.y)).x);
          vec2 n=vec2(cr-cl,ct-cb);n/=length(n)+.0001;
          vec2 force=vec2(n.y,-n.x)*texture(other,uv).x*${FLUID_SETTINGS.curl.toFixed(1)};
          result=vec4(clamp(c.xy+dt*force,vec2(-220.),vec2(220.)),0.,1.);
        }else if(mode==2){result.x=.5*(r.y-l.y-t.x+b.x);
        }else if(mode==3){
          if(uv.x<e.x)l.x=-c.x;if(uv.x>1.-e.x)r.x=-c.x;
          if(uv.y<e.y)b.y=-c.y;if(uv.y>1.-e.y)t.y=-c.y;
          result.x=.5*(r.x-l.x+t.y-b.y);
        }else if(mode==4){result.x=(l.x+r.x+b.x+t.x-texture(other,uv).x)*.25;
        }else if(mode==5){
          vec2 velocity=texture(other,uv).xy-.5*vec2(r.x-l.x,t.x-b.x);
          if(uv.x<e.x || uv.x>1.-e.x)velocity.x=0.;
          if(uv.y<e.y || uv.y>1.-e.y)velocity.y=0.;
          result=vec4(velocity,0.,1.);
        }else if(mode==6 || mode==7){
          // Continuous input deposition avoids dotted splats on fast strokes.
          vec2 p=uv*viewport,a=previous*viewport,z=point*viewport,segment=z-a;
          float h=clamp(dot(p-a,segment)/max(dot(segment,segment),.001),0.,1.);
          vec2 d=p-mix(a,z,h);float weight=exp(-dot(d,d)/(radius*radius)*3.);
          result=mode==6?vec4(clamp(c.xy+impulse*weight,vec2(-220.),vec2(220.)),0.,1.):vec4(min(1.6,c.x+amount*weight),0.,0.,1.);
        }else if(mode==9){
          float density=c.x*fade;
          float edge=max(.008,fwidth(density)*1.4);
          float mask=smoothstep(.24-edge,.24+edge,density);
          vec3 cosmic=texture(scene,vec2(uv.x,1.-uv.y)).rgb;
          float fold=clamp(length(vec2(r.x-l.x,t.x-b.x))*1.5,0.,1.);
          cosmic+=vec3(.025,.10,.24)*fold;
          result=vec4(${maskOnly ? "vec3(1.)" : "cosmic"},mask);
        }
      }`));
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const names=['field','other','scene','mode','grid','viewport','point','impulse','previous','dt','radius','amount','fade'];
    const u=Object.fromEntries(names.map(n=>[n,gl.getUniformLocation(program,n)]));
    gl.uniform1i(u.field,0);gl.uniform1i(u.other,1);gl.uniform1i(u.scene,2);
    const texture=(w,h,float=true)=>{
      const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D,0,float?gl.RGBA16F:gl.RGBA,w,h,0,gl.RGBA,float?gl.HALF_FLOAT:gl.UNSIGNED_BYTE,null);
      const framebuffer=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0);
      const target={texture,framebuffer,w,h};targets.push(target);
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw new Error('Fluid target unavailable');
      return target;
    };
    let velocity,dye,pressure,curl,divergence,background,gw,gh,cssWidth,cssHeight;
    const pair=(w,h)=>({read:texture(w,h),write:texture(w,h),swap(){[this.read,this.write]=[this.write,this.read];}});
    const bind=(unit,t)=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t.texture);};
    const pass=(mode,target,field,other=field)=>{
      gl.uniform1i(u.mode,mode);bind(0,field);bind(1,other);
      gl.bindFramebuffer(gl.FRAMEBUFFER,target?.framebuffer??null);
      gl.viewport(0,0,target?.w??canvas.width,target?.h??canvas.height);gl.drawArrays(gl.TRIANGLES,0,3);
    };
    const clear=()=>{
      gl.clearColor(0,0,0,0);
      for(const t of targets){gl.bindFramebuffer(gl.FRAMEBUFFER,t.framebuffer);gl.clear(gl.COLOR_BUFFER_BIT);}
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.clear(gl.COLOR_BUFFER_BIT);
    };
    return {
      resize(width,height,dpr){
        cssWidth=width;cssHeight=height;canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
        targets.forEach(t=>{gl.deleteTexture(t.texture);gl.deleteFramebuffer(t.framebuffer);});targets.length=0;
        const scale=FLUID_SETTINGS.resolution/Math.max(width,height);
        gw=Math.max(32,Math.round(width*scale));gh=Math.max(32,Math.round(height*scale));
        const ds=FLUID_SETTINGS.dyeResolution/Math.max(width,height);
        velocity=pair(gw,gh);pressure=pair(gw,gh);curl=texture(gw,gh);divergence=texture(gw,gh);
        dye=pair(Math.max(32,Math.round(width*ds)),Math.max(32,Math.round(height*ds)));background=texture(1,1,false);
        gl.uniform2f(u.grid,gw,gh);gl.uniform2f(u.viewport,width,height);clear();
      },
      step(dt,stroke,source,fade){
        gl.useProgram(program);gl.uniform1f(u.dt,dt);bind(2,background);
        pass(0,velocity.write,velocity.read);velocity.swap();
        if(stroke){
          const dx=stroke.x-stroke.px,dy=stroke.y-stroke.py;
          gl.uniform2f(u.point,stroke.x/cssWidth,1-stroke.y/cssHeight);
          gl.uniform2f(u.previous,stroke.px/cssWidth,1-stroke.py/cssHeight);
          gl.uniform2f(u.impulse,dx*gw/cssWidth*FLUID_SETTINGS.force,-dy*gh/cssHeight*FLUID_SETTINGS.force);
          gl.uniform1f(u.radius,FLUID_SETTINGS.radius*(.8+Math.min(1,Math.hypot(dx,dy)/40)*.3));gl.uniform1f(u.amount,.5);
          pass(6,velocity.write,velocity.read);velocity.swap();pass(7,dye.write,dye.read);dye.swap();
        }
        pass(2,curl,velocity.read);pass(1,velocity.write,velocity.read,curl);velocity.swap();pass(3,divergence,velocity.read);
        gl.bindFramebuffer(gl.FRAMEBUFFER,pressure.read.framebuffer);gl.clear(gl.COLOR_BUFFER_BIT);
        for(let i=0;i<FLUID_SETTINGS.pressureIterations;i++){pass(4,pressure.write,pressure.read,divergence);pressure.swap();}
        pass(5,velocity.write,pressure.read,velocity.read);velocity.swap();pass(8,dye.write,dye.read,velocity.read);dye.swap();
        if(!maskOnly){bind(2,background);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);}
        gl.uniform1f(u.fade,fade);pass(9,null,dye.read);
      },clear,destroy,
    };
  } catch { destroy(); return null; }
}
