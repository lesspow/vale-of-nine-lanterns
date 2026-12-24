'use strict';
/* Deterministic seeded random + small math helpers shared by every system. */
function mulberry32(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;
  let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;
  return((t^t>>>14)>>>0)/4294967296;};}
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const dist2=(x1,z1,x2,z2)=>{const dx=x2-x1,dz=z2-z1;return dx*dx+dz*dz;};
const angDiff=a=>{while(a>Math.PI)a-=Math.PI*2;while(a<-Math.PI)a+=Math.PI*2;return a;};
/* Value noise with smooth interpolation: the vale is the same on every visit. */
function makeNoise(seed){
  const rand=mulberry32(seed),grid=new Float32Array(256*256);
  for(let i=0;i<grid.length;i++)grid[i]=rand();
  const at=(x,y)=>grid[((y&255)<<8)|(x&255)];
  return function(x,y){
    const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi;
    const u=smooth(xf),v=smooth(yf);
    return lerp(lerp(at(xi,yi),at(xi+1,yi),u),lerp(at(xi,yi+1),at(xi+1,yi+1),u),v);
  };
}
const fbmFactory=seed=>{const n=makeNoise(seed);return(x,y)=>
  n(x,y)*0.55+n(x*2.13+7,y*2.13+3)*0.28+n(x*4.7+13,y*4.7+9)*0.17;};
