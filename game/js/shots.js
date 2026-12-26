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
    /* Golden hour on the castle road: hero large in frame, fences and lit
       lantern posts leading the eye to Castle Emberlyn and its great lantern. */
    state.quest=4;state.shrines=5;state.shards=11;state.coin=64;state.rings=2;state.time=0.672;
    SHRINES.forEach((s,i)=>s.lit=i<5);
    player.riding=true;player.speed=15;horse.speed=15;
    pose(146,-280,3.30,0.30,0.12,14.5);
    player.y=groundHeight(player.x,player.z)+2.9;
  }else if(shot==='lanterns'){
    /* Dusk in Bramblewick: the Great Lantern Tree ablaze, festival poles,
       lit windows, shrine beams on the horizon, courier + Bramble foreground. */
    state.quest=6;state.shrines=7;state.shards=22;state.coin=140;state.rings=5;state.time=0.726;
    SHRINES.forEach((s,i)=>s.lit=i<7);
    pose(-58,370,Math.PI,0.10,0.30,17);
    horse.x=-67;horse.z=374;horse.yaw=2.9;
  }else if(shot==='map'){
    state.quest=5;state.shrines=5;state.shards=14;state.coin=86;state.time=0.40;
    SHRINES.forEach((s,i)=>s.lit=i<5);
    pose(40,60,Math.PI,0.2,0.4,20);
    mapOpen=true;$('mapwrap').style.display='flex';
    setTimeout(()=>drawBigMap(player),60);
  }else if(shot==='glide'){
    /* Mothwing glide over Mothlight Lake toward the dock and castle hill. */
    state.quest=4;state.shrines=6;state.shards=19;state.coin=120;state.rings=3;state.time=0.565;
    SHRINES.forEach((s,i)=>s.lit=i<6);
    player.glide=true;player.speed=17;
    pose(268,-6,2.55,2.55+Math.PI+0.55,0.10,15,86);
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
    state.quest=2;state.shrines=4;state.shards=9;state.coin=64;state.rings=1;state.time=0.585;
    SHRINES.forEach((s,i)=>s.lit=i<4);
    pose(32,90,Math.PI,0.28,0.20,17.5);
    horse.x=24;horse.z=95;horse.yaw=2.7;
    say([['Old Tam','Apples, lamp-oil, ribbons for Bramble — the whole vale passes my stall.']]);
  }else if(shot==='shrine'){
    /* Dusk at a lit lantern shrine: fireflies, hanging lanterns, village glow. */
    state.quest=6;state.shrines=7;state.shards=22;state.coin=140;state.time=0.745;
    SHRINES.forEach((s,i)=>s.lit=i<7);
    pose(-52,296,Math.PI,0.42,0.24,21);
    horse.x=-66;horse.z=300;horse.yaw=2.8;
  }
  updateQuestPanel();
})();
