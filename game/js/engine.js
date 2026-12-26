'use strict';
/* Hand-rolled WebGL1 engine: vertex-coloured meshes, hemisphere + sun lighting,
   distance fog, and a sky dome whose colours follow the vale's clock. */
const canvas=document.getElementById('gl');
const gl=canvas.getContext('webgl',{antialias:true,
  preserveDrawingBuffer:location.search.includes('shot=')});
function resize(){canvas.width=innerWidth*devicePixelRatio;canvas.height=innerHeight*devicePixelRatio;
  gl.viewport(0,0,canvas.width,canvas.height);}
addEventListener('resize',resize);resize();

const VS=`attribute vec3 p;attribute vec3 n;attribute vec3 c;
uniform mat4 mvp;uniform mat4 model;uniform mediump vec3 camPos;
varying vec3 vc;varying vec3 vn;varying float vd;varying vec3 vw;
void main(){vec4 w=model*vec4(p,1.0);gl_Position=mvp*vec4(p,1.0);
vc=c;vn=normalize(mat3(model[0].xyz,model[1].xyz,model[2].xyz)*n);vd=length(w.xyz-camPos);vw=w.xyz;}`;
const FS=`precision mediump float;varying vec3 vc;varying vec3 vn;varying float vd;varying vec3 vw;
uniform vec3 sunDir;uniform vec3 sunCol;uniform vec3 skyCol;uniform vec3 fogCol;
uniform vec3 camPos;uniform float fogNear;uniform float fogFar;uniform float glow;
void main(){vec3 N=normalize(vn);
float dif=max(dot(N,sunDir),0.0);
vec3 V=normalize(camPos-vw);
vec3 H=normalize(V+sunDir);
float spec=pow(max(dot(N,H),0.0),42.0)*step(0.94,N.y)*0.22;
float rim=pow(1.0-max(dot(N,V),0.0),3.0)*0.10;
vec3 col=vc*(skyCol*(0.42+0.38*N.y)+sunCol*(dif*0.88+0.08));
col+=sunCol*spec+skyCol*rim;
col+=vc*glow;
/* warm cinematic grade: lift shadows toward teal, push saturation */
float lum=dot(col,vec3(0.299,0.587,0.114));
col=mix(vec3(lum),col,1.20);
col=col*1.05+vec3(0.016,0.007,0.0);
float f=smoothstep(fogNear,fogFar,vd);
gl_FragColor=vec4(mix(col,fogCol,f),1.0);}`;
function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(s);return s;}
const prog=gl.createProgram();
gl.attachShader(prog,shader(gl.VERTEX_SHADER,VS));
gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,FS));
gl.linkProgram(prog);gl.useProgram(prog);
const LOC={};for(const n of['mvp','model','sunDir','sunCol','skyCol','fogCol','camPos','fogNear','fogFar','glow'])
  LOC[n]=gl.getUniformLocation(prog,n);
const ATTR={p:gl.getAttribLocation(prog,'p'),n:gl.getAttribLocation(prog,'n'),c:gl.getAttribLocation(prog,'c')};

/* --- tiny mat4 --- */
const M4={
 ident:()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],
 mul(a,b){const o=new Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   o[j*4+i]=a[i]*b[j*4]+a[4+i]*b[j*4+1]+a[8+i]*b[j*4+2]+a[12+i]*b[j*4+3];}return o;},
 persp(fov,asp,near,far){const f=1/Math.tan(fov/2),o=new Array(16).fill(0);
   o[0]=f/asp;o[5]=f;o[10]=(far+near)/(near-far);o[11]=-1;o[14]=2*far*near/(near-far);return o;},
 look(e,c,up){const z=norm3(sub3(e,c)),x=norm3(cross3(up,z)),y=cross3(z,x);
   return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,
     -dot3(x,e),-dot3(y,e),-dot3(z,e),1];},
 trs(x,y,z,ry=0,sx=1,sy=sx,sz=sx,rx=0,rz=0){
   const cy=Math.cos(ry),sy2=Math.sin(ry),cx=Math.cos(rx),sx2=Math.sin(rx),
         cz=Math.cos(rz),sz2=Math.sin(rz);
   const R=[cy*cz+sy2*sx2*sz2,cx*sz2,-sy2*cz+cy*sx2*sz2,0,
            -cy*sz2+sy2*sx2*cz,cx*cz,sy2*sz2+cy*sx2*cz,0,
            sy2*cx,-sx2,cy*cx,0,0,0,0,1];
   const S=[sx,0,0,0,0,sy,0,0,0,0,sz,0,0,0,0,1];
   const T=[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1];
   return M4.mul(T,M4.mul(R,S));},
};
const sub3=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const cross3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const norm3=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l];};

