'use strict';
/* Builds the static vale once: terrain, water, forest, village, castle, windmill,
   stone circle, dock, market, falls, road lanterns and the nine shrines. */
const C={trunk:hex('#6b4630'),pine:hex('#2e6b3e'),pine2:hex('#3d8550'),leaf:hex('#5da24a'),
  wall:hex('#f2e3c2'),wall2:hex('#e8d3ae'),roof:hex('#b5523c'),roof2:hex('#7a4a8c'),
  stone:hex('#9aa0ad'),stoneD:hex('#6e7484'),wood:hex('#8a5f3a'),woodD:hex('#5f3f26'),
  gold:hex('#ffc94d'),red:hex('#c23b4e'),teal:hex('#2e8c8c'),cream:hex('#fff3d6')};

function buildTerrain(){
  const b=new MeshBuilder(),N=235,step=WORLD*2/N,H=[];
  for(let j=0;j<=N;j++){H.push([]);for(let i=0;i<=N;i++)
    H[j].push(groundHeight(-WORLD+i*step,-WORLD+j*step));}
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    const x=-WORLD+i*step,z=-WORLD+j*step;
    const p=(di,dj)=>[x+di*step,H[j+dj][i+di],z+dj*step];
    const slope=Math.abs(H[j][i+1]-H[j][i])/step+Math.abs(H[j+1][i]-H[j][i])/step;
    const jit=0.965+((Math.sin(i*127.1+j*311.7)*43758.5)%1+1)%1*0.065;
    const col=shade(terrainColor(x+step/2,z+step/2,H[j][i],slope),jit);
    b.quad(p(0,1),p(1,1),p(1,0),p(0,0),col);
  }
  return b.bake();
}
function buildWater(){
  const b=new MeshBuilder();
  b.quad([-WORLD,WATER_Y,WORLD],[WORLD,WATER_Y,WORLD],[WORLD,WATER_Y,-WORLD],[-WORLD,WATER_Y,-WORLD],
    hex('#166e8f'));
  return b.bake();
}
function house(b,x,z,ry,w=11,d=9,h=6,roof=C.roof,wall=C.wall){
  const y=groundHeight(x,z)-0.3;
  blobShadow(b,x,z,w*0.68,y+0.3);
  b.box(x,y,z,w+0.7,1.1,d+0.7,C.stone,ry);                                    // stone footing
  b.box(x,y,z,w,h,d,wall,ry);
  b.prism(x,y+h,z,w+1.6,3.6,d+1.6,roof,ry);
  const c=Math.cos(ry),s=Math.sin(ry),L=(dx,dy,dz)=>[x+dx*c+dz*s,y+dy,z-dx*s+dz*c];
  let p=L(0,0,d/2+0.06);b.box(p[0],p[1],p[2],2,3.6,0.25,C.woodD,ry);          // door
  p=L(0,3.7,d/2+0.3);b.box(p[0],p[1],p[2],3.2,0.3,1.4,roof,ry);               // door awning
  for(const dx of[-w/3.4,w/3.4]){p=L(dx,2.6,d/2+0.06);
    b.box(p[0],p[1],p[2],1.5,1.5,0.2,C.gold,ry);                              // lit windows
    p=L(dx-1.05,2.6,d/2+0.05);b.box(p[0],p[1],p[2],0.55,1.6,0.14,C.teal,ry);  // shutters
    p=L(dx+1.05,2.6,d/2+0.05);b.box(p[0],p[1],p[2],0.55,1.6,0.14,C.teal,ry);
    p=L(dx,2.25,d/2+0.42);b.box(p[0],p[1],p[2],1.9,0.4,0.6,C.woodD,ry);       // flower box
    for(let i=-1;i<=1;i++){const q=L(dx+i*0.6,2.72,d/2+0.42);
      b.sphere(q[0],q[1],q[2],0.34,[C.red,hex('#f2a7c3'),C.gold][i+1],0.8,6);}}
  for(const dx of[-w/4,w/4]){p=L(dx,3.0,-d/2-0.06);
    b.box(p[0],p[1],p[2],1.3,1.3,0.2,C.gold,ry);}                             // back windows
  p=L(w/3,h+2.2,-d/4);b.box(p[0],p[1],p[2],1.2,3,1.2,C.stoneD,ry);            // chimney
  for(let i=0;i<3;i++){const q=L(w/3+i*0.7,h+5.6+i*1.5,-d/4-i*0.4);           // chimney smoke
    b.sphere(q[0],q[1],q[2],0.8+i*0.45,hex('#eef2f5'),0.75,7);}
}
/* Soft baked blob shadow: cheap depth cue under every tree and building. */
function blobShadow(b,x,z,r,y=null){
  const gy=(y===null?groundHeight(x,z):y)+0.14;
  b.cyl(x+r*0.3,gy,z+r*0.18,r*0.66,r*0.66,0.1,hex('#2c5f36'),10);
}
const CANOPY=[hex('#5da24a'),hex('#7ab648'),hex('#e08a3c'),hex('#d46a4e'),
  hex('#f2a7c3'),hex('#3d9e7a')];
