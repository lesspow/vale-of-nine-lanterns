'use strict';
/* Living things, drawn fresh each frame from unit parts: the courier, Bramble
   the horse, villagers on their rounds, deer, birds, shrine flames, star
   shards, the quest beacon and the windmill's turning sails. */
const SKIN=hex('#f2c49b'),CLOAK=hex('#2e7d6b'),CLOAK2=hex('#1f5c4f'),HAT=hex('#e8b64c'),
      HORSE=hex('#8a5a38'),HORSE2=hex('#5f3c22'),WHITE=hex('#fff6e0');

/* A cloaked courier: swinging arms/legs, bobbing satchel, lantern in hand.
   pose: {speed, glide, ride, lantern} */
function drawCourier(x,y,z,yaw,t,pose){
  const sw=Math.sin(t*(pose.ride?7:10))*clamp(pose.speed/7,0,1)*0.75;
  const bob=Math.abs(Math.cos(t*(pose.ride?7:10)))*0.12*clamp(pose.speed/7,0,1);
  const c=Math.cos(yaw),s=Math.sin(yaw),L=(dx,dy,dz)=>[x+dx*c+dz*s,y+dy+bob,z-dx*s+dz*c];
  let p;
  if(pose.ride){ /* seated: thighs forward, shins down */
    for(const side of[-1,1]){p=L(side*0.34,1.62,0.28);
      part('box',p[0],p[1],p[2],0.34,0.34,1.05,hex('#4a3a5e'),yaw,1.25);
      p=L(side*0.42,1.05,0.72);part('box',p[0],p[1],p[2],0.3,1.05,0.3,hex('#3a2d4a'),yaw);}
  }else if(pose.glide){
    for(const side of[-1,1]){p=L(side*0.24,0.85,-0.25);
      part('box',p[0],p[1],p[2],0.32,1.5,0.32,hex('#4a3a5e'),yaw,0.5);}
  }else{
    for(const side of[-1,1]){p=L(side*0.24,0.78,Math.sin(t*10)*0.34*side*clamp(pose.speed/7,0,1));
      part('box',p[0],p[1],p[2],0.34,1.55,0.36,hex('#4a3a5e'),yaw,sw*side);
      p=L(side*0.24,0.1,Math.sin(t*10)*0.55*side*clamp(pose.speed/7,0,1));
      part('box',p[0],p[1],p[2],0.36,0.22,0.62,C.woodD,yaw);}
  }
  const hipY=pose.ride?1.95:1.55;
  p=L(0,hipY+0.62,0);part('cone',p[0],p[1],p[2],1.5,1.9,1.5,CLOAK,yaw,pose.glide?0.85:0.08); // cloak
  p=L(0,hipY+0.95,0.1);part('box',p[0],p[1],p[2],0.86,1.05,0.55,CLOAK2,yaw);             // torso
  p=L(0.5,hipY+0.72,-0.28);part('box',p[0],p[1],p[2],0.55,0.7,0.3,hex('#c98a4b'),yaw);    // satchel
  p=L(0,hipY+1.62,0.05);part('sphere',p[0],p[1],p[2],0.72,0.78,0.72,SKIN,yaw);           // head
  p=L(0,hipY+1.94,0.02);part('cyl',p[0],p[1],p[2],1.25,0.14,1.25,HAT,yaw);               // hat brim
  p=L(0,hipY+2.18,0);part('cone',p[0],p[1],p[2],0.78,0.72,0.78,HAT,yaw);
  p=L(0,hipY+1.28,-0.34);part('box',p[0],p[1],p[2],0.7,0.85,0.18,C.red,yaw,0.25);        // scarf tail
  for(const side of[-1,1]){
    const raise=pose.glide?2.5:(pose.ride?0.85:sw*-side*0.9);
    p=L(side*0.58,hipY+0.95,pose.glide?-0.1:0.12);
    part('box',p[0],p[1],p[2],0.3,1.25,0.3,CLOAK,yaw,raise,side*(pose.glide?0.5:0.12));
  }
  if(pose.lantern){p=L(0.78,hipY+0.35,0.55);
    part('box',p[0],p[1],p[2],0.42,0.55,0.42,C.gold,yaw,0,0,0.9);
    part('sphere',p[0],p[1],p[2],1.5,1.5,1.5,hex('#ffca66'),yaw,0,0,0.35);}
  if(pose.glide){ /* the mothwing glider: two great patterned wings */
    for(const side of[-1,1]){
      p=L(side*2.5,hipY+1.75,-0.5);
      part('box',p[0],p[1],p[2],4.9,0.12,2.1,side<0?hex('#e8845a'):hex('#f2a65a'),yaw,0.12,side*0.16);
      p=L(side*4.4,hipY+2.05,-0.7);
      part('box',p[0],p[1],p[2],1.7,0.1,1.5,hex('#7a4a8c'),yaw,0.12,side*0.3);
      p=L(side*1.4,hipY+1.8,-0.4);
      part('sphere',p[0],p[1],p[2],0.55,0.18,0.55,C.cream,yaw);
    }
  }
}
function drawHorse(x,y,z,yaw,t,speed){
  const c=Math.cos(yaw),s=Math.sin(yaw),L=(dx,dy,dz)=>[x+dx*c+dz*s,y+dy,z-dx*s+dz*c];
  const g=clamp(speed/14,0,1),ph=t*(4+speed*0.85);
  let p=L(0,2.05,0);part('box',p[0],p[1],p[2],1.15,1.25,2.9,HORSE,yaw);                    // barrel
  p=L(0,2.35,1.85);part('box',p[0],p[1],p[2],0.72,1.5,1.15,HORSE,yaw,0.72);               // neck
  p=L(0,2.95,2.55);part('box',p[0],p[1],p[2],0.6,0.72,1.35,HORSE,yaw,0.35);               // head
  p=L(0,2.72,3.15);part('box',p[0],p[1],p[2],0.48,0.5,0.55,HORSE2,yaw,0.35);              // muzzle
  for(const side of[-1,1]){p=L(side*0.24,3.5,2.3);part('cone',p[0],p[1],p[2],0.24,0.55,0.24,HORSE2,yaw);}
  p=L(0,3.05,1.55);part('box',p[0],p[1],p[2],0.24,1.7,0.8,HORSE2,yaw,0.72);               // mane
  p=L(0,2.15,-1.75);part('box',p[0],p[1],p[2],0.34,1.8,0.34,HORSE2,yaw,-0.5+Math.sin(ph*0.5)*0.14*g);
  p=L(0,2.78,-0.1);part('box',p[0],p[1],p[2],1.35,0.34,1.5,C.red,yaw);                    // saddle blanket
  p=L(0,2.98,-0.1);part('box',p[0],p[1],p[2],0.95,0.3,1.05,C.woodD,yaw);                  // saddle
  for(const[dx,dz,off]of[[-0.42,1.15,0],[0.42,1.15,Math.PI],[-0.42,-1.15,Math.PI],[0.42,-1.15,0]]){
    const swing=Math.sin(ph+off)*0.62*g;
    p=L(dx,1.05,dz+Math.sin(ph+off)*0.5*g);
    part('box',p[0],p[1],p[2],0.34,2.1,0.38,HORSE,yaw,swing);
    p=L(dx,0.12,dz+Math.sin(ph+off)*0.95*g);
    part('box',p[0],p[1],p[2],0.4,0.26,0.5,HORSE2,yaw);
  }
}
/* Villagers & quest givers wander small loops; colours name them at a glance. */
const NPCS=[
 {name:'Elder Maren',x:-52,z:318,col:hex('#7a4a8c'),home:[-52,318],r:7},
 {name:'Bram the Miller',x:-322,z:132,col:hex('#b5523c'),home:[-322,132],r:9},
 {name:'Sister Wren',x:242,z:222,col:hex('#e8e3d0'),home:[242,222],r:8},
 {name:'Captain Lio',x:316,z:-48,col:hex('#2e6b8c'),home:[316,-48],r:10},
 {name:'Warden Ash',x:-372,z:-238,col:hex('#3d5c3a'),home:[-372,-238],r:8},
 {name:'Queen Emberlyn',x:120,z:-398,col:hex('#c23b4e'),home:[120,-398],r:6},
 {name:'Pip',x:-74,z:344,col:hex('#e8b64c'),home:[-74,344],r:16},
 {name:'Old Tam',x:48,z:74,col:hex('#6b7a8c'),home:[48,74],r:14},
 {name:'Mira',x:-44,z:352,col:hex('#d46a9e'),home:[-44,352],r:15},
 {name:'Fenn',x:132,z:-386,col:hex('#4a7a9e'),home:[132,-386],r:12},
];
function drawVillager(n,t){
  const a=t*0.11+n.home[0],x=n.home[0]+Math.cos(a)*n.r,z=n.home[1]+Math.sin(a*1.3)*n.r;
  n.x=x;n.z=z;const yaw=Math.atan2(Math.cos(a*1.3)*1.3,-Math.sin(a))+Math.PI/2;
  const y=groundHeight(x,z),sw=Math.sin(t*7+n.home[0])*0.5;
  const c=Math.cos(yaw),s=Math.sin(yaw),L=(dx,dy,dz)=>[x+dx*c+dz*s,y+dy,z-dx*s+dz*c];
  let p=L(0,1.35,0);part('cone',p[0],p[1],p[2],1.25,2.3,1.25,n.col,yaw);
  p=L(0,2.75,0);part('sphere',p[0],p[1],p[2],0.66,0.72,0.66,SKIN,yaw);
  p=L(0,3.12,0);part('sphere',p[0],p[1],p[2],0.7,0.42,0.7,shade(n.col,0.65),yaw);
  for(const side of[-1,1]){p=L(side*0.5,1.85,0);
    part('box',p[0],p[1],p[2],0.27,1.15,0.27,n.col,yaw,sw*side,side*0.15);}
  p=L(0,3.85,0);part('sphere',p[0],p[1],p[2],0.34,0.34,0.34,C.gold,yaw,0,0,0.85); /* quest spark */
}
const DEER=[];{const r=mulberry32(5150);
  for(let i=0;i<9;i++)DEER.push({hx:-260+r()*520,hz:-180+r()*520,ph:r()*9});}
