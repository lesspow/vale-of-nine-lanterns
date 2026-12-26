'use strict';
/* The Vale of Nine Lanterns: one analytic heightfield drives the terrain mesh,
   walking, riding, swimming, the minimap and the parchment map, so the map
   always matches the world under your feet. World spans x,z in [-640,640]. */
const WORLD=640, WATER_Y=2.2;
const fbm=fbmFactory(20261224), fbm2=fbmFactory(77123);

/* Landmarks: name, position, map icon. Every one is built in build.js. */
const PLACES=[
 {id:'village', name:'Bramblewick Village', icon:'🏘', x:-60, z:330},
 {id:'windmill',name:'Tallow Windmill',     icon:'🌬', x:-330,z:120},
 {id:'stones',  name:'The Listening Stones',icon:'🪨', x:250, z:210},
 {id:'dock',    name:'Mothlight Dock',      icon:'⛵', x:330, z:-60},
 {id:'tower',   name:'Pinewatch Tower',     icon:'🗼', x:-380,z:-250},
 {id:'castle',  name:'Castle Emberlyn',     icon:'🏰', x:120, z:-430},
 {id:'falls',   name:'Veilwater Falls',     icon:'💧', x:-140,z:-470},
 {id:'market',  name:'Crossroads Market',   icon:'🎪', x:40,  z:60},
];
const place=id=>PLACES.find(p=>p.id===id);

/* The Lantern Road: a Catmull-Rom route through the landmarks. */
const ROAD_PTS=[[-60,470],[-60,330],[-10,220],[40,60],[120,-90],[150,-260],[120,-430],
  [40,-500],[-140,-470],[-300,-360],[-380,-250],[-390,-40],[-330,120],[-210,240],[-60,330]];
function roadPoint(t){
  const n=ROAD_PTS.length-1,f=clamp(t,0,0.9999)*n,i=Math.floor(f),u=f-i;
  const p0=ROAD_PTS[Math.max(0,i-1)],p1=ROAD_PTS[i],p2=ROAD_PTS[i+1],p3=ROAD_PTS[Math.min(n,i+2)];
  const cr=(a,b,c,d)=>0.5*((2*b)+(-a+c)*u+(2*a-5*b+4*c-d)*u*u+(-a+3*b-3*c+d)*u*u*u);
  return[cr(p0[0],p1[0],p2[0],p3[0]),cr(p0[1],p1[1],p2[1],p3[1])];
}
const ROAD_SAMPLES=[];for(let i=0;i<=420;i++)ROAD_SAMPLES.push(roadPoint(i/420));
function roadDist(x,z){
  let best=1e9;
  for(let i=0;i<ROAD_SAMPLES.length;i+=2){const p=ROAD_SAMPLES[i];
    const d=dist2(x,z,p[0],p[1]);if(d<best)best=d;}
  return Math.sqrt(best);
}

/* Nine lantern shrines, spread so lighting them all means crossing the vale. */
const SHRINES=[[-60,286],[-318,96],[238,196],[318,-84],[-366,-226],[104,-402],
  [-128,-442],[52,84],[430,330]].map((p,i)=>({x:p[0],z:p[1],lit:false,id:i}));

/* Sky rings: eight golden hoops on the mothwing routes. Thread one while
   gliding for coin; they mark the high road between the landmarks. */
const RINGS=[[205,-95,74],[150,-150,72],[128,-352,58],[-140,-430,64],
  [-352,-222,58],[-318,92,52],[252,196,50],[-44,286,46]]
  .map((p,i)=>({x:p[0],z:p[1],dy:p[2],got:false,id:i}));

/* Star shards: seeded scatter, some on rooftops and high rocks. */
const SHARDS=[];{const r=mulberry32(4242);
  for(let i=0;i<30;i++){const a=r()*Math.PI*2,d=60+r()*500;
    SHARDS.push({x:clamp(Math.cos(a)*d,-590,590),z:clamp(Math.sin(a)*d,-590,590),got:false});}}

/* Height: rolling vale, rim mountains, a lake basin east, a river to the falls,
   flattened pads under landmarks, and the road carved gently into the hills. */