function tree(b,x,z,s,kind){
  const y=groundHeight(x,z)-0.2;
  blobShadow(b,x,z,2.7*s,y+0.2);
  const birch=kind===5;
  b.cyl(x,y,z,0.32*s,0.2*s,2.4*s,birch?hex('#e8e0cc'):C.trunk,6,false);
  if(kind===0){b.cone(x,y+1.6*s,z,2.1*s,4.6*s,C.pine,8);
    b.cone(x,y+4.2*s,z,1.5*s,3.6*s,C.pine2,8);
    b.cone(x,y+6.4*s,z,0.9*s,2.6*s,C.pine,8);}
  else{const col=CANOPY[kind%CANOPY.length];
    b.sphere(x,y+4.6*s,z,2.6*s,col,0.92,8);
    b.sphere(x+1.5*s,y+3.6*s,z+0.6*s,1.7*s,shade(col,1.18),0.9,7);
    b.sphere(x-1.4*s,y+3.9*s,z-0.5*s,1.4*s,shade(col,0.82),0.9,7);
    if(kind===4)for(let i=0;i<5;i++)                                   // blossom fall
      b.sphere(x+(i-2)*1.1*s,y+0.25,z+((i*37)%5-2)*0.9*s,0.55*s,hex('#f7c8d8'),0.35,6);}
}
function barrel(b,x,z){
  const y=groundHeight(x,z);blobShadow(b,x,z,1.0,y);
  b.cyl(x,y,z,0.72,0.62,1.5,C.wood,8);
  b.cyl(x,y+0.35,z,0.76,0.76,0.16,C.woodD,8,false);
  b.cyl(x,y+1.05,z,0.7,0.7,0.16,C.woodD,8,false);
}
function bunting(b,x0,y0,z0,x1,y1,z1,n=9){
  const cols=[C.red,C.gold,C.teal,hex('#f2a7c3'),hex('#7a4a8c')];
  for(let i=0;i<n;i++){const u=(i+0.5)/n,sag=Math.sin(u*Math.PI)*1.6;
    b.box(lerp(x0,x1,u),lerp(y0,y1,u)-sag,lerp(z0,z1,u),0.55,0.78,0.08,cols[i%5],
      Math.atan2(x1-x0,z1-z0));}
}
function buildVale(){
  const b=new MeshBuilder(),r=mulberry32(9917);
  /* forest + meadow dressing, kept off roads, water and landmark pads */
  let placed=0;
  for(let i=0;i<9000&&placed<1500;i++){
    const x=(r()*2-1)*610,z=(r()*2-1)*610,h=groundHeight(x,z);
    if(h<WATER_Y+1||h>62||roadDist(x,z)<11)continue;
    if(PLACES.some(p=>dist2(x,z,p.x,p.z)<40*40))continue;
    const grove=fbm(x*0.011+77,z*0.011+31);
    const kind=h>26||r()<0.42?0:grove>0.66?(r()<0.6?2:3):r()<0.055?4:r()<0.16?5:1;
    tree(b,x,z,0.85+r()*1.05,kind);placed++;
  }
  /* landmark gardens: blossom + autumn trees framing the places people visit */
  for(const p of PLACES)for(let i=0;i<7;i++){
    const a=r()*Math.PI*2,d=30+r()*26,x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;
    if(groundHeight(x,z)<WATER_Y+1||roadDist(x,z)<10)continue;
    tree(b,x,z,0.95+r()*0.6,[4,2,1,5][i%4]);}
  for(let i=0;i<340;i++){const x=(r()*2-1)*590,z=(r()*2-1)*590,h=groundHeight(x,z);
    if(h<WATER_Y+0.6||h>55||roadDist(x,z)<8)continue;
    blobShadow(b,x,z,1.5,h);
    b.sphere(x,h+0.2,z,0.7+r()*1.5,i%5?C.stone:hex('#b8bcc6'),0.65,7);}        // boulders
  /* meadow clusters: grass tufts + flower drifts, clustered not sprinkled */
  const GRASS=[hex('#3f8f3e'),hex('#5da24a'),hex('#7ab648'),hex('#2e7d46')];
  const BLOOM=[C.gold,C.red,hex('#ff9ecb'),C.cream,hex('#b48ce0'),hex('#ff8a5c')];
  for(let cix=0;cix<260;cix++){
    const cx=(r()*2-1)*575,cz=(r()*2-1)*575,ch=groundHeight(cx,cz);
    if(ch<WATER_Y+0.8||ch>42||roadDist(cx,cz)<7.5)continue;
    const bloom=BLOOM[cix%6],n=10+(r()*14|0);
    for(let i=0;i<n;i++){const a=r()*Math.PI*2,d=r()*r()*13;
      const x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d,h=groundHeight(x,z);
      if(h<WATER_Y+0.5||roadDist(x,z)<6.5)continue;
      if(i%3===0)b.cone(x,h,z,0.34,0.95,bloom,5);                              // flower head
      else b.cone(x,h,z,0.42,1.25+r()*0.8,GRASS[i%4],5);}                     // grass tuft
  }
  for(let i=0;i<400;i++){const x=(r()*2-1)*585,z=(r()*2-1)*585,h=groundHeight(x,z);
    if(h<WATER_Y+0.8||h>48||roadDist(x,z)<8.5)continue;
    blobShadow(b,x,z,1.3,h);
    b.sphere(x,h+0.55,z,0.8+r()*0.9,[hex('#3d8550'),hex('#5da24a'),hex('#e08a3c')][i%3],0.75,7);} // bushes
  for(let i=0;i<150;i++){const x=(r()*2-1)*560,z=(r()*2-1)*560,h=groundHeight(x,z);
    if(h<WATER_Y+0.8||h>40||roadDist(x,z)<9)continue;
    b.cyl(x,h,z,0.16,0.13,0.55,C.cream,6,false);
    b.cone(x,h+0.5,z,0.5,0.45,i%3?C.red:hex('#e08a3c'),7);}                    // mushrooms
  for(let i=0;i<70;i++){const x=(r()*2-1)*560,z=(r()*2-1)*560,h=groundHeight(x,z);
    if(h<WATER_Y+0.8||h>44||roadDist(x,z)<10)continue;
    b.box(x,h+0.35,z,4.6,0.85,0.95,C.trunk,r()*3);}                           // fallen logs
  /* fences + hay bales along the Lantern Road */
  for(let i=0;i<130;i++){const[x,z]=roadPoint(i/130),h=groundHeight(x,z);
    if(h<WATER_Y+1)continue;
    const[nx,nz]=roadPoint(Math.min(1,i/130+0.004));
    const dx=nx-x,dz=nz-z,l=Math.hypot(dx,dz)||1,side=i%2?10.5:-10.5;
    const px=x-dz/l*side,pz=z+dx/l*side,ph=groundHeight(px,pz);
    if(ph<WATER_Y+0.6)continue;
    if(i%17===0){blobShadow(b,px+3,pz+2,1.9,ph);
      b.sphere(px+3,ph+0.9,pz+2,1.5,hex('#e3c268'),0.8,8);}}                  // hay bale
  /* signposts where the road meets a landmark */
  for(const[sx,sz,ry]of[[-48,318,0.4],[52,74,-0.5],[132,-386,0.2],[-318,108,0.9],[306,-44,-0.8]]){
    const sy=groundHeight(sx,sz);
    b.cyl(sx,sy,sz,0.26,0.22,5.6,C.woodD,7,false);
    b.sphere(sx,sy+5.9,sz,0.62,C.gold,1.15,8);
    for(let i=0;i<3;i++)b.box(sx+Math.sin(ry+i*2.1)*1.5,sy+4.6-i*0.95,sz+Math.cos(ry+i*2.1)*1.5,
      0.22,0.62,3.1,[C.red,C.teal,C.gold][i],ry+i*2.1);
  }
  /* lake sparkle + shore foam */
  for(let i=0;i<170;i++){const a=r()*Math.PI*2,d=r()*r()*185;
    const x=430+Math.cos(a)*d,z=-40+Math.sin(a)*d;
    if(groundHeight(x,z)>WATER_Y-0.6)continue;
    b.box(x,WATER_Y+0.09,z,2.2+r()*3.6,0.07,0.5,i%4?hex('#bfe6f2'):C.gold,r()*3);}
  for(let i=0;i<90;i++){const a=r()*Math.PI*2,d=118+r()*40;
    const x=430+Math.cos(a)*d,z=-40+Math.sin(a)*d,h=groundHeight(x,z);
    if(h<WATER_Y-1.4||h>WATER_Y+1.6)continue;
    b.sphere(x,WATER_Y+0.12,z,0.8+r()*1.1,hex('#eef8fb'),0.3,7);}

  /* Bramblewick Village around its well */
  const V=place('village');
  for(let i=0;i<11;i++){const a=i/11*Math.PI*2+0.35,d=34+(i%3)*17;
    house(b,V.x+Math.cos(a)*d,V.z+Math.sin(a)*d,-a+Math.PI/2,10+r()*4,8+r()*3,5.5+r()*2,
      i%3?C.roof:C.roof2,i%2?C.wall:C.wall2);}
  const wy=groundHeight(V.x,V.z);
  b.cyl(V.x,wy,V.z,3,3,1.4,C.stone,10);b.box(V.x-2.6,wy,V.z,0.4,4.4,0.4,C.wood);
  b.box(V.x+2.6,wy,V.z,0.4,4.4,0.4,C.wood);b.prism(V.x,wy+4.4,V.z,7,2,4.4,C.roof);
  for(let i=0;i<14;i++){const a=r()*Math.PI*2,d=16+r()*46;                      // fences + crates
    const x=V.x+Math.cos(a)*d,z=V.z+Math.sin(a)*d;
    if(roadDist(x,z)>9)b.box(x,groundHeight(x,z),z,1.4,1.4,1.4,i%2?C.wood:C.woodD,r()*3);}
  for(let i=0;i<10;i++){const a=i/10*Math.PI*2+0.2;                             // barrels by the well
    barrel(b,V.x+Math.cos(a)*(13+r()*22),V.z+Math.sin(a)*(13+r()*22));}
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2;                                   // festival poles + bunting
    const x=V.x+Math.cos(a)*24,z=V.z+Math.sin(a)*24,y=groundHeight(x,z);
    b.cyl(x,y,z,0.28,0.22,9.5,C.woodD,7,false);
    b.sphere(x,y+9.8,z,0.75,C.gold,1,8);
    const a2=(i+1)/6*Math.PI*2,x2=V.x+Math.cos(a2)*24,z2=V.z+Math.sin(a2)*24;
    bunting(b,x,y+9.3,z,x2,groundHeight(x2,z2)+9.3,z2,11);}
  for(let i=0;i<8;i++){const a=r()*Math.PI*2,d=18+r()*38;                       // cottage gardens
    const cx=V.x+Math.cos(a)*d,cz=V.z+Math.sin(a)*d;
    for(let j=0;j<16;j++){const x=cx+(r()*2-1)*6,z=cz+(r()*2-1)*6,h=groundHeight(x,z);
      b.cone(x,h,z,0.36,1.0,[C.red,hex('#ff9ecb'),C.gold,hex('#b48ce0')][j%4],5);}}
  /* The Great Lantern Tree: Bramblewick's heart, hung with sixteen lanterns
     and the first great lantern at its crown (glow drawn live in actors.js). */
  {const tx=V.x+26,tz=V.z-28,ty=groundHeight(tx,tz);
   blobShadow(b,tx,tz,13,ty);
   b.cyl(tx,ty-0.4,tz,3.4,2.0,11,hex('#5a3d26'),9);
   for(let i=0;i<6;i++){const a=i/6*Math.PI*2;                                  // roots + branches
     b.box(tx+Math.cos(a)*3.4,ty+0.3,tz+Math.sin(a)*3.4,4.6,0.9,1.1,hex('#5a3d26'),-a);
     b.box(tx+Math.cos(a)*4.6,ty+10.6,tz+Math.sin(a)*4.6,7.5,0.85,0.85,hex('#5a3d26'),-a);}
   b.sphere(tx,ty+16.5,tz,9.6,hex('#5da24a'),0.82,10);
   b.sphere(tx+6.4,ty+13.8,tz+2.5,6.6,hex('#7ab648'),0.85,9);
   b.sphere(tx-6.2,ty+14.4,tz-2,6.2,hex('#f2a7c3'),0.85,9);
   b.sphere(tx+1.5,ty+20.6,tz-1,6.8,hex('#8fc45a'),0.85,9);
   b.sphere(tx-3.5,ty+18.8,tz+4.6,5.2,hex('#ffb8d0'),0.85,8);
   for(let i=0;i<16;i++){const a=i/16*Math.PI*2,rr=6.4+(i%3)*1.7;               // hanging lanterns
     const lx=tx+Math.cos(a)*rr,lz=tz+Math.sin(a)*rr,ly=ty+13.6+Math.sin(i*2.7)*2.2;
     b.cyl(lx,ly+0.7,lz,0.07,0.07,1.6,C.woodD,5,false);
     b.sphere(lx,ly,lz,0.72,C.gold,1.2,8);}
   b.cyl(tx,ty+21.8,tz,0.12,0.12,2.6,C.woodD,5,false);
   b.sphere(tx,ty+17.5,tz,1.5,C.gold,1.2,9);                                    // crown lantern
   b.cyl(tx,ty+0.1,tz,7.6,8.2,0.55,hex('#e8dcc0'),14);                          // stone ring
   for(let i=0;i<18;i++){const a=i/18*Math.PI*2;                                // flower ring
     const x=tx+Math.cos(a)*9.4,z=tz+Math.sin(a)*9.4;
     b.cone(x,groundHeight(x,z),z,0.4,1.1,[C.gold,hex('#ff9ecb'),C.cream][i%3],5);}
   bunting(b,tx,ty+13,tz,V.x,wy+6.2,V.z,11);                                    // lantern strings to the well
   for(let i=1;i<6;i++){const u=i/6;
     b.sphere(lerp(tx,V.x,u),lerp(ty+13,wy+6.2,u)-Math.sin(u*Math.PI)*2.0,lerp(tz,V.z,u),
       0.55,C.gold,1.2,7);}}

  /* Castle Emberlyn: keep, four towers, banner poles, gatehouse */
  const K=place('castle'),ky=groundHeight(K.x,K.z);
  b.box(K.x,ky-1,K.z,54,17,44,C.stone);b.box(K.x,ky+16,K.z,58,2.4,48,C.stoneD);
  for(let i=0;i<12;i++){b.box(K.x-26+i*4.8,ky+18.4,K.z-22,2.6,2.2,2,C.stoneD);
    b.box(K.x-26+i*4.8,ky+18.4,K.z+22,2.6,2.2,2,C.stoneD);}
  for(const[dx,dz]of[[-27,-22],[27,-22],[-27,22],[27,22]]){
    b.cyl(K.x+dx,ky-1,K.z+dz,7,6,30,C.stone,11);
    b.cone(K.x+dx,ky+29,K.z+dz,8.4,11,C.roof2,11);
    b.box(K.x+dx,ky+40,K.z+dz,0.3,5,0.3,C.woodD);
    b.box(K.x+dx+1.7,ky+42.6,K.z+dz,3.4,1.9,0.15,C.red);}
  b.box(K.x,ky+18,K.z,24,24,24,C.wall2);b.prism(K.x,ky+42,K.z,28,11,28,C.roof2);
  for(const dx of[-15,15]){b.cyl(K.x+dx,ky+16,K.z-8,4.6,3.8,30,C.stone,10);      // keep spires
    b.cone(K.x+dx,ky+46,K.z-8,5.8,10,C.roof2,10);
    b.box(K.x+dx,ky+56,K.z-8,0.28,4.6,0.28,C.woodD);
    b.box(K.x+dx+1.6,ky+58.2,K.z-8,3.2,1.8,0.15,C.teal);}
  b.cyl(K.x,ky+50,K.z,0.3,0.3,5.4,C.woodD,6,false);                              // great lantern mast
  b.sphere(K.x,ky+55.5,K.z,2.1,C.gold,1.2,10);                                   // the castle's great lantern
  b.cone(K.x,ky+57.2,K.z,2.9,2.2,C.roof2,9);
  for(const dx of[-7,0,7])b.box(K.x+dx,ky+30,K.z+12.1,2.2,4.4,0.3,C.gold);
  for(const dx of[-14,-7,0,7,14])for(const dy of[6,11])                          // lit keep windows
    b.box(K.x+dx,ky+dy,K.z+22.15,1.7,2.6,0.3,C.gold);
  for(const dx of[-18,18]){b.box(K.x+dx,ky+9,K.z+22.3,3.4,9,0.35,C.red);        // great banners
    b.box(K.x+dx,ky+13.4,K.z+22.3,3.4,1.1,0.4,C.gold);}
  for(let i=0;i<26;i++){const x=K.x-26+r()*52;                                   // ivy on the walls
    b.sphere(x,ky+2+r()*13,K.z+22.4,1.1+r()*1.3,i%3?hex('#3d8550'):hex('#5da24a'),0.8,7);}
  blobShadow(b,K.x,K.z+6,34,ky);
  b.box(K.x,ky-1,K.z+27,13,12,9,C.stoneD);b.box(K.x,ky-1,K.z+31.6,6,8,0.4,C.woodD);
  for(const dx of[-5.5,5.5]){b.cyl(K.x+dx,ky,K.z+33,0.3,0.3,6.5,C.woodD,6,false);
    b.sphere(K.x+dx,ky+7.1,K.z+33,0.95,C.gold,1.15,8);}                         // gate torches
  bunting(b,K.x-24,ky+19,K.z+24,K.x+24,ky+19,K.z+24,15);

  /* Tallow Windmill (blades drawn live in actors.js) */
  const W=place('windmill'),wy2=groundHeight(W.x,W.z);
  blobShadow(b,W.x,W.z,10,wy2);
  b.cyl(W.x,wy2-0.5,W.z,7.5,4.6,24,C.wall2,11);
  b.cyl(W.x,wy2+8,W.z,6.1,5.5,1.0,C.roof,11,false);
  b.cyl(W.x,wy2+16,W.z,5.2,4.8,1.0,C.teal,11,false);
  b.cone(W.x,wy2+23.5,W.z,6.4,7,C.roof,11);
  b.box(W.x,wy2,W.z+7.2,3,5.4,0.4,C.woodD);
  for(let i=0;i<3;i++)b.box(W.x-3+i*3,wy2+13,W.z+5.6,1.6,2.2,0.3,C.gold);
  house(b,W.x+17,W.z+9,0.5,10,8,5.5,C.roof);house(b,W.x-16,W.z+13,-0.4,9,8,5,C.roof2);

  /* The Listening Stones */
  const S=place('stones');
  for(let i=0;i<9;i++){const a=i/9*Math.PI*2,x=S.x+Math.cos(a)*21,z=S.z+Math.sin(a)*21;
    b.box(x,groundHeight(x,z)-0.4,z,3.4,9+(i%3)*2.4,2.2,C.stoneD,a+0.2);
    if(i%3===0)b.box(x,groundHeight(x,z)+9.4,z,5,1.6,2.6,C.stone,a);}
  b.cyl(S.x,groundHeight(S.x,S.z),S.z,4.5,5.2,1.2,C.stone,10);
  for(let i=0;i<9;i++){const a=i/9*Math.PI*2,x=S.x+Math.cos(a)*21,z=S.z+Math.sin(a)*21;
    blobShadow(b,x,z,3.4);
    b.box(x-Math.cos(a)*1.25,groundHeight(x,z)+4.6,z-Math.sin(a)*1.25,0.9,2.2,0.3,C.gold,a);} // runes
  for(let i=0;i<60;i++){const a=r()*Math.PI*2,d=8+r()*17;
    const x=S.x+Math.cos(a)*d,z=S.z+Math.sin(a)*d;
    b.cone(x,groundHeight(x,z),z,0.36,1.0,[hex('#b48ce0'),C.cream,hex('#ff9ecb')][i%3],5);}

  /* Pinewatch Tower */
  const T=place('tower'),ty=groundHeight(T.x,T.z);
  b.cyl(T.x,ty-0.5,T.z,6,4.4,30,C.stone,10);
  b.cyl(T.x,ty+29.5,T.z,6.6,6.6,2.2,C.wood,10);
  b.cone(T.x,ty+35,T.z,7.6,8,C.teal,10);
  for(let i=0;i<4;i++){const a=i*Math.PI/2;b.box(T.x+Math.cos(a)*5.6,ty+31.7,T.z+Math.sin(a)*5.6,0.4,3.4,0.4,C.wood);}
  b.box(T.x,ty+24,T.z+4.9,1.8,3,0.3,C.gold);

  /* Mothlight Dock: pier, boats, crates, lantern posts */
  const D=place('dock'),dy=WATER_Y;
  b.box(D.x+16,dy+0.4,D.z,44,1,7,C.wood);
  for(let i=0;i<6;i++){b.cyl(D.x-2+i*8,dy-2,D.z-3,0.5,0.5,4,C.woodD,6,false);
    b.cyl(D.x-2+i*8,dy-2,D.z+3,0.5,0.5,4,C.woodD,6,false);}
  house(b,D.x-16,D.z-14,1.2,10,8,5.5,C.teal);house(b,D.x-20,D.z+12,1.8,9,8,5,C.roof);
  for(const[dx,dz,ry]of[[30,-9,0.4],[36,10,-0.3],[18,13,0.9]]){               // sailboats
    b.box(D.x+dx,dy-0.2,D.z+dz,9,1.8,3.4,C.woodD,ry);
    b.box(D.x+dx,dy+1.5,D.z+dz,9.3,0.4,3.7,C.red,ry);
    b.cyl(D.x+dx,dy+1,D.z+dz,0.22,0.22,10,C.wood,6,false);
    b.tri([D.x+dx,dy+10.6,D.z+dz],[D.x+dx+Math.cos(ry)*4,dy+2,D.z+dz-Math.sin(ry)*4],
          [D.x+dx,dy+2,D.z+dz],C.cream);
    b.box(D.x+dx+1.2,dy+10.2,D.z+dz,2.4,1.1,0.12,C.teal,ry);}
  for(let i=0;i<5;i++){const x=D.x-2+i*9;                                        // pier lanterns
    b.cyl(x,dy+0.9,D.z+3.1,0.2,0.2,4.2,C.woodD,6,false);
    b.sphere(x,dy+5.5,D.z+3.1,0.72,C.gold,1.1,8);}
  for(let i=0;i<7;i++)barrel(b,D.x-8+r()*20,D.z+(i%2?9:-10));
  bunting(b,D.x-14,groundHeight(D.x-14,D.z-14)+8,D.z-14,D.x+6,dy+8.5,D.z+3,10);

  /* Crossroads Market: striped stalls */
  const Mk=place('market');
  const GOODS=[hex('#e08a3c'),C.red,hex('#7ab648'),hex('#b48ce0'),C.gold,hex('#ff9ecb')];
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2,x=Mk.x+Math.cos(a)*21,z=Mk.z+Math.sin(a)*21,
      y=groundHeight(x,z),ry=-a;
    blobShadow(b,x,z,5.2,y);
    b.box(x,y,z,7.4,2.9,4.8,C.wood,ry);
    b.box(x,y+2.9,z,7.8,0.35,5.2,C.woodD,ry);
    for(let sIdx=0;sIdx<5;sIdx++){                                               // striped canopy
      const off=-3.2+sIdx*1.6,c2=Math.cos(ry),s2=Math.sin(ry);
      b.box(x+off*c2,y+5.1,z-off*s2,1.65,0.22,6.6,sIdx%2?C.cream:(i%2?C.red:C.teal),ry);}
    for(const s of[-1,1])for(const t of[-1,1])
      b.box(x+s*3.4*Math.cos(a)+t*2.4*Math.sin(a),y,z-s*3.4*Math.sin(a)-t*2.4*Math.cos(a),
        0.35,5.2,0.35,C.woodD);
    for(let gi=0;gi<7;gi++){const off=-2.7+gi*0.9,c2=Math.cos(ry),s2=Math.sin(ry);
      b.sphere(x+off*c2+Math.sin(a)*1.2,y+3.55,z-off*s2-Math.cos(a)*1.2,0.52,
        GOODS[(i+gi)%6],0.85,7);}                                               // market goods
    for(const s of[-1,1])b.sphere(x+s*3.5*Math.cos(a),y+4.7,z-s*3.5*Math.sin(a),
      0.58,C.gold,1.2,8);                                                        // stall lanterns
    barrel(b,x+Math.cos(a)*5.4,z+Math.sin(a)*5.4);}
  const mky=groundHeight(Mk.x,Mk.z);
  b.cyl(Mk.x,mky,Mk.z,0.4,0.4,16,C.woodD,7,false);
  b.box(Mk.x+2.6,mky+14.2,Mk.z,5.4,2.6,0.18,C.gold);
  b.sphere(Mk.x,mky+16.4,Mk.z,0.9,C.gold,1,8);
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2;                                    // maypole bunting
    bunting(b,Mk.x,mky+15.6,Mk.z,Mk.x+Math.cos(a)*21,
      groundHeight(Mk.x+Math.cos(a)*21,Mk.z+Math.sin(a)*21)+6.2,Mk.z+Math.sin(a)*21,8);}

  /* Veilwater Falls: cliff lip + white water ribbon + mist boulders */
  const F=place('falls');
  for(let i=0;i<7;i++){const x=F.x-30+i*10;b.box(x,groundHeight(x,F.z-34)-2,F.z-34,11,30,10,C.stoneD,i*0.12);}
  b.quad([F.x-7,groundHeight(F.x,F.z-30)+24,F.z-29],[F.x+7,groundHeight(F.x,F.z-30)+24,F.z-29],
         [F.x+10,WATER_Y,F.z-2],[F.x-10,WATER_Y,F.z-2],hex('#dff4ff'));
  b.quad([F.x-3.4,groundHeight(F.x,F.z-30)+24.4,F.z-28.6],[F.x+3.4,groundHeight(F.x,F.z-30)+24.4,F.z-28.6],
         [F.x+5,WATER_Y+0.3,F.z-1.6],[F.x-5,WATER_Y+0.3,F.z-1.6],hex('#ffffff'));
  for(let i=0;i<26;i++){const x=F.x-13+r()*26,z=F.z-6+r()*14;                    // plunge-pool foam + mist
    b.sphere(x,WATER_Y+0.25+r()*0.8,z,1.1+r()*1.9,hex('#eef8fb'),0.42,7);}
  for(let i=0;i<7;i++)b.sphere(F.x-9+i*3,WATER_Y+3.4+i*0.7,F.z-9,2.6,hex('#dceef7'),0.55,7);
  for(let i=0;i<40;i++){const a=r()*Math.PI*2,d=16+r()*26;                       // falls flowers
    const x=F.x+Math.cos(a)*d,z=F.z+Math.sin(a)*d,h=groundHeight(x,z);
    if(h>WATER_Y+0.6)b.cone(x,h,z,0.36,1.05,[hex('#7ad0e8'),C.cream,hex('#b48ce0')][i%3],5);}

  /* Lantern posts along the road + the nine shrines */
  for(let i=0;i<44;i++){const[x,z]=roadPoint(i/44),h=groundHeight(x,z);
    if(h<WATER_Y+0.5)continue;
    const side=i%2?7.5:-7.5,[nx,nz]=roadPoint(Math.min(1,i/44+0.004));
    const dx=nx-x,dz=nz-z,l=Math.hypot(dx,dz)||1,px=x-dz/l*side,pz=z+dx/l*side;
    const ph=groundHeight(px,pz);
    b.cyl(px,ph,pz,0.22,0.22,4.6,C.woodD,6,false);
    b.box(px,ph+4.5,pz,1.05,1.3,1.05,C.gold);}
  for(const s of SHRINES){const y=groundHeight(s.x,s.z);s.y=y;
    blobShadow(b,s.x,s.z,4.6,y);
    b.cyl(s.x,y-0.2,s.z,3.4,4,1.1,C.stone,9);
    b.cyl(s.x,y+0.85,s.z,4.4,4.4,0.35,hex('#e8dcc0'),12);
    for(const a of[0.6,2.7,4.8])b.box(s.x+Math.cos(a)*2.5,y+1,s.z+Math.sin(a)*2.5,0.55,4.6,0.55,C.woodD);
    b.prism(s.x,y+5.6,s.z,6.4,2,6.4,C.roof2);
    b.box(s.x,y+1.1,s.z,1.7,2.6,1.7,C.stoneD);
    for(const a of[0.2,1.75,3.3,4.85]){                                         // hanging lanterns
      const lx=s.x+Math.cos(a)*3.1,lz=s.z+Math.sin(a)*3.1;
      b.cyl(lx,y+4.7,lz,0.07,0.07,1.1,C.woodD,5,false);
      b.sphere(lx,y+4.35,lz,0.55,C.gold,1.2,8);}
    for(let i=0;i<14;i++){const a=i/14*Math.PI*2;                                // flower ring
      const x=s.x+Math.cos(a)*5.6,z=s.z+Math.sin(a)*5.6;
      b.cone(x,groundHeight(x,z),z,0.36,1.0,[C.gold,hex('#ff9ecb'),C.cream][i%3],5);}}
  return b.bake();
}
const terrainMesh=buildTerrain(), waterMesh=buildWater(), valeMesh=buildVale();
