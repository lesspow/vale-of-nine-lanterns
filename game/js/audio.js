'use strict';
/* Procedural WebAudio: soft wind, birdsong, hoofbeats and a pentatonic lute
   that picks a phrase whenever the road feels quiet. No audio files. */
let AC=null,master=null,lastNote=0;
function initAudio(){
  if(AC)return;
  try{AC=new(window.AudioContext||window.webkitAudioContext)();}catch(e){return;}
  master=AC.createGain();master.gain.value=0.5;master.connect(AC.destination);
  const len=AC.sampleRate*2,buf=AC.createBuffer(1,len,AC.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
  const wind=AC.createBufferSource();wind.buffer=buf;wind.loop=true;
  const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=420;
  const g=AC.createGain();g.gain.value=0.045;
  const lfo=AC.createOscillator();lfo.frequency.value=0.07;
  const lg=AC.createGain();lg.gain.value=0.025;
  lfo.connect(lg);lg.connect(g.gain);
  wind.connect(f);f.connect(g);g.connect(master);wind.start();lfo.start();
}
function tone(freq,dur,type='sine',vol=0.16,slide=0){
  if(!AC)return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;
  o.type=type;o.frequency.setValueAtTime(freq,t);
  if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,freq+slide),t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+0.02);
}
function sfx(kind){
  if(!AC)return;
  if(kind==='coin'){tone(988,0.14,'triangle',0.14);setTimeout(()=>tone(1319,0.22,'triangle',0.14),90);}
  else if(kind==='shard')tone(1568,0.35,'sine',0.15,700);
  else if(kind==='ring'){[784,1047,1568].forEach((f,i)=>setTimeout(()=>tone(f,0.55,'sine',0.14),i*90));}
  else if(kind==='shrine'){[523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,0.7,'triangle',0.15),i*130));}
  else if(kind==='win'){[392,523,659,784,1047,1319].forEach((f,i)=>setTimeout(()=>tone(f,0.9,'triangle',0.16),i*170));}
  else if(kind==='step')tone(90+Math.random()*30,0.07,'sine',0.05,-30);
  else if(kind==='hoof')tone(65+Math.random()*20,0.09,'sine',0.11,-25);
  else if(kind==='splash')tone(300,0.25,'sine',0.07,-190);
  else if(kind==='bird'){const f=2200+Math.random()*900;tone(f,0.12,'sine',0.035,500);
    setTimeout(()=>tone(f*1.12,0.1,'sine',0.03,-350),150);}
}
const LUTE=[262,294,330,392,440,523,587,659];
function ambientMusic(t,day){
  if(!AC||t-lastNote<3.4)return;lastNote=t;
  if(Math.random()<0.4)return;
  const base=LUTE[Math.floor(Math.random()*5)];
  [0,2,4].forEach((s,i)=>setTimeout(()=>tone(base*Math.pow(2,[0,4,7][i]/12),1.6,'triangle',0.055),i*340));
  if(day>0.4&&Math.random()<0.5)sfx('bird');
}