function rawHeight(x,z){
  let h=6+fbm(x*0.004+9,z*0.004+4)*26+fbm2(x*0.016,z*0.016)*5;
  const rim=Math.max(Math.abs(x),Math.abs(z));
  h+=smooth((rim-430)/190)*95*(0.65+fbm(x*0.01+3,z*0.01)*0.7);       // rim mountains
  h+=smooth((dist2(x,z,120,-430)**0.5-230)/-160)*26;                  // castle hill
  h+=smooth((dist2(x,z,-380,-250)**0.5-190)/-140)*30;                 // Pinewatch rise
  const lake=Math.sqrt(dist2(x,z,430,-40));
  h=lerp(-7,h,smooth((lake-120)/150));                                // Mothlight Lake
  const river=Math.abs(x-(210+Math.sin(z*0.008)*70));                 // river south of lake
  if(z>-40)h=lerp(Math.min(h,0.5),h,smooth((river-16)/42));
  const falls=Math.sqrt(dist2(x,z,-140,-500));
  h=lerp(-4,h,smooth((falls-55)/90));                                 // falls plunge pool
  return h;
}
const PADS=PLACES.map(p=>({x:p.x,z:p.z,r:p.id==='village'?95:p.id==='castle'?85:58,h:0}));
for(const pad of PADS)pad.h=Math.max(rawHeight(pad.x,pad.z),WATER_Y+3.5);
function baseHeight(x,z){
  let h=rawHeight(x,z);
  for(const pad of PADS){const d=Math.sqrt(dist2(x,z,pad.x,pad.z));
    if(d<pad.r)h=lerp(pad.h,h,smooth((d-pad.r*0.45)/(pad.r*0.55)));}
  return h;
}
/* The road's own smoothed profile, benched into the hills it crosses. */
const ROAD_H=ROAD_SAMPLES.map(p=>Math.max(baseHeight(p[0],p[1]),WATER_Y+1.2));
for(let pass=0;pass<14;pass++)for(let i=1;i<ROAD_H.length-1;i++)
  ROAD_H[i]=(ROAD_H[i-1]+ROAD_H[i]*2+ROAD_H[i+1])/4;
for(let pass=0;pass<40;pass++){ /* cap the grade so the road is always rideable */
  for(let i=1;i<ROAD_H.length;i++)ROAD_H[i]=clamp(ROAD_H[i],ROAD_H[i-1]-1.1,ROAD_H[i-1]+1.1);
  for(let i=ROAD_H.length-2;i>=0;i--)ROAD_H[i]=clamp(ROAD_H[i],ROAD_H[i+1]-1.1,ROAD_H[i+1]+1.1);}
function groundHeight(x,z){
  let h=baseHeight(x,z),best=1e9,bi=0;
  for(let i=0;i<ROAD_SAMPLES.length;i+=2){const p=ROAD_SAMPLES[i];
    const d=dist2(x,z,p[0],p[1]);if(d<best){best=d;bi=i;}}
  const rd=Math.sqrt(best);
  if(rd<30)h=lerp(ROAD_H[bi],h,smooth((rd-6)/24));
  return h;
}
const isWater=(x,z)=>groundHeight(x,z)<WATER_Y-0.4;
function terrainColor(x,z,h,slope){
  const rd=roadDist(x,z),n=fbm2(x*0.05,z*0.05);
  const patch=fbm(x*0.006+21,z*0.006+6);          // broad meadow / forest patches
  const grove=fbm(x*0.011+77,z*0.011+31);         // autumn groves
  let r,g,b;
  if(h<WATER_Y-1.2){r=0.23;g=0.42;b=0.42;}                            // lake bed teal
  else if(h<WATER_Y+0.7){r=0.82;g=0.72;b=0.50;}                       // shore sand
  else if(h>102){r=0.95;g=0.96;b=1.0;}                                 // snow caps
  else if(h>52||slope>0.8){const strata=0.5+0.5*Math.sin(h*0.55+n*3);
    const s=0.32+n*0.13+strata*0.08;r=s*0.98;g=s*0.95;b=s*1.14;}       // violet banded rock
  else{
    const t=clamp((h-6)/36,0,1);
    /* emerald lowland -> pale hilltop, with golden meadows and deep woods */
    r=lerp(0.15,0.36,t);g=lerp(0.38,0.50,t);b=lerp(0.17,0.22,t);
    const meadow=smooth((patch-0.58)/0.22);
    r=lerp(r,0.68,meadow*0.62);g=lerp(g,0.60,meadow*0.46);b=lerp(b,0.20,meadow*0.55);
    const woods=smooth((0.40-patch)/0.2);
    r=lerp(r,0.06,woods*0.58);g=lerp(g,0.28,woods*0.52);b=lerp(b,0.13,woods*0.46);
    const autumn=smooth((grove-0.66)/0.16)*(1-woods);
    r=lerp(r,0.58,autumn*0.45);g=lerp(g,0.34,autumn*0.4);b=lerp(b,0.14,autumn*0.4);
    const grain=fbm2(x*0.09,z*0.09);
    r+=grain*0.05;g+=grain*0.045;b+=grain*0.02;
  }
  if(rd<8.5&&h>WATER_Y){                                              // the Lantern Road
    const edge=smooth((8.5-rd)/2.5),core=smooth((4.6-rd)/2.6);
    r=lerp(r,0.55,edge*0.75);g=lerp(g,0.42,edge*0.75);b=lerp(b,0.27,edge*0.75);
    r=lerp(r,0.78,core*0.85);g=lerp(g,0.63,core*0.85);b=lerp(b,0.41,core*0.85);}
  const vil=Math.sqrt(dist2(x,z,-60,330));
  if(vil<70){const t=smooth((70-vil)/40)*0.45;r=lerp(r,0.62,t);g=lerp(g,0.55,t);b=lerp(b,0.38,t);}
  const mkt=Math.sqrt(dist2(x,z,40,60));
  if(mkt<46){const t=smooth((46-mkt)/26)*0.5;r=lerp(r,0.66,t);g=lerp(g,0.55,t);b=lerp(b,0.36,t);}
  return[r,g,b];
}
