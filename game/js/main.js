'use strict';
/* Game loop: third-person courier with weight — acceleration, stamina, slope
   slowdown, swimming, riding Bramble, mothwing gliding, a framing camera and
   a six-minute day. Keyboard + mouse; M opens the parchment map. */
const player={x:-60,z:368,y:0,yaw:Math.PI,vy:0,speed:0,riding:false,glide:false,
  stamina:1,camYaw:Math.PI,camPitch:0.34,camDist:17,camMode:1,stepAcc:0};
const horse={x:-50,z:360,yaw:2.6,speed:0};
player.y=groundHeight(player.x,player.z);
const keys={};let mapOpen=false,lastInteract=null;
addEventListener('keydown',e=>{
  keys[e.code]=true;
  if(e.code==='KeyM'&&state.started)toggleMap();
  if(e.code==='Escape'&&mapOpen)toggleMap();
  if(e.code==='KeyF')state.lantern=!state.lantern;
  if(e.code==='KeyQ'&&state.started)eatApple();
  if(e.code==='Digit1')player.camMode=1;
  if(e.code==='Digit2')player.camMode=2;
  if(e.code==='Digit3')player.camMode=3;
  if(e.code==='KeyE')interact();
  if(['Space','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();
});
addEventListener('keyup',e=>keys[e.code]=false);
let dragging=false,lx=0,ly=0;
canvas.addEventListener('pointerdown',e=>{dragging=true;lx=e.clientX;ly=e.clientY;
  if(state.dialogue)advanceDialogue();});
addEventListener('pointerup',()=>dragging=false);
addEventListener('pointermove',e=>{
  if(!dragging)return;
  player.camYaw-=(e.clientX-lx)*0.0052;
  player.camPitch=clamp(player.camPitch+(e.clientY-ly)*0.004,-0.12,1.15);
  lx=e.clientX;ly=e.clientY;
});
addEventListener('wheel',e=>{player.camDist=clamp(player.camDist+e.deltaY*0.02,8,34);});
function toggleMap(){
  mapOpen=!mapOpen;
  $('mapwrap').style.display=mapOpen?'flex':'none';
  if(mapOpen)drawBigMap(player);
}
$('start').addEventListener('click',()=>{
  state.started=true;$('title').style.display='none';initAudio();
  toast('🏮 The Lantern Road awaits',2400);updateQuestPanel();
});
$('again').addEventListener('click',()=>$('ending').style.display='none');

function nearestInteract(){
  const q=QUESTS[state.quest];
  if(q.giver){const n=NPCS.find(n=>n.name===q.giver);
    if(n&&dist2(player.x,player.z,n.x,n.z)<64)
      return{label:`<b>E</b> — Talk to ${q.giver}`,fn:()=>say(q.lines,completeQuest)};}
  if(dist2(player.x,player.z,40,60)<900)
    return{label:'<b>E</b> — Buy an apple · 5 coin',fn:()=>{
      if(state.coin<5){toast('🪙 Not enough coin for an apple',1600);return;}
      state.coin-=5;state.apples++;sfx('coin');
      toast(`🍎 Apple tucked in the satchel (${state.apples}) — Q to eat`,1800);
      updateQuestPanel();}};
  for(const s of SHRINES)if(!s.lit&&dist2(player.x,player.z,s.x,s.z)<49)
    return{label:'<b>E</b> — Light the lantern shrine',fn:()=>lightShrine(s)};
  if(!player.riding&&dist2(player.x,player.z,horse.x,horse.z)<36)
    return{label:'<b>E</b> — Ride Bramble',fn:()=>{player.riding=true;toast('🐴 Bramble — Shift to gallop',1800);}};
  if(player.riding)return{label:'<b>E</b> — Dismount',fn:()=>{
    player.riding=false;player.x+=Math.cos(player.yaw)*2.4;player.z-=Math.sin(player.yaw)*2.4;}};
  for(const n of NPCS)if(dist2(player.x,player.z,n.x,n.z)<36)
    return{label:`<b>E</b> — Chat with ${n.name}`,fn:()=>say([[n.name,
      ['Fine road weather, courier.','The shrines look brighter already.',
       'Mind the deer by the market road.','Castle Emberlyn is north, past the crossroads.',
       'Star shards glint where the high rocks are.'][Math.floor(Math.random()*5)]]])};
  return null;
}
function interact(){
  if(!state.started||mapOpen)return;
  if(state.dialogue){advanceDialogue();return;}
  const it=nearestInteract();if(it)it.fn();
}

function stepPlayer(dt){
  const fwd=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0);
  const str=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);
  const sprint=(keys.ShiftLeft||keys.ShiftRight)&&player.stamina>0.02;
  const ground=groundHeight(player.x,player.z);
  const swimming=!player.riding&&ground<WATER_Y-1.1&&player.y<WATER_Y+0.4;
  let max=player.riding?(sprint?23:12.5):swimming?4.2:(sprint?11.5:6.8);
  if(player.glide)max=19;
  const want=(fwd||str)?max:0;
  player.speed=lerp(player.speed,want,1-Math.exp(-dt*(player.riding?1.5:5)));
  if(fwd||str){
    const moveYaw=player.camYaw+Math.atan2(str,fwd)+Math.PI;
    player.yaw+=angDiff(moveYaw-player.yaw)*Math.min(1,dt*(player.riding?2.6:9));
  }
  if(sprint&&(fwd||str)&&!player.riding)player.stamina=Math.max(0,player.stamina-dt*0.16);
  else player.stamina=Math.min(1,player.stamina+dt*0.11);
  const slope=(groundHeight(player.x+Math.sin(player.yaw)*3,player.z+Math.cos(player.yaw)*3)-ground)/3;
  const climb=clamp(1-Math.max(0,slope)*0.55,0.35,1);
  const vx=Math.sin(player.yaw)*player.speed*climb,vz=Math.cos(player.yaw)*player.speed*climb;
  player.x=clamp(player.x+vx*dt,-618,618);
  player.z=clamp(player.z+vz*dt,-618,618);
  const g2=groundHeight(player.x,player.z);
  const floor=player.riding?g2+2.9:swimming?WATER_Y-0.7:g2;
  /* jump + mothwing glide */
  if(keys.Space&&player.y<=floor+0.05&&!player.riding&&!swimming)player.vy=8.6;
  player.glide=!!keys.Space&&player.y>floor+3.2&&!player.riding;
  if(player.glide){player.vy=lerp(player.vy,-2.1,dt*3.2);
    player.x+=Math.sin(player.yaw)*7*dt;player.z+=Math.cos(player.yaw)*7*dt;}
  else player.vy-=24*dt;
  const fallSpeed=-player.vy;
  player.y+=player.vy*dt;
  if(player.y<floor){player.y=floor;
    if(fallSpeed>19&&!player.riding&&!swimming)hurt(fallSpeed>27?2:1,'A hard landing!');
    player.vy=0;}
  if(player.riding){horse.x=player.x;horse.z=player.z;horse.yaw=player.yaw;horse.speed=player.speed;}
  else if(dist2(player.x,player.z,horse.x,horse.z)>900){ /* Bramble ambles after you */
    const a=Math.atan2(player.x-horse.x,player.z-horse.z);
    horse.yaw=a;horse.x+=Math.sin(a)*5.5*dt;horse.z+=Math.cos(a)*5.5*dt;horse.speed=5.5;
  }else horse.speed=lerp(horse.speed,0,dt*3);
  player.stepAcc+=player.speed*dt;
  if(player.stepAcc>(player.riding?7.5:4.6)&&player.y<=floor+0.1){
    player.stepAcc=0;sfx(player.riding?'hoof':swimming?'splash':'step');}
  for(const s of SHARDS)if(!s.got&&dist2(player.x,player.z,s.x,s.z)<20&&
      Math.abs(player.y-Math.max(g2,WATER_Y))<7)collectShard(s);
  if(player.glide)for(const r of RINGS)if(!r.got&&
      dist2(player.x,player.z,r.x,r.z)<64&&
      Math.abs(player.y+3-(Math.max(groundHeight(r.x,r.z),WATER_Y)+r.dy))<8)collectRing(r);
  return{swimming,floor};
}

