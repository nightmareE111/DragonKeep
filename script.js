(() => {
  "use strict";
  const KEY = "dragonkeep_save_v2";
  const OLD_KEY = "dragonkeep_save_v1";
  const NORMAL_GROWTH_SECONDS = 14 * 86400;
  const FAST_GROWTH_SECONDS = 120;
  const STAGES = [
    { name: "Egg", title: "The mysterious egg", line: "A quiet warmth pulses beneath the shell.", at: 0 },
    { name: "Baby", title: "Baby dragon", line: "A pair of curious eyes watches the cave.", at: 0.08 },
    { name: "Young", title: "Young dragon", line: "Small wings are learning what they are for.", at: 0.22 },
    { name: "Adult", title: "Adult dragon", line: "The cave feels a little smaller now.", at: 0.48 },
    { name: "Ancient", title: "Ancient dragon", line: "Old as the mountain. Still fond of company.", at: 0.75 }
  ];
  const $ = id => document.getElementById(id);
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const status = document.querySelector(".save-status");

  function freshSave() {
    const now = Date.now();
    return { version: 2, ageSeconds: 0, lastUpdateAt: now, fastMode: false,
      hunger: 100, happiness: 100, lastNeedsAt: now, xp: 0, name: "Ember" };
  }
  function loadSave() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const s = JSON.parse(raw);
        if (s && s.version === 2 && Number.isFinite(s.ageSeconds) && Number.isFinite(s.lastUpdateAt)) {
          return { ...freshSave(), ...s, ageSeconds: Math.max(0, s.ageSeconds),
            hunger: clamp(Number(s.hunger) || 0, 0, 100), happiness: clamp(Number(s.happiness) || 0, 0, 100),
            xp: Math.max(0, Number(s.xp) || 0), fastMode: Boolean(s.fastMode),
            name: typeof s.name === "string" && s.name.trim() ? s.name.slice(0, 18) : "Ember" };
        }
      }
      const oldRaw = localStorage.getItem(OLD_KEY);
      if (oldRaw) {
        const old = JSON.parse(oldRaw);
        if (old && Number.isFinite(old.plantedAt)) {
          const duration = old.fastMode ? FAST_GROWTH_SECONDS : NORMAL_GROWTH_SECONDS;
          const progress = clamp((Date.now() - old.plantedAt) / 1000 / duration, 0, 1);
          const migrated = freshSave();
          migrated.ageSeconds = progress * NORMAL_GROWTH_SECONDS;
          migrated.fastMode = Boolean(old.fastMode);
          migrated.xp = Math.max(0, Number(old.xp) || 0);
          migrated.name = typeof old.name === "string" ? old.name : "Ember";
          return migrated;
        }
      }
    } catch (error) { console.warn("DragonKeep save could not be read; starting a fresh save.", error); }
    return freshSave();
  }

  let dragon = loadSave();
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(dragon));
      if (status) status.innerHTML = '<span class="status-dot"></span> WORLD SAVED';
    } catch (error) {
      if (status) status.textContent = "SAVE UNAVAILABLE";
      console.warn("DragonKeep could not save progress.", error);
    }
  }
  function updateElapsed() {
    const now = Date.now();
    const elapsed = clamp((now - dragon.lastUpdateAt) / 1000, 0, 2592000);
    dragon.ageSeconds += elapsed * (dragon.fastMode ? NORMAL_GROWTH_SECONDS / FAST_GROWTH_SECONDS : 1);
    const needsElapsed = clamp((now - dragon.lastNeedsAt) / 1000, 0, 2592000);
    dragon.hunger = clamp(dragon.hunger - needsElapsed / 28800 * 100, 0, 100);
    dragon.happiness = clamp(dragon.happiness - needsElapsed / 43200 * 100, 0, 100);
    dragon.lastUpdateAt = now;
    dragon.lastNeedsAt = now;
    save();
  }
  const growth = () => clamp(dragon.ageSeconds / NORMAL_GROWTH_SECONDS, 0, 1);
  function stageIndex() {
    let index = 0;
    STAGES.forEach((stage, i) => { if (growth() >= stage.at) index = i; });
    return index;
  }
  function formatAge(seconds) {
    const days = Math.floor(seconds / 86400), hours = Math.floor(seconds % 86400 / 3600);
    const minutes = Math.floor(seconds % 3600 / 60);
    return days + "d " + hours + "h " + minutes + "m";
  }
  function setMessage(text) { $("message").textContent = text; }

  function drawDragon() {
    const canvas = $("dragonCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d"), w = canvas.width, h = canvas.height, t = Date.now() / 1000;
    const stage = stageIndex();
    ctx.clearRect(0, 0, w, h); ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "#111923"; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#18232b"; ctx.fillRect(0, 0, w, 77);
    ctx.fillStyle = "#202d34";
    for (let x = 0; x < w; x += 16) {
      ctx.fillRect(x, 0, 8, 7 + ((x * 7) % 13));
      ctx.fillRect(x + 8, 69 + ((x * 3) % 9), 8, 8);
    }
    ctx.fillStyle = "#35403b"; ctx.fillRect(0, 91, w, 29);
    ctx.fillStyle = "#59604b"; ctx.fillRect(0, 91, w, 3);
    ctx.fillStyle = "#26343a";
    [[12,88],[28,97],[48,91],[116,95],[143,87]].forEach(([x,y]) => ctx.fillRect(x,y,5,3));
    [[19,61],[137,54],[151,77]].forEach(([x,y], i) => {
      ctx.fillStyle = i === 1 ? "#9a8ac0" : "#76a9a0";
      ctx.fillRect(x,y,3,8); ctx.fillRect(x-2,y+3,7,3);
      ctx.fillStyle = "#c0c7a0"; ctx.fillRect(x+1,y+1,1,3);
    });
    ctx.fillStyle = "#49352c"; ctx.fillRect(54,83,53,10);
    ctx.fillStyle = "#75503a"; ctx.fillRect(60,85,40,4);
    for (let i=0;i<7;i++) {
      const x=(i*29+Math.floor(t*(i%2?5:3)))%w, y=22+((i*19+Math.floor(t*4))%55);
      ctx.fillStyle=i%3===0?"#d5ad70":"#78938b"; ctx.fillRect(x,y,1,1);
    }
    ctx.save(); ctx.translate(0, Math.sin(t*2.1)*(stage===0?.5:1.5));
    if (stage===0) {
      ctx.fillStyle="#493c38"; ctx.fillRect(65,57,30,30);
      ctx.fillStyle="#b98b59"; ctx.fillRect(69,52,22,38); ctx.fillRect(66,60,28,24);
      ctx.fillStyle="#e0bd7d"; ctx.fillRect(71,56,17,27);
      ctx.fillStyle="#8e674d"; [[72,63],[84,72],[75,79],[87,61]].forEach(([x,y])=>ctx.fillRect(x,y,2,2));
      ctx.fillStyle="#f1d69a"; ctx.fillRect(75,56,5,2);
    } else {
      const scale=[0,.65,.86,1.12,1.22][stage], body=stage>=3?"#547d69":"#6f9b78";
      const shade=stage>=3?"#355a50":"#476f61", wing=stage>=4?"#8b7898":"#527568";
      ctx.translate(80,88); ctx.scale(scale,scale); ctx.translate(-80,-88);
      ctx.fillStyle=shade; ctx.fillRect(57,72,16,8); ctx.fillRect(50,68,10,5); ctx.fillRect(46,65,7,4);
      ctx.fillStyle=body; ctx.fillRect(65,65,31,19); ctx.fillRect(72,59,22,13);
      ctx.fillStyle="#8eae83"; ctx.fillRect(72,76,18,6);
      ctx.fillStyle=shade; ctx.fillRect(69,82,8,7); ctx.fillRect(88,81,8,8);
      ctx.fillStyle="#d3b68a"; ctx.fillRect(69,87,3,2); ctx.fillRect(91,87,3,2);
      ctx.fillStyle=body; ctx.fillRect(86,54,13,19); ctx.fillRect(91,48,15,13);
      ctx.fillRect(101,53,10,7); ctx.fillRect(106,57,7,4);
      ctx.fillStyle="#d7c39a"; ctx.fillRect(92,43,3,8); ctx.fillRect(90,41,3,3);
      ctx.fillRect(101,44,3,7); ctx.fillRect(103,42,3,3);
      ctx.fillStyle="#171d20"; ctx.fillRect(103,51,3,3);
      ctx.fillStyle="#e6bd63"; ctx.fillRect(104,51,1,2);
      ctx.fillStyle="#b4c08c"; ctx.fillRect(108,59,3,1);
      ctx.fillStyle=wing;
      if(stage===1) {
        ctx.fillRect(57,59,15,10); ctx.fillRect(54,55,5,7);
        ctx.fillStyle="#8eb08a"; ctx.fillRect(62,62,8,4);
      } else {
        ctx.fillRect(54,49,24,22); ctx.fillRect(48,46,8,10);
        ctx.fillRect(59,43,5,9); ctx.fillRect(70,46,5,8);
        ctx.fillStyle=shade; ctx.fillRect(58,53,16,13);
        ctx.fillStyle=body; ctx.fillRect(59,54,3,10); ctx.fillRect(66,50,3,13);
      }
      if(stage===4) {
        ctx.fillStyle="#d8c18b"; ctx.fillRect(88,39,3,7); ctx.fillRect(86,37,3,3);
        ctx.fillRect(106,40,3,7); ctx.fillRect(108,38,3,3);
        ctx.fillRect(77,69,3,3); ctx.fillRect(84,73,3,3);
      }
      if(stage===1 && Math.sin(t*3)>.85) { ctx.fillStyle="#f0d68e"; ctx.fillRect(114,55,2,2); }
    }
    ctx.restore();
  }

  function render() {
    const progress=growth(), index=stageIndex(), stage=STAGES[index], next=STAGES[index+1];
    $("stageName").textContent=stage.title; $("sceneName").textContent=stage.title.toUpperCase();
    $("sceneCaption").textContent=stage.line; $("age").textContent=formatAge(dragon.ageSeconds);
    $("growthPercent").textContent=Math.floor(progress*100)+"%"; $("growthBar").style.width=(progress*100)+"%";
    $("nextStage").textContent=next?"Next: "+next.name+" Dragon":"Final form reached";
    $("remaining").textContent=next?formatAge(Math.max(0,next.at*NORMAL_GROWTH_SECONDS-dragon.ageSeconds))+" to go":"The legend is complete";
    $("hungerValue").textContent=Math.round(dragon.hunger)+"%"; $("hungerBar").style.width=dragon.hunger+"%";
    $("happinessValue").textContent=Math.round(dragon.happiness)+"%"; $("happinessBar").style.width=dragon.happiness+"%";
    $("xpValue").textContent=Math.floor(dragon.xp)+" XP"; $("xpBar").style.width=(dragon.xp%100)+"%";
    $("totalXP").textContent=Math.floor(dragon.xp)+" XP"; $("dragonName").textContent=dragon.name;
    $("worldTime").textContent=formatAge(dragon.ageSeconds);
    $("speedBtn").textContent="FAST MODE: "+(dragon.fastMode?"ON":"OFF");
    $("speedBtn").setAttribute("aria-pressed",String(dragon.fastMode));
    document.querySelectorAll(".timeline-stage").forEach((el,i)=>{
      el.classList.toggle("unlocked",i<=index); el.classList.toggle("current",i===index);
    });
    $("hungerText").textContent=dragon.hunger<25?"A rumbling stomach. Time for a snack.":dragon.hunger<60?"Your dragon could eat soon.":"Your dragon is well fed.";
    $("happinessText").textContent=dragon.happiness<25?"It seems a little lonely.":dragon.happiness<60?"A little attention would help.":"Your dragon is in good spirits.";
    drawDragon();
  }

  function act(kind) {
    updateElapsed();
    if(kind==="feed") {
      if(dragon.hunger>=98) { setMessage(dragon.name+" is full. Save the snack for later."); return; }
      dragon.hunger=clamp(dragon.hunger+34,0,100); dragon.happiness=clamp(dragon.happiness+3,0,100);
      dragon.xp+=2; setMessage(dragon.name+" happily crunches a cave beetle. Lovely.");
    } else {
      dragon.happiness=clamp(dragon.happiness+22,0,100); dragon.xp+=4;
      setMessage(dragon.name+" leans into your hand. It knows you.");
    }
    dragon.lastNeedsAt=Date.now(); save(); render();
  }
  $("feedBtn").addEventListener("click",()=>act("feed"));
  $("petBtn").addEventListener("click",()=>act("pet"));
  $("speedBtn").addEventListener("click",()=>{
    updateElapsed();
    dragon.fastMode=!dragon.fastMode; save(); render();
    setMessage(dragon.fastMode?"Fast Mode is on. Time moves quickly for testing.":"Back to the usual pace. Your progress is safe.");
  });
  $("resetBtn").addEventListener("click",()=>{
    if(!window.confirm("Start a new life for your dragon? This will erase the saved world.")) return;
    dragon=freshSave(); save(); render(); setMessage("A new egg rests in the quiet of the cave.");
  });
  updateElapsed(); render();
  setInterval(()=>{updateElapsed();render();},1000);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden){updateElapsed();render();}});
  window.addEventListener("beforeunload",save);
})();