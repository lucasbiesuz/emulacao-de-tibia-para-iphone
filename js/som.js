'use strict';
// Efeitos sonoros gerados na hora, sem arquivos. O navegador só libera o som depois do primeiro toque.
let ac=null,mute=false;const lastS={};
try{mute=localStorage.getItem('infinda-som')=='0'}catch{}
function wake(){if(mute)return;try{ac??=new(window.AudioContext||window.webkitAudioContext)();if(ac.state=='suspended')ac.resume().catch(()=>{})}catch{}}
for(const e of['pointerup','keydown'])addEventListener(e,wake);
function note(f,t,d,v=.08,type='triangle',f2=f){const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,s);o.frequency.exponentialRampToValueAtTime(f2,s+d);g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(g).connect(ac.destination);o.start(s);o.stop(s+d+.02)}
const SONS={hit:()=>note(210+Math.random()*50,0,.07,.045,'square',90),hurt:()=>note(130,0,.13,.06,'sawtooth',65),coin:()=>{note(880,0,.07);note(1320,.07,.14)},page:()=>[523,659,784].forEach((f,i)=>note(f,i*.09,.25,.06,'sine')),
 level:()=>[392,523,659,784].forEach((f,i)=>note(f,i*.1,.3,.08)),relic:()=>[659,784,988,1319,1568].forEach((f,i)=>note(f,i*.08,.4,.06,'sine')),fall:()=>[330,262,196,131].forEach((f,i)=>note(f,i*.16,.3,.08)),event:()=>[147,156,147].forEach((f,i)=>note(f,i*.28,.5,.09,'sawtooth',f*.97))};
sfx=n=>{if(mute||!ac||ac.state!='running'||document.hidden)return;const t=performance.now();if(t-(lastS[n]||-999)<90)return;lastS[n]=t;try{SONS[n]()}catch{}};
function setMute(v){mute=v;try{localStorage.setItem('infinda-som',v?'0':'1')}catch{}if(!v)wake()}
