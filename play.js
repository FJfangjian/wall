(() => {
  'use strict';
  const canvas=document.querySelector('canvas');if(!canvas)return;
  const panel=document.createElement('aside');panel.id='play-stats';
  panel.innerHTML='<div class="play-score">⚡ <b id="play-score">0</b><small>破壁能量</small></div><div class="play-record">最高纪录 <b id="play-best">0</b> · 硬币 <b id="play-coins">0</b></div><div id="play-mission"></div><div class="play-meter"><i id="play-progress"></i></div><div class="play-tip">点中准星拿暴击 · 连击 10 次开启高能</div>';
  document.querySelector('#fan-ui').append(panel);
  const effects=document.createElement('div');effects.id='play-effects';document.body.append(effects);
  const target=document.createElement('div');target.id='play-target';target.innerHTML='<i></i><span></span>';
  const feverLabel=document.createElement('div');feverLabel.id='fever-label';feverLabel.textContent='前方高能 · 能量翻倍';effects.append(feverLabel);
  let score=0,coins=0,best=0,total=0,hits=0,chain=0,last=0,feverUntil=0,feverUsed=false,mission=0,origin=0;
  let tx=.5,ty=.45;
  try{best=Math.max(0,Number(localStorage.getItem('wall-best-energy'))||0)}catch{}
  const goals=[{label:'热身：击破 8 面墙',kind:'total',need:8},{label:'精准：点中 3 次暴击准星',kind:'hits',need:3},{label:'手速：达成 10 连击',kind:'chain',need:10}];
  function place(){tx=.18+Math.random()*.64;ty=.32+Math.random()*.32;target.style.left=tx*innerWidth+'px';target.style.top=ty*innerHeight+'px'}
  function fx(text,x,y,klass=''){const el=document.createElement('div');el.className='play-float '+klass;el.textContent=text;el.style.left=Math.max(75,Math.min(innerWidth-75,x))+'px';el.style.top=Math.max(80,Math.min(innerHeight-100,y))+'px';if(effects.childElementCount>65)effects.querySelector('.play-float')?.remove();effects.append(el);el.addEventListener('animationend',()=>el.remove(),{once:true})}
  function confetti(x,y){for(let i=0;i<18;i++){const p=document.createElement('i');p.className='play-confetti';p.style.left=x+'px';p.style.top=y+'px';p.style.background=['#fb7299','#00aeec','#ffe27a','#fff'][i%4];p.style.setProperty('--dx',(Math.random()-.5)*500+'px');p.style.setProperty('--dy',(-100-Math.random()*250)+'px');effects.append(p);p.addEventListener('animationend',()=>p.remove(),{once:true})}}
  function progress(){const g=goals[mission%goals.length];return g.kind==='total'?total-origin:g.kind==='hits'?hits-origin:chain}
  function render(){document.querySelector('#play-score').textContent=score;document.querySelector('#play-coins').textContent=coins;document.querySelector('#play-best').textContent=best;const g=goals[mission%goals.length],p=Math.min(g.need,progress());document.querySelector('#play-mission').textContent=g.label+' ('+p+'/'+g.need+')';document.querySelector('#play-progress').style.width=p/g.need*100+'%'}
  function save(){if(score>best){best=score;try{localStorage.setItem('wall-best-energy',String(best))}catch{}}}
  canvas.addEventListener('click',e=>{
    const now=performance.now();const gap=now-last>=1400;if(gap&&chain>0&&shield){shield=false;fx('连击保护生效！',e.clientX,e.clientY-70,'critical')}else if(gap){chain=0}chain++;last=now;total++;
    const critical=false;
    if(critical){hits++;coins+=3;confetti(e.clientX,e.clientY);fx('精准暴击！×3',e.clientX,e.clientY-45,'critical');place()}
    if(chain===1)feverUsed=false;
    if(chain>=10&&!feverUsed&&now>=feverUntil){feverUsed=true;feverUntil=now+6000;effects.classList.add('fever');confetti(innerWidth/2,innerHeight/2);setTimeout(()=>effects.classList.remove('fever'),6000)}
    const fever=now<feverUntil,multiplier=critical?3:1,points=(10+Math.min(chain-1,20)*2)*multiplier*(fever?2:1);score+=points;
    fx('+'+points+' 能量',e.clientX+25,e.clientY+25,fever?'critical':'');
    if(Math.random()<.22){coins++;fx('◈ 硬币 +1',e.clientX-35,e.clientY-15,'coin')}
    const g=goals[mission%goals.length];if(progress()>=g.need){score+=200;coins+=5;fx('挑战完成！+200 能量 · +5 硬币',innerWidth/2,innerHeight*.4,'reward');confetti(innerWidth/2,innerHeight*.5);mission++;const next=goals[mission%goals.length];origin=next.kind==='total'?total:next.kind==='hits'?hits:0}
    const heavyHit=chargeReady&&now<chargeExpiry;
    if(heavyHit){score+=150;chargedHits++;fx('蓄力重击！+150',e.clientX,e.clientY-80,'critical');confetti(e.clientX,e.clientY);award('charge')}chargeReady=false;
    if(lucky>0){lucky--;coins+=2;fx('幸运掉落 · 硬币 +2',e.clientX,e.clientY+55,'coin')}
    if(total%15===0){boxes++;fx('盲盒掉落！去补给站开启',innerWidth/2,innerHeight*.55,'reward')}
    if(total===1)award('first');if(hits>=5)award('precision');if(chain>=20)award('chain');if(total>=100)award('hundred');
    advanceArcade(critical,heavyHit,now);save();render();renderToys();
  });
  const toys=document.createElement('section');toys.id='play-toys';
  toys.innerHTML='<button id="toy-toggle" type="button" aria-expanded="true">破壁补给站 ▾</button><div id="toy-content"><div class="toy-help">长按墙面蓄力，松手重击！</div><div id="toy-status">下一盲盒：还差 15 面墙</div><div class="toy-buttons"><button id="toy-shield" type="button">连击保护 · 6 币</button><button id="toy-lucky" type="button">幸运五击 · 8 币</button><button id="toy-box" type="button" disabled>暂无盲盒</button></div><div id="toy-active"></div><div id="toy-achievements" aria-label="成就收藏"></div></div>';
  document.querySelector('#fan-ui').append(toys);
  const chargeRing=document.createElement('div');chargeRing.id='charge-ring';chargeRing.innerHTML='<b>蓄力中</b>';effects.append(chargeRing);
  let shield=false,lucky=0,boxes=0,chargedHits=0,chargeStart=0,chargeFrame=0,chargePointer=null,chargeReady=false,chargeExpiry=0;
  const earned=new Set();
  try{const saved=JSON.parse(localStorage.getItem('wall-achievements')||'[]');if(Array.isArray(saved))saved.forEach(id=>earned.add(id))}catch{}
  const badges=[['first','初次破壁'],['charge','一拳超人'],['precision','神射手'],['chain','手速达人'],['box','开箱时刻'],['hundred','百墙斩']];
  function award(id){if(earned.has(id))return;earned.add(id);const badge=badges.find(b=>b[0]===id);fx('成就解锁 · '+badge[1],innerWidth/2,innerHeight*.32,'reward');confetti(innerWidth/2,innerHeight*.4);try{localStorage.setItem('wall-achievements',JSON.stringify([...earned]))}catch{}}
  function renderToys(){
    document.querySelector('#toy-status').textContent='下一盲盒：还差 '+(15-total%15)+' 面墙';
    document.querySelector('#toy-box').textContent=boxes?'开盲盒 ×'+boxes:'暂无盲盒';document.querySelector('#toy-box').disabled=!boxes;
    document.querySelector('#toy-shield').disabled=shield||coins<6;document.querySelector('#toy-shield').textContent=shield?'连击保护已装备':'连击保护 · 6 币';
    document.querySelector('#toy-lucky').disabled=lucky>0||coins<8;
    document.querySelector('#toy-active').textContent=[shield?'🛡 保护一次断连':'',lucky?'✦ 幸运剩余 '+lucky+' 击':''].filter(Boolean).join(' · ');
    const collection=document.querySelector('#toy-achievements');collection.replaceChildren();badges.forEach(([id,label])=>{const badge=document.createElement('span');badge.className=earned.has(id)?'earned':'';badge.textContent=(earned.has(id)?'★ ':'☆ ')+label;collection.append(badge)});
  }
  document.querySelector('#toy-toggle').onclick=e=>{const open=e.currentTarget.getAttribute('aria-expanded')!=='true';e.currentTarget.setAttribute('aria-expanded',open);document.querySelector('#toy-content').hidden=!open;e.currentTarget.textContent='破壁补给站 '+(open?'▾':'▸')};
  document.querySelector('#toy-shield').onclick=()=>{if(coins<6||shield)return;coins-=6;shield=true;render();renderToys()};
  document.querySelector('#toy-lucky').onclick=()=>{if(coins<8||lucky)return;coins-=8;lucky=5;render();renderToys()};
  document.querySelector('#toy-box').onclick=()=>{if(!boxes)return;boxes--;const roll=Math.random();let label;if(roll<.45){coins+=12;label='金币盲盒 · 硬币 +12'}else if(roll<.8){score+=500;label='能量盲盒 · 能量 +500'}else{shield=true;lucky+=5;label='欧气爆发 · 保护盾 + 幸运五击'}fx(label,innerWidth/2,innerHeight*.45,'reward');confetti(innerWidth/2,innerHeight*.55);award('box');save();render();renderToys()};
  function cancelCharge(){cancelAnimationFrame(chargeFrame);chargePointer=null;chargeRing.classList.remove('visible');chargeReady=false}
  canvas.style.touchAction='none';canvas.style.userSelect='none';
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;cancelCharge();chargePointer=e.pointerId;chargeStart=performance.now();chargeRing.style.left=e.clientX+'px';chargeRing.style.top=e.clientY+'px';function tick(){if(chargePointer===null)return;const progress=Math.min(1,(performance.now()-chargeStart)/850);chargeRing.style.setProperty('--charge',progress*360+'deg');chargeRing.querySelector('b').textContent=progress===1?'松手重击！':Math.round(progress*100)+'%';if(progress>.12)chargeRing.classList.add('visible');chargeFrame=requestAnimationFrame(tick)}tick()});
  window.addEventListener('pointerup',e=>{if(e.pointerId!==chargePointer)return;const ready=performance.now()-chargeStart>=850;cancelCharge();chargeReady=ready;chargeExpiry=performance.now()+300});
  window.addEventListener('pointercancel',cancelCharge);window.addEventListener('blur',cancelCharge);
  renderToys();
  const arcade=document.createElement('div');arcade.id='arcade-panel';
  arcade.innerHTML='<button type="button" id="race-start">⚡ 开始 30 秒挑战</button><div id="race-status" role="status">挑战手速，冲击 S 评级</div><div class="race-track"><i id="race-time"></i></div><div id="race-best"></div>';
  panel.append(arcade);
  const bossPanel=document.createElement('div');bossPanel.id='boss-panel';bossPanel.hidden=true;
  bossPanel.innerHTML='<div class="boss-heading"><span id="boss-name">墙王来袭</span><b id="boss-hp"></b></div><div class="boss-health"><i id="boss-health-fill"></i></div><small>普通 1 伤害 · 弱点 3 · 蓄力额外 +5</small>';
  effects.append(bossPanel);
  let race=null,raceTimer=0,raceBest=0,boss=null,bossLevel=0;
  try{raceBest=Math.max(0,Number(localStorage.getItem('wall-race-best'))||0)}catch{}
  function raceRecord(){document.querySelector('#race-best').textContent='30 秒最佳：'+raceBest+' 面 · S ≥ 60 / A ≥ 35 / B ≥ 20'}
  function finishRace(){if(!race)return;const result=race;race=null;clearInterval(raceTimer);const grade=result.walls>=60?'S':result.walls>=35?'A':result.walls>=20?'B':'C',reward={S:30,A:20,B:10,C:5}[grade];coins+=reward;boxes+=grade==='S'?2:1;raceBest=Math.max(raceBest,result.walls);try{localStorage.setItem('wall-race-best',String(raceBest))}catch{}document.querySelector('#race-status').textContent=grade+' 级！'+result.walls+' 面 · 弱点 '+result.hits+' 次 · +'+reward+' 币';document.querySelector('#race-time').style.width='0%';document.querySelector('#race-start').disabled=false;document.querySelector('#race-start').textContent='再战 30 秒';fx('挑战结束 · '+grade+' 级 · 盲盒 +'+(grade==='S'?2:1),innerWidth/2,innerHeight*.45,'reward');confetti(innerWidth/2,innerHeight*.5);raceRecord();render();renderToys()}
  function tickRace(){if(!race)return;const remaining=Math.max(0,race.end-performance.now());if(!remaining){finishRace();return}document.querySelector('#race-status').textContent=(remaining/1000).toFixed(1)+' 秒 · 已破 '+race.walls+' 面 · 弱点 '+race.hits+' 次';document.querySelector('#race-time').style.width=remaining/30000*100+'%'}
  document.querySelector('#race-start').onclick=()=>{if(race)return;race={end:performance.now()+30000,walls:0,hits:0};document.querySelector('#race-start').disabled=true;document.querySelector('#race-start').textContent='挑战进行中';tickRace();raceTimer=setInterval(tickRace,100);fx('30 秒挑战 · 开始！',innerWidth/2,innerHeight*.4,'critical')};
  function renderBoss(){bossPanel.hidden=!boss;target.classList.toggle('boss-weak',!!boss);target.querySelector('span').textContent=boss?'墙王弱点 · ×3':'暴击点 ×3';if(!boss)return;document.querySelector('#boss-name').textContent=['钢铁墙王','钻石墙王','次元墙王'][(bossLevel-1)%3]+' Lv.'+bossLevel;document.querySelector('#boss-hp').textContent=boss.hp+' / '+boss.max;document.querySelector('#boss-health-fill').style.width=boss.hp/boss.max*100+'%'}
  function advanceArcade(critical,heavy,now){
    if(race){if(now>=race.end){finishRace()}else{race.walls++;if(critical)race.hits++;tickRace()}}
    if(boss){const damage=(critical?3:1)+(heavy?5:0);boss.hp=Math.max(0,boss.hp-damage);fx('墙王 −'+damage,innerWidth/2,innerHeight*.61,critical||heavy?'critical':'');if(!boss.hp){const reward=20+bossLevel*5;coins+=reward;score+=1000;boxes++;boss=null;fx('墙王击破！+1000 能量 · +'+reward+' 币',innerWidth/2,innerHeight*.48,'reward');confetti(innerWidth/2,innerHeight*.55)}renderBoss()}
    else if(total%25===0){bossLevel++;const hp=18+bossLevel*6;boss={hp,max:hp};renderBoss();place();fx('墙王出现！瞄准弱点！',innerWidth/2,innerHeight*.48,'critical')}
  }
  raceRecord();
  window.addEventListener('resize',place);place();render();
})();