/* --- mesh builder: push coloured triangles, bake once, draw many --- */
class MeshBuilder{
  constructor(){this.data=[];}
  tri(a,b,c,col){const n=norm3(cross3(sub3(b,a),sub3(c,a)));
    for(const v of[a,b,c])this.data.push(v[0],v[1],v[2],n[0],n[1],n[2],col[0],col[1],col[2]);}
  quad(a,b,c,d,col){this.tri(a,b,c,col);this.tri(a,c,d,col);}
  box(x,y,z,w,h,d,col,ry=0){
    const c=Math.cos(ry),s=Math.sin(ry),P=(dx,dy,dz)=>[x+dx*c+dz*s,y+dy,z-dx*s+dz*c];
    const x0=-w/2,x1=w/2,z0=-d/2,z1=d/2;
    this.quad(P(x0,0,z1),P(x1,0,z1),P(x1,h,z1),P(x0,h,z1),shade(col,0.92));
    this.quad(P(x1,0,z0),P(x0,0,z0),P(x0,h,z0),P(x1,h,z0),shade(col,0.78));
    this.quad(P(x1,0,z1),P(x1,0,z0),P(x1,h,z0),P(x1,h,z1),shade(col,0.85));
    this.quad(P(x0,0,z0),P(x0,0,z1),P(x0,h,z1),P(x0,h,z0),shade(col,0.7));
    this.quad(P(x0,h,z1),P(x1,h,z1),P(x1,h,z0),P(x0,h,z0),shade(col,1.08));
  }
  prism(x,y,z,w,h,d,col,ry=0){ /* roof: ridge along z */
    const c=Math.cos(ry),s=Math.sin(ry),P=(dx,dy,dz)=>[x+dx*c+dz*s,y+dy,z-dx*s+dz*c];
    const a=P(-w/2,0,-d/2),b=P(w/2,0,-d/2),e=P(w/2,0,d/2),f=P(-w/2,0,d/2),
          g=P(0,h,-d/2),k=P(0,h,d/2);
    this.quad(f,e,k,k,shade(col,0.9));this.quad(b,a,g,g,shade(col,0.75));
    this.quad(a,f,k,g,shade(col,1.05));this.quad(e,b,g,k,shade(col,0.82));
  }
  cyl(x,y,z,r0,r1,h,col,seg=9,cap=true){
    for(let i=0;i<seg;i++){const a=i/seg*Math.PI*2,b=(i+1)/seg*Math.PI*2;
      const p=(ang,r,yy)=>[x+Math.cos(ang)*r,y+yy,z+Math.sin(ang)*r];
      this.quad(p(a,r0,0),p(b,r0,0),p(b,r1,h),p(a,r1,h),shade(col,0.82+0.28*Math.cos(a-0.8)));
      if(cap)this.tri([x,y+h,z],p(b,r1,h),p(a,r1,h),shade(col,1.1));}
  }
  cone(x,y,z,r,h,col,seg=8){this.cyl(x,y,z,r,0.01,h,col,seg,false);}
  sphere(x,y,z,r,col,sy=1,seg=9){
    for(let i=0;i<seg;i++)for(let j=0;j<seg/2;j++){
      const a0=i/seg*Math.PI*2,a1=(i+1)/seg*Math.PI*2,
            t0=j/(seg/2)*Math.PI,t1=(j+1)/(seg/2)*Math.PI;
      const P=(a,t)=>[x+Math.cos(a)*Math.sin(t)*r,y+Math.cos(t)*r*sy,z+Math.sin(a)*Math.sin(t)*r];
      this.quad(P(a0,t1),P(a1,t1),P(a1,t0),P(a0,t0),shade(col,0.85+0.25*Math.cos(a0-0.8)));}
  }
  bake(){const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(this.data),gl.STATIC_DRAW);
    return{buf,count:this.data.length/9};}
}
const shade=(c,f)=>[clamp(c[0]*f,0,1),clamp(c[1]*f,0,1),clamp(c[2]*f,0,1)];
const hex=h=>[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255];

/* Unit primitives drawn with a model matrix: actors are built from these. */
function unitMesh(build){const b=new MeshBuilder();build(b);return b.bake();}
const UNIT={
  box:unitMesh(b=>b.box(0,-0.5,0,1,1,1,[1,1,1])),
  cone:unitMesh(b=>b.cone(0,-0.5,0,0.5,1,[1,1,1],10)),
  cyl:unitMesh(b=>b.cyl(0,-0.5,0,0.5,0.5,1,[1,1,1],10)),
  sphere:unitMesh(b=>b.sphere(0,0,0,0.5,[1,1,1],1,10)),
};
let viewProj=M4.ident(), camPos=[0,0,0];
function drawMesh(mesh,model,col=[1,1,1],glow=0){
  gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buf);
  gl.enableVertexAttribArray(ATTR.p);gl.enableVertexAttribArray(ATTR.n);gl.enableVertexAttribArray(ATTR.c);
  gl.vertexAttribPointer(ATTR.p,3,gl.FLOAT,false,36,0);
  gl.vertexAttribPointer(ATTR.n,3,gl.FLOAT,false,36,12);
  gl.vertexAttribPointer(ATTR.c,3,gl.FLOAT,false,36,24);
  gl.uniformMatrix4fv(LOC.mvp,false,M4.mul(viewProj,model));
  gl.uniformMatrix4fv(LOC.model,false,model);
  gl.uniform1f(LOC.glow,glow);
  /* tint rides in the model matrix trick: scale colour via a second draw is costly,
     so unit meshes are white and tinted through the glow-free path below. */
  gl.drawArrays(gl.TRIANGLES,0,mesh.count);
}
/* Tinted unit part: colour is baked by scaling vertex colour through uniform-free
   trick — we instead keep a small cache of pre-tinted unit meshes. */