let lastT=performance.now(),simT=0;
function frame(now){
  if(window.__shotFreeze&&(window.__shotDone=(window.__shotDone||0)+1)>2)return;   // screenshot pose: render once
  requestAnimationFrame(frame);
  let dt=Math.min(0.05,(now-lastT)/1000);lastT=now;
  if(window.__shotFreeze)dt=0;
  simT+=dt;
  if(state.started&&!mapOpen&&!state.dialogue&&!window.__shotFreeze)var info=stepPlayer(dt);
  else var info={swimming:false};
  if(state.started)state.time=(state.time+dt/360)%1;
  const sky=skyAt(state.time);
  /* camera: orbit with terrain avoidance; mode 2 close, 3 high survey */
  const dist=player.camMode===2?9:player.camMode===3?30:player.camDist;
  const pitch=player.camMode===3?0.85:player.camPitch;
  const focus=[player.x,player.y+3.1,player.z];
  if(player.speed>2&&!dragging)
    player.camYaw+=angDiff(player.yaw+Math.PI-player.camYaw)*dt*0.55;
  camPos=[focus[0]+Math.sin(player.camYaw)*Math.cos(pitch)*dist,
          focus[1]+Math.sin(pitch)*dist,
          focus[2]+Math.cos(player.camYaw)*Math.cos(pitch)*dist];
  camPos[1]=Math.max(camPos[1],groundHeight(camPos[0],camPos[2])+1.6);
  viewProj=M4.mul(M4.persp(1.02,canvas.width/canvas.height,0.1,2400),
                  M4.look(camPos,focus,[0,1,0]));
  gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
  gl.clearColor(sky.fog[0],sky.fog[1],sky.fog[2],1);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform3fv(LOC.sunDir,sky.sun);gl.uniform3fv(LOC.sunCol,sky.sunCol);
  gl.uniform3fv(LOC.skyCol,sky.skyCol);gl.uniform3fv(LOC.fogCol,sky.fog);
  gl.uniform3fv(LOC.camPos,camPos);
  gl.uniform1f(LOC.fogNear,235);gl.uniform1f(LOC.fogFar,1260);
  drawSkyDome(sky);drawSunMoon(sky,simT);drawClouds(simT,sky.day,sky.dusk);
  drawMesh(terrainMesh,M4.ident());
  drawMesh(valeMesh,M4.ident());
  drawMesh(waterMesh,M4.trs(0,Math.sin(simT*0.8)*0.07,0),[1,1,1],0.12);
  drawWindmillSails(simT);drawShrineFlames(simT);drawShards(simT);drawFireflies(simT,sky.day);
  drawLanternGlow(simT,sky);drawRings(simT);drawButterflies(simT,sky.day);
  for(const n of NPCS)drawVillager(n,simT);
  for(const d of DEER)drawDeer(d,simT);
  drawBirds(simT);
  drawHorse(horse.x,groundHeight(horse.x,horse.z),horse.z,horse.yaw,simT,horse.speed);
  const pose={speed:player.speed,glide:player.glide,ride:player.riding,
    lantern:state.lantern&&(sky.day<0.55||player.glide)};
  drawCourier(player.x,player.riding?player.y-2.9:player.y,player.z,player.yaw,simT,pose);
  const target=questTarget();
  if(state.started&&target)drawBeacon(target.x,target.z,simT);
  /* HUD refresh */
  if(state.started){
    drawMinimap(player);updateCompass(player.camYaw+Math.PI);
    if(target)$('q-dist').textContent=
      `◆ ${target.name} · ${Math.round(Math.hypot(target.x-player.x,target.z-player.z))} m`;
    $('st-stamina').style.width=(player.stamina*100)+'%';
    const hour=Math.floor(state.time*24),phase=hour<5?'night':hour<8?'dawn':hour<17?'day':hour<20?'dusk':'night';
    $('st-mode').textContent=(player.riding?'🐴 Riding Bramble':player.glide?'🦋 Gliding':
      info.swimming?'🏊 Swimming':'🚶 On foot')+` · ${phase}`;
    const it=state.dialogue?null:nearestInteract();
    $('prompt').style.display=it?'block':'none';
    if(it)$('prompt').innerHTML=it.label;
  }
  ambientMusic(simT,sky.day);
}
updateQuestPanel();
requestAnimationFrame(frame);
