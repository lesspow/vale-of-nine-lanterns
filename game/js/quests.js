'use strict';
/* The Lantern Road quest chain: six deliveries that tour every landmark,
   then the nine shrines. Each stage names its giver, target and reward. */
const QUESTS=[
 {title:'Wake in Bramblewick',giver:'Elder Maren',at:[-52,318],reward:0,
  text:'Speak with Elder Maren by the well.',
  lines:[['Elder Maren','You are awake, little courier. The vale has gone dim — nine lantern shrines, nine cold wicks.'],
         ['Elder Maren','Take this parcel of lamp-oil to Bram at Tallow Windmill, west along the road. Bramble the horse is yours — press E beside her to ride.'],
         ['You','West, windmill, lamp-oil. And light every shrine I pass.']]},
 {title:'Oil for the Miller',giver:'Bram the Miller',at:[-322,132],reward:12,
  text:'Carry the lamp-oil west to Bram at Tallow Windmill.',
  lines:[['Bram the Miller','Oil! The sails were creaking like old knees. Here — a letter for Sister Wren at the Listening Stones, east past the village.'],
         ['Bram the Miller','Ride the road or cut across the meadows. Shift to gallop, and mind the lake shore.']]},
 {title:'A Letter for the Stones',giver:'Sister Wren',at:[242,222],reward:14,
  text:'Deliver Bram\u2019s letter to Sister Wren at the Listening Stones.',
  lines:[['Sister Wren','Bram remembers. The stones are listening again — hear that hum? Light the shrine here and they will sing.'],
         ['Sister Wren','Take this tide-chart to Captain Lio at Mothlight Dock, north-east on the lake.']]},
 {title:'The Tide-Chart',giver:'Captain Lio',at:[316,-48],reward:16,
  text:'Bring the tide-chart to Captain Lio at Mothlight Dock.',
  lines:[['Captain Lio','With this chart I can sail the moths home. The Queen at Castle Emberlyn waits for word — north, up the castle hill.'],
         ['Captain Lio','From the high places, hold Space in the air: your mothwing glider will carry you far.']]},
 {title:'Word for the Queen',giver:'Queen Emberlyn',at:[120,-398],reward:20,
  text:'Ride north up the Lantern Road to Queen Emberlyn at Castle Emberlyn.',
  lines:[['Queen Emberlyn','The road is waking, courier. One last errand: my seal to Warden Ash at Pinewatch Tower, far west.'],
         ['Queen Emberlyn','Then light whatever shrines still sleep. The vale will do the rest.']]},
 {title:'The Queen\u2019s Seal',giver:'Warden Ash',at:[-372,-238],reward:24,
  text:'Carry the Queen\u2019s seal west to Warden Ash at Pinewatch Tower.',
  lines:[['Warden Ash','The seal. Then it is true — the Lantern Road runs again.'],
         ['Warden Ash','Finish it, courier: light all nine shrines. The map (M) marks every one.']]},
 {title:'Nine Lanterns',giver:null,at:null,reward:50,
  text:'Light all nine lantern shrines across the vale. Press M for the map.',
  lines:[]},
];
const state={
  started:false,quest:0,shrines:0,shards:0,coin:0,finished:false,rings:0,
  pin:null,dialogue:null,time:0.30,lantern:true,burst:null,finaleAt:-99,
  hearts:5,maxHearts:5,apples:3,
};
function hurt(n,why){
  if(state.hearts<=0)return;
  state.hearts=Math.max(0,state.hearts-n);sfx('splash');
  toast(state.hearts>0?`💔 ${why}  ${'♥'.repeat(state.hearts)}`
    :'💔 The road goes dark… you wake in Bramblewick',2200);
  if(state.hearts<=0){state.hearts=state.maxHearts;state.apples=Math.max(state.apples,2);
    player.x=-60;player.z=368;player.y=groundHeight(-60,368);player.vy=0;}
  updateQuestPanel();
}
function eatApple(){
  if(state.apples<=0){toast('🍎 No apples left — the market stalls sell them',1800);return;}
  if(state.hearts>=state.maxHearts){toast('♥ Already hale and hearty',1400);return;}
  state.apples--;state.hearts=Math.min(state.maxHearts,state.hearts+2);
  sfx('coin');toast(`🍎 Crisp and sweet  ${'♥'.repeat(state.hearts)}`,1600);
  updateQuestPanel();
}
function questTarget(){
  if(state.pin)return state.pin;
  const q=QUESTS[state.quest];
  if(q.at)return{x:q.at[0],z:q.at[1],name:q.giver};
  const next=SHRINES.find(s=>!s.lit);
  return next?{x:next.x,z:next.z,name:'Unlit shrine'}:null;
}
function toast(msg,hold=2600){
  const el=document.getElementById('toast');el.textContent=msg;el.style.opacity=1;
  clearTimeout(toast._t);toast._t=setTimeout(()=>el.style.opacity=0,hold);
}
function say(lines,onDone){
  state.dialogue={lines,i:0,onDone};
  const d=document.getElementById('dialogue');d.style.display='block';
  showLine();
}
function showLine(){
  const[who,text]=state.dialogue.lines[state.dialogue.i];
  document.getElementById('d-name').textContent=who;
  document.getElementById('d-text').textContent=text;
}
function advanceDialogue(){
  if(!state.dialogue)return false;
  state.dialogue.i++;
  if(state.dialogue.i>=state.dialogue.lines.length){
    document.getElementById('dialogue').style.display='none';
    const cb=state.dialogue.onDone;state.dialogue=null;if(cb)cb();
  }else showLine();
  return true;
}
function completeQuest(){
  const q=QUESTS[state.quest];
  if(q.reward){state.coin+=q.reward;toast(`✉ Delivered!  +${q.reward} coin`);sfx('coin');}
  state.quest=Math.min(state.quest+1,QUESTS.length-1);state.pin=null;
  updateQuestPanel();
}
function lightShrine(s){
  s.lit=true;state.shrines++;sfx('shrine');
  state.burst={x:s.x,y:s.y+3.4,z:s.z,start:simT};
  toast(`🏮 Lantern awakened  ${state.shrines} / 9 — its beam joins the vale`,3000);
  if(state.shrines>=9&&!state.finished){
    state.finaleAt=simT;
    state.finished=true;state.coin+=50;
    document.getElementById('end-text').textContent=
      `Every shrine in the vale burns gold, the road hums from Bramblewick to `+
      `Castle Emberlyn, and the moths are coming home over Mothlight Lake. `+
      `You gathered ${state.shards} star shards and earned ${state.coin} coin. The vale is yours to wander.`;
    document.getElementById('ending').style.display='flex';sfx('win');
  }
  updateQuestPanel();
}
function collectRing(r){
  r.got=true;state.rings++;state.coin+=10;sfx('ring');
  state.burst={x:r.x,y:Math.max(groundHeight(r.x,r.z),WATER_Y)+r.dy,z:r.z,start:simT};
  toast(`◎ Sky ring threaded  ${state.rings} / 8   +10 coin`,2200);updateQuestPanel();
}
function collectShard(s){
  s.got=true;state.shards++;state.coin+=2;sfx('shard');
  toast(`✦ Star shard  ${state.shards} / 30`,1500);updateQuestPanel();
}
