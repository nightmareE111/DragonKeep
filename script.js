(() => {
  'use strict';
  const KEY='dragonkeep_save_v3', DAY=86400, NORMAL=14*DAY, FAST=120;
  const stages=[{at:0,name:'The egg',line:'A little warmth. A very long wait.'},{at:.08,name:'A hatchling',line:'A tiny heartbeat answers from inside.'},{at:.22,name:'A young dragon',line:'The cave is not quite so quiet now.'},{at:.48,name:'A grown dragon',line:'The old stones remember its footsteps.'},{at:.75,name:'An ancient dragon',line:'A legend, still at home in its little cave.'}];
  const $=id=>document.getElementById(id), clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const fresh=()=>({age:0,last:Date.now(),fast:false});
  function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&Number.isFinite(s.age)&&Number.isFinite(s.last))return{age:Math.max(0,s.age),last:s.last,fast:!!s.fast};const old=JSON.parse(localStorage.getItem('dragonkeep_save_v2'));if(old&&Number.isFinite(old.ageSeconds)&&Number.isFinite(old.lastUpdateAt)){const now=Date.now(),dt=clamp((now-old.lastUpdateAt)/1000,0,30*DAY),fast=!!old.fastMode;return{age:Math.max(0,old.ageSeconds+dt*(fast?NORMAL/FAST:1)),last:now,fast};}}catch(e){}return fresh();}
  let save=load(), lastStage=-1, dirty=false, lastSavedAt=Date.now();
  function accrue(){const now=Date.now(),dt=clamp((now-save.last)/1000,0,30*DAY);save.age+=dt*(save.fast?NORMAL/FAST:1);save.last=now;dirty=true;}
  const progress=()=>clamp(save.age/NORMAL,0,1);
  function stageIndex(){let n=0;for(let i=0;i<stages.length;i++)if(progress()>=stages[i].at)n=i;return n;}
  function fmt(s){const d=Math.floor(s/DAY),h=Math.floor(s%DAY/3600),m=Math.floor(s%3600/60);return `${d}d ${h}h ${m}m`;}
  function saveNow(){try{localStorage.setItem(KEY,JSON.stringify(save));$('saveState').textContent='WORLD SAVED';dirty=false;lastSavedAt=Date.now();}catch(e){$('saveState').textContent='SAVE UNAVAILABLE';}}
  function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
  function polygon(c,points,color){c.fillStyle=color;c.beginPath();c.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)c.lineTo(points[i][0],points[i][1]);c.closePath();c.fill();}
  function drawCave(stage){
    const c=$('cave').getContext('2d');c.imageSmoothingEnabled=false;c.clearRect(0,0,320,180);
    rect(c,0,0,320,180,'#211e1a');
    polygon(c,[[0,0],[320,0],[320,40],[296,34],[276,47],[253,31],[225,43],[205,27],[178,42],[154,24],[130,39],[102,25],[79,43],[55,29],[31,45],[0,34]],'#302a23');
    polygon(c,[[0,0],[66,0],[54,21],[42,41],[35,72],[19,94],[0,102]],'#393126');
    polygon(c,[[320,0],[263,0],[276,20],[285,49],[294,73],[320,91]],'#393126');
    polygon(c,[[0,180],[0,143],[29,133],[53,145],[81,136],[104,150],[134,139],[160,150],[190,137],[217,148],[246,135],[275,146],[299,132],[320,144],[320,180]],'#44382a');
    polygon(c,[[0,180],[0,164],[56,151],[105,162],[159,151],[215,164],[268,151],[320,163],[320,180]],'#594632');
    // Stone seams and a few deliberate mineral flecks; no particle loop or animation.
    [[17,58,17,3],[31,92,11,3],[274,71,19,3],[287,105,13,3],[76,35,10,3],[220,51,13,3],[115,157,16,2],[240,158,14,2]].forEach(([x,y,w,h])=>rect(c,x,y,w,h,'#514536'));
    rect(c,44,119,3,9,'#8d7752');rect(c,48,126,3,5,'#8d7752');rect(c,265,119,3,8,'#9a8055');rect(c,269,124,3,5,'#9a8055');
    // Nest: small, quiet, and deliberately secondary to the cave.
    polygon(c,[[120,145],[127,133],[140,128],[159,128],[175,135],[184,145],[177,151],[127,151]],'#6a4c32');
    [[126,140,14,3],[139,134,22,3],[158,139,20,3],[132,146,39,3],[145,130,15,2]].forEach(([x,y,w,h])=>rect(c,x,y,w,h,'#98704a'));
    if(stage===0){
      // One small egg, only 12 pixels wide.
      rect(c,149,123,22,22,'#382b22');rect(c,153,119,14,29,'#9c7647');rect(c,151,124,18,18,'#c7a36b');rect(c,154,121,12,23,'#dfc18a');rect(c,156,123,5,3,'#f0d9a7');rect(c,152,132,3,4,'#987044');rect(c,165,136,2,3,'#987044');
    }else{
      // Compact hatchling silhouette, still pixel-first and intentionally simple.
      const s=stage>=3?1.25:stage>=2?1.05:.8;c.save();c.translate(160,145);c.scale(s,s);c.translate(-160,-145);
      rect(c,146,131,29,13,'#58745b');rect(c,151,125,20,12,'#73916a');rect(c,165,120,13,11,'#73916a');rect(c,175,125,7,5,'#73916a');
      rect(c,151,141,6,7,'#405b4b');rect(c,169,141,6,7,'#405b4b');rect(c,178,123,2,2,'#e7c779');
      polygon(c,[[148,133],[137,121],[143,139]],'#486650');rect(c,155,124,3,2,'#a9b887');c.restore();
    }
    rect(c,0,174,320,6,'#241f19');
  }
  function render(force=false){
    const p=progress(),i=stageIndex(),next=stages[i+1];
    $('stage').textContent=stages[i].name;$('sceneLine').textContent=stages[i].line;
    $('age').textContent=fmt(save.age);$('percent').textContent=Math.floor(p*100)+'%';$('bar').style.width=(p*100)+'%';
    $('next').textContent=next?'Next: '+next.name:'The legend is complete';$('left').textContent=next?fmt(Math.max(0,next.at*NORMAL-save.age)):'100%';
    $('fast').setAttribute('aria-pressed',String(save.fast));$('fastLabel').textContent=save.fast?'ON':'OFF';
    if(force||i!==lastStage){drawCave(i);lastStage=i;}
  }
  $('fast').addEventListener('click',()=>{accrue();save.fast=!save.fast;saveNow();render(true);});
  $('reset').addEventListener('click',()=>{if(!confirm('Start again with a new egg? Your current cave save will be replaced.'))return;save=fresh();saveNow();render(true);});
  accrue();render(true);saveNow();
  // Update text once a second; the canvas is redrawn only when the life stage changes.
  setInterval(()=>{accrue();render();if(dirty&&Date.now()-lastSavedAt>=10000)saveNow();},1000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){accrue();render();saveNow();}});
  window.addEventListener('pagehide',saveNow);
})();