const tintCache=new Map();
function part(kind,x,y,z,sx,sy,sz,col,ry=0,rx=0,rz=0,glow=0){
  if(!Array.isArray(col)){if(!part._warned){part._warned=1;console.error('bad part colour',kind,col,new Error().stack);}col=[1,0,1];}
  const key=kind+col.map(v=>v.toFixed(2)).join(',');
  let mesh=tintCache.get(key);
  if(!mesh){const b=new MeshBuilder();
    if(kind==='box')b.box(0,-0.5,0,1,1,1,col);
    else if(kind==='cone')b.cone(0,-0.5,0,0.5,1,col,10);
    else if(kind==='cyl')b.cyl(0,-0.5,0,0.5,0.5,1,col,10);
    else b.sphere(0,0,0,0.5,col,1,10);
    mesh=b.bake();tintCache.set(key,mesh);}
  drawMesh(mesh,M4.trs(x,y,z,ry,sx,sy,sz,rx,rz),col,glow);
}

/* Clock: t in [0,1) over a 6-minute day. Returns sky/sun/fog colours. */
function skyAt(t){
  const ang=(t-0.25)*Math.PI*2;                       // sunrise at t=.25
  const sun=[Math.cos(ang)*0.8,Math.sin(ang),0.35];
  const day=clamp(Math.sin(ang)*1.6+0.25,0,1);
  const dusk=clamp(1-Math.abs(Math.sin(ang))*2.6,0,1);
  const mix3=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k)];
  let fog=mix3(hex('#141c38'),hex('#bfe0f2'),day);
  fog=mix3(fog,hex('#ff9e66'),dusk*0.68);
  const sunCol=mix3(hex('#33415e'),hex('#fff2d8'),day);
  const skyCol=mix3(hex('#2a3350'),hex('#cfe6ff'),day);
  return{sun:norm3(sun),day,dusk,fog,sunCol:mix3(sunCol,hex('#ff8f4d'),dusk*0.65),skyCol};
}

/* Gradient sky dome with a sun glow, drawn first with depth writes off.
   Colours ride the same clock as the fog, so dawn/dusk/night all match. */
const skyProg=gl.createProgram();
gl.attachShader(skyProg,shader(gl.VERTEX_SHADER,
 `attribute vec3 p;uniform mat4 mvp;varying vec3 dir;
  void main(){dir=p;vec4 q=mvp*vec4(p,1.0);gl_Position=q.xyww;}`));
gl.attachShader(skyProg,shader(gl.FRAGMENT_SHADER,
 `precision mediump float;varying vec3 dir;
  uniform vec3 top;uniform vec3 horizon;uniform vec3 sunDir;uniform vec3 sunTint;
  void main(){vec3 d=normalize(dir);
  float h=clamp(d.y,0.0,1.0);
  vec3 col=mix(horizon,top,pow(h,0.55));
  float s=max(dot(d,sunDir),0.0);
  col+=sunTint*(pow(s,220.0)*1.5+pow(s,18.0)*0.38+pow(s,4.0)*0.13);
  gl_FragColor=vec4(col,1.0);}`));
gl.linkProgram(skyProg);
const SKYLOC={};for(const n of['mvp','top','horizon','sunDir','sunTint'])
  SKYLOC[n]=gl.getUniformLocation(skyProg,n);
const SKYATTR=gl.getAttribLocation(skyProg,'p');
function drawSkyDome(sky){
  const mix3=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k)];
  let top=mix3(hex('#070d28'),hex('#3574cf'),sky.day);
  top=mix3(top,hex('#46347e'),sky.dusk*0.62);
  let horizon=mix3(hex('#1c2a4a'),hex('#cfe9f7'),sky.day);
  horizon=mix3(horizon,hex('#ff9e5e'),sky.dusk*0.85);
  gl.useProgram(skyProg);
  gl.disable(gl.DEPTH_TEST);gl.depthMask(false);
  gl.bindBuffer(gl.ARRAY_BUFFER,UNIT.sphere.buf);
  gl.enableVertexAttribArray(SKYATTR);
  gl.vertexAttribPointer(SKYATTR,3,gl.FLOAT,false,36,0);
  gl.uniformMatrix4fv(SKYLOC.mvp,false,
    M4.mul(viewProj,M4.trs(camPos[0],camPos[1],camPos[2],0,3200)));
  gl.uniform3fv(SKYLOC.top,top);gl.uniform3fv(SKYLOC.horizon,horizon);
  gl.uniform3fv(SKYLOC.sunDir,sky.sun);
  gl.uniform3fv(SKYLOC.sunTint,mix3(hex('#aFC4ff'),hex('#ffd9a0'),Math.max(sky.day,sky.dusk)));
  gl.drawArrays(gl.TRIANGLES,0,UNIT.sphere.count);
  gl.depthMask(true);gl.enable(gl.DEPTH_TEST);
  gl.useProgram(prog);
}