function drawDeer(d,t){
  const x=d.hx+Math.sin(t*0.07+d.ph)*38,z=d.hz+Math.cos(t*0.055+d.ph)*38;
  if(groundHeight(x,z)<WATER_Y+0.5)return;
  const yaw=Math.atan2(Math.cos(t*0.07+d.ph),-Math.sin(t*0.055+d.ph));
  const y=groundHeight(x,z),c=Math.cos(yaw),s=Math.sin(yaw),
        L=(dx,dy,dz)=>[x+dx*c+dz*s,y+dy,z-dx*s+dz*c];
  let p=L(0,1.55,0);part('box',p[0],p[1],p[2],0.85,0.95,2.1,hex('#a97a4e'),yaw);
  p=L(0,2.25,1.25);part('box',p[0],p[1],p[2],0.45,1.1,0.7,hex('#a97a4e'),yaw,0.6);
  p=L(0,2.85,1.65);part('box',p[0],p[1],p[2],0.42,0.5,0.85,hex('#b98a5a'),yaw);
  for(const side of[-1,1]){p=L(side*0.3,3.45,1.4);
    part('cyl',p[0],p[1],p[2],0.09,0.95,0.09,hex('#e8dcc0'),yaw,0.3,side*0.55);}
  for(const[dx,dz]of[[-0.3,0.8],[0.3,0.8],[-0.3,-0.8],[0.3,-0.8]]){
    p=L(dx,0.62,dz);part('box',p[0],p[1],p[2],0.22,1.25,0.24,hex('#96703f'),yaw);}
}
function drawBirds(t){
  for(let i=0;i<14;i++){
    const a=t*0.045+i*0.9,cx=Math.sin(i*7.3)*260,cz=Math.cos(i*5.1)*260;
    const x=cx+Math.cos(a)*(70+i*7),z=cz+Math.sin(a)*(70+i*7),y=74+Math.sin(t*0.7+i)*6+i*1.6;
    const yaw=-a,flap=Math.sin(t*9+i*2)*0.65;
    for(const side of[-1,1])
      part('box',x+Math.cos(yaw)*side*1.15,y,z-Math.sin(yaw)*side*1.15,
        2.3,0.1,0.75,hex('#33415e'),yaw,0,side*flap);
    part('sphere',x,y,z,0.55,0.45,1.05,hex('#e8e3d0'),yaw);
  }
}
function drawWindmillSails(t){
  const W=place('windmill'),y=groundHeight(W.x,W.z)+21.5,z=W.z+6.4;
  for(let i=0;i<4;i++){const a=t*0.55+i*Math.PI/2;
    const x=W.x+Math.cos(a)*8.6,yy=y+Math.sin(a)*8.6;
    part('box',x,yy,z,1.9,15.5,0.22,C.cream,0,0,a+Math.PI/2);
    part('box',W.x+Math.cos(a)*4.3,y+Math.sin(a)*4.3,z-0.15,0.4,8.6,0.3,C.woodD,0,0,a+Math.PI/2);}
  part('sphere',W.x,y,z+0.3,1.5,1.5,1.5,C.woodD);
}
function drawShrineFlames(t){
  for(const s of SHRINES){
    if(s.lit){const f=1+Math.sin(t*7+s.id*2)*0.16;
      part('sphere',s.x,s.y+3.4,s.z,1.7*f,2.1*f,1.7*f,C.gold,0,0,0,1.15);
      part('sphere',s.x,s.y+3.6,s.z,0.95*f,1.3*f,0.95*f,WHITE,0,0,0,1.3);
      part('cyl',s.x,s.y+9,s.z,1.15,13,1.15,hex('#ffca66'),0,0,0,0.5);}
    else part('sphere',s.x,s.y+3.4,s.z,0.55,0.7,0.55,hex('#8c93a8'),0,0,0,0.25);
  }
}
function drawShards(t){
  for(const s of SHARDS){if(s.got)continue;
    const y=Math.max(groundHeight(s.x,s.z),WATER_Y)+2.2+Math.sin(t*2.4+s.x)*0.45;
    part('cone',s.x,y,s.z,0.95,2.1,0.95,C.gold,t*1.8,0,0,0.95);
    part('cone',s.x,y-1.15,s.z,0.95,1.15,0.95,hex('#ffe9a8'),t*1.8,Math.PI,0,0.95);}
}
function drawBeacon(x,z,t){
  const y=groundHeight(x,z);
  part('cyl',x,y+26,z,1.05,52,1.05,C.gold,0,0,0,0.5);
  part('cone',x,y+7+Math.sin(t*2.6)*0.8,z,2.6,4.2,C.gold,t*2,Math.PI,0,0.9);
  const ring=3.6+Math.sin(t*2.6)*0.8;
  part('cyl',x,y+0.5,z,ring,0.5,ring,hex('#ffca66'),0,0,0,0.65);
}
function drawClouds(t,day){
  const col=day>0.35?WHITE:hex('#5a6488');
  for(let i=0;i<26;i++){
    const x=((i*173+t*3.2)%1500)-750,z=((i*311)%1300)-650,y=150+(i%5)*17;
    part('sphere',x,y,z,52+(i%4)*22,17,30+(i%3)*13,col,i,0,0,0.38);
    part('sphere',x+26,y+5,z+7,38,14,24,col,i*2,0,0,0.38);
  }
}
function drawSunMoon(sky){
  const d=900;
  part('sphere',camPos[0]+sky.sun[0]*d,camPos[1]+sky.sun[1]*d,camPos[2]+sky.sun[2]*d,
    64,64,64,sky.day>0.12?hex('#fff3c4'):hex('#e8ecff'),0,0,0,1.5);
}
