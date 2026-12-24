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
    state.quest=4;state.shrines=3;state.shards=7;state.coin=40;state.time=0.34;
    SHRINES[0].lit=SHRINES[1].lit=SHRINES[2].lit=true;
    player.riding=true;player.speed=13;horse.speed=13;
    pose(192,-162,3.40,0.26,0.22,16);
    player.y=groundHeight(player.x,player.z)+2.9;
  }else if(shot==='map'){
    state.quest=5;state.shrines=5;state.shards=14;state.coin=86;state.time=0.40;
    SHRINES.forEach((s,i)=>s.lit=i<5);
    pose(40,60,Math.PI,0.2,0.4,20);
    mapOpen=true;$('mapwrap').style.display='flex';
    setTimeout(()=>drawBigMap(player),60);
  }else if(shot==='glide'){
    /* Mothwing glide over Mothlight Lake toward the dock and castle hill. */
    state.quest=4;state.shrines=6;state.shards=19;state.coin=120;state.time=0.68;
    SHRINES.forEach((s,i)=>s.lit=i<6);
    player.glide=true;player.speed=17;
    pose(268,-6,2.55,2.55+Math.PI+0.55,0.13,16,86);
    horse.x=316;horse.z=-44;
  }else if(shot==='village'){
    /* Dusk in Bramblewick: talking with Elder Maren, shrines glowing. */
    state.quest=0;state.shrines=1;state.shards=3;state.coin=12;state.time=0.70;
    SHRINES[0].lit=true;
    pose(-50,340,Math.PI,0.28,0.20,20);
    horse.x=-58;horse.z=342;horse.yaw=2.9;
    say([['Elder Maren','Nine shrines, little courier — light them all, and bring the dusk home.']]);
  }
  updateQuestPanel();
})();
