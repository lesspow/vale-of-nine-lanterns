'use strict';
/* Builds the static vale once: terrain, water, forest, village, castle, windmill,
   stone circle, dock, market, falls, road lanterns and the nine shrines. */
const C={trunk:hex('#6b4630'),pine:hex('#2e6b3e'),pine2:hex('#3d8550'),leaf:hex('#5da24a'),
  wall:hex('#f2e3c2'),wall2:hex('#e8d3ae'),roof:hex('#b5523c'),roof2:hex('#7a4a8c'),
  stone:hex('#9aa0ad'),stoneD:hex('#6e7484'),wood:hex('#8a5f3a'),woodD:hex('#5f3f26'),
  gold:hex('#ffc94d'),red:hex('#c23b4e'),teal:hex('#2e8c8c'),cream:hex('#fff3d6')};

function buildTerrain(){
  const b=new MeshBuilder(),N=150,step=WORLD*2/N,H=[];
  for(let j=0;j<=N;j++){H.push([]);for(let i=0;i<=N;i++)
    H[j].push(groundHeight(-WORLD+i*step,-WORLD+j*step));}
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    const x=-WORLD+i*step,z=-WORLD+j*step;
    const p=(di,dj)=>[x+di*step,H[j+dj][i+di],z+dj*step];
    const slope=Math.abs(H[j][i+1]-H[j][i])/step+Math.abs(H[j+1][i]-H[j][i])/step;
    const col=terrainColor(x+step/2,z+step/2,H[j][i],slope);
    b.quad(p(0,1),p(1,1),p(1,0),p(0,0),col);
  }
  return b.bake();
}
function buildWater(){
  const b=new MeshBuilder();
  b.quad([-WORLD,WATER_Y,WORLD],[WORLD,WATER_Y,WORLD],[WORLD,WATER_Y,-WORLD],[-WORLD,WATER_Y,-WORLD],
    hex('#2f7fa8'));
  return b.bake();
}
function house(b,x,z,ry,w=11,d=9,h=6,roof=C.roof,wall=C.wall){
  const y=groundHeight(x,z)-0.3;
  b.box(x,y,z,w,h,d,wall,ry);
  b.prism(x,y+h,z,w+1.6,3.6,d+1.6,roof,ry);
  const c=Math.cos(ry),s=Math.sin(ry),L=(dx,dy,dz)=>[x+dx*c+dz*s,y+dy,z-dx*s+dz*c];
  let p=L(0,0,d/2+0.06);b.box(p[0],p[1],p[2],2,3.6,0.25,C.woodD,ry);          // door
  for(const dx of[-w/3.4,w/3.4]){p=L(dx,2.6,d/2+0.06);
    b.box(p[0],p[1],p[2],1.5,1.5,0.2,C.gold,ry);}                              // lit windows
  p=L(w/3,h+2.2,-d/4);b.box(p[0],p[1],p[2],1.2,3,1.2,C.stoneD,ry);            // chimney
}
function tree(b,x,z,s,pine){
  const y=groundHeight(x,z)-0.2;
  b.cyl(x,y,z,0.32*s,0.2*s,2.2*s,C.trunk,6,false);
  if(pine){b.cone(x,y+1.6*s,z,2.1*s,4.6*s,C.pine,8);
    b.cone(x,y+4.2*s,z,1.5*s,3.6*s,C.pine2,8);
    b.cone(x,y+6.4*s,z,0.9*s,2.6*s,C.pine,8);}
  else{b.sphere(x,y+4.4*s,z,2.5*s,C.leaf,0.9,8);
    b.sphere(x+1.4*s,y+3.4*s,z+0.6*s,1.6*s,shade(C.leaf,1.15),0.9,7);}
}
function buildVale(){
  const b=new MeshBuilder(),r=mulberry32(9917);
  /* forest + meadow dressing, kept off roads, water and landmark pads */
  let placed=0;
  for(let i=0;i<5200&&placed<1150;i++){
    const x=(r()*2-1)*610,z=(r()*2-1)*610,h=groundHeight(x,z);
    if(h<WATER_Y+1||h>62||roadDist(x,z)<11)continue;
    if(PLACES.some(p=>dist2(x,z,p.x,p.z)<42*42))continue;
    tree(b,x,z,0.8+r()*0.9,h>26||r()<0.55);placed++;
  }
  for(let i=0;i<260;i++){const x=(r()*2-1)*590,z=(r()*2-1)*590,h=groundHeight(x,z);
    if(h<WATER_Y+0.6||h>55||roadDist(x,z)<8)continue;
    b.sphere(x,h+0.2,z,0.7+r()*1.5,C.stone,0.65,7);}                            // boulders
  for(let i=0;i<900;i++){const x=(r()*2-1)*560,z=(r()*2-1)*560,h=groundHeight(x,z);
    if(h<WATER_Y+0.8||h>40||roadDist(x,z)<8)continue;
    b.cone(x,h,z,0.32,0.9,[C.gold,C.red,hex('#ff9ecb'),C.cream][i%4],5);}       // wildflowers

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
  for(const dx of[-7,0,7])b.box(K.x+dx,ky+30,K.z+12.1,2.2,4.4,0.3,C.gold);
  b.box(K.x,ky-1,K.z+27,13,12,9,C.stoneD);b.box(K.x,ky-1,K.z+31.6,6,8,0.4,C.woodD);

  /* Tallow Windmill (blades drawn live in actors.js) */
  const W=place('windmill'),wy2=groundHeight(W.x,W.z);
  b.cyl(W.x,wy2-0.5,W.z,7.5,4.6,24,C.wall2,11);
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
    b.cyl(D.x+dx,dy+1,D.z+dz,0.22,0.22,10,C.wood,6,false);
    b.tri([D.x+dx,dy+10.6,D.z+dz],[D.x+dx+Math.cos(ry)*4,dy+2,D.z+dz-Math.sin(ry)*4],
          [D.x+dx,dy+2,D.z+dz],C.cream);}

  /* Crossroads Market: striped stalls */
  const Mk=place('market');
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2,x=Mk.x+Math.cos(a)*20,z=Mk.z+Math.sin(a)*20,
      y=groundHeight(x,z);
    b.box(x,y,z,7,3,4.6,C.wood,-a);
    b.prism(x,y+4.6,z,8.4,2.2,6,i%2?C.red:C.teal,-a);
    for(const s of[-1,1])b.box(x+s*3.4*Math.cos(a),y,z-s*3.4*Math.sin(a),0.35,4.6,0.35,C.woodD);
    b.sphere(x,y+3.4,z,1.5,[C.gold,C.red,hex('#ff9ecb')][i%3],0.7,7);}
  b.cyl(Mk.x,groundHeight(Mk.x,Mk.z),Mk.z,0.4,0.4,15,C.woodD,7,false);
  b.box(Mk.x+2.6,groundHeight(Mk.x,Mk.z)+13.2,Mk.z,5.4,2.6,0.18,C.gold);

  /* Veilwater Falls: cliff lip + white water ribbon + mist boulders */
  const F=place('falls');
  for(let i=0;i<7;i++){const x=F.x-30+i*10;b.box(x,groundHeight(x,F.z-34)-2,F.z-34,11,30,10,C.stoneD,i*0.12);}
  b.quad([F.x-7,groundHeight(F.x,F.z-30)+24,F.z-29],[F.x+7,groundHeight(F.x,F.z-30)+24,F.z-29],
         [F.x+10,WATER_Y,F.z-2],[F.x-10,WATER_Y,F.z-2],hex('#dff4ff'));

  /* Lantern posts along the road + the nine shrines */
  for(let i=0;i<44;i++){const[x,z]=roadPoint(i/44),h=groundHeight(x,z);
    if(h<WATER_Y+0.5)continue;
    const side=i%2?7.5:-7.5,[nx,nz]=roadPoint(Math.min(1,i/44+0.004));
    const dx=nx-x,dz=nz-z,l=Math.hypot(dx,dz)||1,px=x-dz/l*side,pz=z+dx/l*side;
    const ph=groundHeight(px,pz);
    b.cyl(px,ph,pz,0.22,0.22,4.6,C.woodD,6,false);
    b.box(px,ph+4.5,pz,1.05,1.3,1.05,C.gold);}
  for(const s of SHRINES){const y=groundHeight(s.x,s.z);s.y=y;
    b.cyl(s.x,y-0.2,s.z,3.4,4,1.1,C.stone,9);
    for(const a of[0.6,2.7,4.8])b.box(s.x+Math.cos(a)*2.5,y+1,s.z+Math.sin(a)*2.5,0.55,4.6,0.55,C.woodD);
    b.prism(s.x,y+5.6,s.z,6.4,2,6.4,C.roof2);
    b.box(s.x,y+1.1,s.z,1.7,2.6,1.7,C.stoneD);}
  return b.bake();
}
const terrainMesh=buildTerrain(), waterMesh=buildWater(), valeMesh=buildVale();
