'use strict';
/* HUD: quest panel, compass ribbon, circular minimap and the parchment map.
   Both maps paint the real heightfield, so roads, lake and landmarks match. */
const $=id=>document.getElementById(id);
function updateQuestPanel(){
  const q=QUESTS[state.quest];
  $('q-title').textContent=q.title;$('q-text').textContent=q.text;
  $('st-shrine').textContent=`${state.shrines} / 9`;
  $('st-shard').textContent=`${state.shards} / 30`;
  $('st-ring').textContent=`${state.rings} / 8`;
  $('st-coin').textContent=state.coin;
  $('hearts').innerHTML='♥'.repeat(state.hearts)+
    `<span class="dim">${'♥'.repeat(state.maxHearts-state.hearts)}</span>`;
  $('hb-shard').textContent=state.shards;
  $('hb-apple').textContent=`${state.apples} · Q`;
  $('hb-quest').textContent=`${Math.min(state.quest+1,6)}/6`;
}
/* Pre-render the vale once onto an offscreen canvas; maps blit from it. */
const mapArt=document.createElement('canvas');mapArt.width=mapArt.height=512;
(function paintVale(){
  const g=mapArt.getContext('2d'),img=g.createImageData(512,512);
  for(let j=0;j<512;j++)for(let i=0;i<512;i++){
    const x=-WORLD+i/512*WORLD*2,z=-WORLD+j/512*WORLD*2,h=groundHeight(x,z);
    let r,gg,b;
    if(h<WATER_Y){r=47;gg=127;b=168;}
    else{const c=terrainColor(x,z,h,0.2);r=c[0]*255;gg=c[1]*255;b=c[2]*255;}
    const k=(j*512+i)*4;img.data[k]=r;img.data[k+1]=gg;img.data[k+2]=b;img.data[k+3]=255;
  }
  g.putImageData(img,0,0);
  g.strokeStyle='rgba(255,233,180,0.95)';g.lineWidth=4;g.lineJoin='round';
  g.beginPath();
  ROAD_SAMPLES.forEach((p,i)=>{const u=(p[0]+WORLD)/(WORLD*2)*512,v=(p[1]+WORLD)/(WORLD*2)*512;
    i?g.lineTo(u,v):g.moveTo(u,v);});
  g.stroke();
})();
const w2m=(x,z,w,h)=>[(x+WORLD)/(WORLD*2)*w,(z+WORLD)/(WORLD*2)*h];
function drawRoute(g,w,h,px,pz){
  const t=questTarget();if(!t)return;
  const[a,b]=w2m(px,pz,w,h),[c,d]=w2m(t.x,t.z,w,h);
  g.save();g.strokeStyle='#ffd76a';g.lineWidth=4;g.setLineDash([11,8]);
  g.shadowColor='rgba(255,190,60,.9)';g.shadowBlur=7;
  g.beginPath();g.moveTo(a,b);
  g.quadraticCurveTo((a+c)/2,(b+d)/2-26,c,d);g.stroke();g.restore();
  g.font='24px Georgia';g.textAlign='center';g.fillText('◆',c,d-12);
}
function drawMinimap(player){
  const g=$('minimap').getContext('2d'),S=190,view=340;
  g.clearRect(0,0,S,S);g.save();
  g.beginPath();g.arc(S/2,S/2,S/2-2,0,7);g.clip();
  const scale=S/view,src=view/(WORLD*2)*512;
  const cx=(player.x+WORLD)/(WORLD*2)*512,cz=(player.z+WORLD)/(WORLD*2)*512;
  g.drawImage(mapArt,cx-src/2,cz-src/2,src,src,0,0,S,S);
  const rel=(x,z)=>[S/2+(x-player.x)*scale,S/2+(z-player.z)*scale];
  const t=questTarget();
  if(t){const[a,b]=rel(player.x,player.z),[c,d]=rel(t.x,t.z);
    g.strokeStyle='#ffd76a';g.lineWidth=3.4;g.setLineDash([8,6]);
    g.beginPath();g.moveTo(a,b);g.lineTo(clamp(c,8,S-8),clamp(d,8,S-8));g.stroke();g.setLineDash([]);
    g.fillStyle='#ffd76a';g.font='19px Georgia';g.textAlign='center';
    g.fillText('◆',clamp(c,14,S-14),clamp(d,20,S-8));}
  for(const s of SHRINES){const[a,b]=rel(s.x,s.z);
    if(a<0||a>S||b<0||b>S)continue;g.font='15px Georgia';g.fillText(s.lit?'🏮':'·',a,b);}
  for(const p of PLACES){const[a,b]=rel(p.x,p.z);
    if(a<6||a>S-6||b<6||b>S-6)continue;g.font='17px Georgia';g.fillText(p.icon,a,b+6);}
  g.translate(S/2,S/2);g.rotate(Math.atan2(Math.sin(player.yaw),-Math.cos(player.yaw))+Math.PI);
  g.fillStyle='#fff3d6';g.strokeStyle='#7a4a1e';g.lineWidth=2;
  g.beginPath();g.moveTo(0,-13);g.lineTo(8,10);g.lineTo(0,4);g.lineTo(-8,10);g.closePath();
  g.fill();g.stroke();g.restore();
}
function drawBigMap(player){
  const cv=$('bigmap'),g=cv.getContext('2d'),w=cv.width,h=cv.height;
  g.fillStyle='#e9d9ae';g.fillRect(0,0,w,h);
  const side=Math.min(w,h)-24,ox=(w-side)/2,oy=(h-side)/2;
  g.drawImage(mapArt,ox,oy,side,side);
  g.strokeStyle='#8a6a3a';g.lineWidth=3;g.strokeRect(ox,oy,side,side);
  const M=(x,z)=>[ox+(x+WORLD)/(WORLD*2)*side,oy+(z+WORLD)/(WORLD*2)*side];
  g.save();g.translate(ox,oy);g.scale(side/w,side/h);
  drawRoute(g,w,h,player.x,player.z);g.restore();
  g.textAlign='center';
  for(const s of SHRINES){const[a,b]=M(s.x,s.z);g.font='21px Georgia';
    g.fillText(s.lit?'🏮':'🕯',a,b+7);}
  for(const s of SHARDS){if(s.got)continue;const[a,b]=M(s.x,s.z);
    g.fillStyle='#c98a1e';g.font='14px Georgia';g.fillText('✦',a,b+5);}
  for(const p of PLACES){const[a,b]=M(p.x,p.z);
    g.font='27px Georgia';g.fillText(p.icon,a,b);
    g.font='700 16px Georgia';g.fillStyle='#2e2114';
    g.strokeStyle='rgba(245,230,190,.9)';g.lineWidth=4;
    g.strokeText(p.name,a,b+24);g.fillText(p.name,a,b+24);}
  const[px,pz]=M(player.x,player.z);
  g.fillStyle='#c23b4e';g.strokeStyle='#fff3d6';g.lineWidth=3;
  g.beginPath();g.arc(px,pz,10,0,7);g.fill();g.stroke();
  g.font='700 17px Georgia';g.fillStyle='#2e2114';g.fillText('YOU',px,pz-18);
  g.font='30px Georgia';g.fillText('🧭 N',ox+side-42,oy+40);
}
function updateCompass(yaw){
  const pts=['N','·','NE','·','E','·','SE','·','S','·','SW','·','W','·','NW','·'];
  let s='';const base=Math.round(((yaw+Math.PI)/(Math.PI*2))*16);
  for(let i=-4;i<=4;i++)s+=pts[((base+i)%16+16)%16]+'   ';
  $('compass-strip').textContent=s;
}
$('bigmap').addEventListener('click',e=>{
  const r=e.target.getBoundingClientRect(),side=Math.min(r.width,r.height)-24*r.width/760;
  const ox=(r.width-side)/2,oy=(r.height-side)/2;
  const x=((e.clientX-r.left-ox)/side)*WORLD*2-WORLD;
  const z=((e.clientY-r.top-oy)/side)*WORLD*2-WORLD;
  let best=null,bd=1e9;
  for(const p of PLACES){const d=dist2(x,z,p.x,p.z);if(d<bd){bd=d;best=p;}}
  if(best&&bd<130*130){state.pin={x:best.x,z:best.z,name:best.name};
    toast(`📌 Route pinned: ${best.name}`,1600);}
});
