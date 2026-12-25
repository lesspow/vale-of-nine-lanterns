'use strict';
/* Screenshot poses (?shot=cover|map|glide|village): real renders of the game
   itself, frozen at composed moments that show map, character, route,
   landmarks, task and vehicle at a glance. */
(function(){
  const shot=new URLSearchParams(location.search).get('shot');
  if(!shot)return;
  state.started=true;$('title').style.display='none';
  window.__shotFreeze=true;simT=42;
  const pose=(x,z,yaw,camYaw,pitch,dist,y=null)=>{
    player.x=x;player.z=z;player.yaw=yaw;player.camYaw=camYaw;
    player.camPitch=pitch;player.camDist=dist;player.speed=0;
    player.y=y===null?groundHeight(x,z):y;
    horse.x=x;horse.z=z;horse.yaw=yaw;horse.speed=0;
  };
  if(shot==='cover'){
    /* Riding the Lantern Road south: village behind, castle + beacon ahead,
       windmill country to the right, quest + minimap + route on screen. */
    state.quest=4;state.shrines=3;state.shards=7;state.coin=40;state.time=0.64;
    SHRINES[0].lit=SHRINES[1].lit=SHRINES[2].lit=true;
    player.riding=true;player.speed=13;horse.speed=13;
    pose(148,-168,3.32,0.32,0.16,18);
    player.y=groundHeight(player.x,player.z)+2.9;
  }else if(shot==='map'){
    state.quest=5;state.shrines=5;state.shards=14;state.coin=86;state.time=0.40;
    SHRINES.forEach((s,i)=>s.lit=i<5);
    pose(40,60,Math.PI,0.2,0.4,20);
    mapOpen=true;$('mapwrap').style.display='flex';
    setTimeout(()=>drawBigMap(player),60);
  }else if(shot==='glide'){
    /* Mothwing glide over Mothlight Lake toward the dock and castle hill. */
    state.quest=4;state.shrines=6;state.shards=19;state.coin=120;state.time=0.60;
    SHRINES.forEach((s,i)=>s.lit=i<6);
    player.glide=true;player.speed=17;
    pose(268,-6,2.55,2.55+Math.PI+0.55,0.13,16,86);
    horse.x=316;horse.z=-44;
  }else if(shot==='village'){
    /* Dusk in Bramblewick: talking with Elder Maren, shrines glowing. */
    state.quest=0;state.shrines=1;state.shards=3;state.coin=12;state.time=0.70;
    SHRINES[0].lit=true;
    pose(-44,350,Math.PI,0.48,0.30,25);
    horse.x=-58;horse.z=342;horse.yaw=2.9;
    say([['Elder Maren','Nine shrines, little courier — light them all, and bring the dusk home.']]);
  }else if(shot==='market'){
    /* Crossroads Market at golden hour: striped stalls, bunting, merchant. */
    state.quest=2;state.shrines=2;state.shards=9;state.coin=64;state.time=0.66;
    SHRINES[0].lit=SHRINES[1].lit=true;
    pose(34,92,Math.PI,0.30,0.26,23);
    horse.x=26;horse.z=96;horse.yaw=2.7;
    say([['Old Tam','Apples, lamp-oil, ribbons for Bramble — the whole vale passes my stall, courier.']]);
  }else if(shot==='shrine'){
    /* Dusk at a lit lantern shrine: fireflies, hanging lanterns, village glow. */
    state.quest=6;state.shrines=7;state.shards=22;state.coin=140;state.time=0.745;
    SHRINES.forEach((s,i)=>s.lit=i<7);
    pose(-52,296,Math.PI,0.42,0.24,21);
    horse.x=-66;horse.z=300;horse.yaw=2.8;
  }
  updateQuestPanel();
})();
