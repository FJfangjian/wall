(() => {
  'use strict';
  const ui=document.createElement('div');ui.id='fan-ui';
  ui.innerHTML='<div class="fan-top"><div class="fan-controls"><select id="meme-select" aria-label="选择梗音效"><option value="random">随机梗音效 · 10 种</option><option value="soup">鸡汤来咯</option><option value="practice">菜就多练</option><option value="past">以前是以前</option><option value="sneaky">我是老六</option><option value="launch">原神启动</option><option value="heheha">皇室战争嘿嘿哈</option><option value="tom">Tom 嚎叫</option><option value="escape">哼，想逃？</option><option value="whirlwind">闪电旋风劈</option><option value="duck">橡皮鸭</option></select><button id="meme-preview" type="button">试听</button><button id="sound" aria-pressed="true">音效 开</button><button id="bullets" aria-pressed="true">弹幕 开</button></div></div><div id="combo" role="status"><strong>1</strong><span>COMBO · 好耶！</span></div><form class="fan-bottom" id="bullet-form"><input id="bullet-input" aria-label="弹幕内容" maxlength="30" placeholder="发条弹幕，一起破壁"><button type="submit">发送</button></form>';
  document.body.append(ui);
  const danmaku=document.createElement('div');danmaku.id='danmaku';document.body.append(danmaku);
  const bursts=document.createElement('div');bursts.id='burst-layer';document.body.append(bursts);
  let sound=true,bullets=true,combo=0,lastClick=0,comboTimer,lane=0;
  const messages=['前方高能！！！','这波直接起飞','好耶！','这也太解压了','优雅，实在是优雅','再来亿次','一键三连！','这墙我先冲了','弹幕护体','有被爽到','破壁成功！'];
  const colors=window.WALL_COLORS;
  if(typeof window.getColor==='function')window.getColor=function(previous){let next;do{next=colors[Math.floor(Math.random()*colors.length)]}while(next===previous);return next};
  function emit(text,force=false){if((!bullets&&!force)||document.hidden)return;if(danmaku.childElementCount>=18)danmaku.firstElementChild.remove();const el=document.createElement('span');el.className='bullet';el.textContent=text;el.style.top=(85+(lane++%6)*38)+'px';el.style.color=['#fff','#ffe078','#ffb5d1','#a4efff'][lane%4];danmaku.append(el);el.addEventListener('animationend',()=>el.remove(),{once:true})}
  function pop(text,x,y){if(bursts.childElementCount>12)bursts.firstElementChild.remove();const el=document.createElement('span');el.className='burst';el.textContent=text;el.style.left=Math.max(85,Math.min(innerWidth-85,x))+'px';el.style.top=Math.max(100,y)+'px';bursts.append(el);el.addEventListener('animationend',()=>el.remove(),{once:true})}
  const memeFiles=Object.keys(window.WALL_AUDIO_DATA||{});
  const memeNames=window.WALL_AUDIO_NAMES||{};
  const selector=document.querySelector('#meme-select');selector.replaceChildren(new Option('随机梗音效 · '+memeFiles.length+' 种','random'));
  const classic=document.createElement('optgroup');classic.label='魔性梗音效';
  const ikun=document.createElement('optgroup');ikun.label='蔡徐坤语音';
  memeFiles.forEach(name=>(['ngm','ay','hh','nhf'].includes(name)?ikun:classic).append(new Option(memeNames[name]||name,name)));selector.append(classic,ikun);
  const activeAudio=new Set(),activeSources=new Set(),decodedAudio=new Map();
  let lastMeme='',audioContext=null,masterGain=null,audioEpoch=0;
  const audioStatus=document.createElement('span');audioStatus.id='audio-status';audioStatus.setAttribute('role','status');audioStatus.textContent='点击试听或墙面播放音效';document.querySelector('.fan-controls').append(audioStatus);
  function status(text){audioStatus.textContent=text}
  function engine(){
    if(audioContext)return audioContext;
    const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return null;
    audioContext=new Context();masterGain=audioContext.createGain();masterGain.gain.value=.75;
    const limiter=audioContext.createDynamicsCompressor();limiter.threshold.value=-12;limiter.ratio.value=8;masterGain.connect(limiter);limiter.connect(audioContext.destination);
    return audioContext;
  }
  function audioData(name){const encoded=(window.WALL_AUDIO_DATA||{})[name];if(!encoded)throw new Error('Missing audio '+name);return encoded}
  function decode(name){
    if(!decodedAudio.has(name)){const ctx=engine();const bytes=Uint8Array.from(atob(audioData(name)),c=>c.charCodeAt(0));const pending=ctx.decodeAudioData(bytes.buffer).catch(error=>{decodedAudio.delete(name);throw error});decodedAudio.set(name,pending)}
    return decodedAudio.get(name);
  }
  function releaseAudio(audio){activeAudio.delete(audio);audio.onended=null;audio.onerror=null;audio.removeAttribute('src');audio.load()}
  function stopMeme(){audioEpoch++;for(const source of [...activeSources]){try{source.stop()}catch{}source.disconnect()}activeSources.clear();for(const audio of [...activeAudio]){audio.pause();releaseAudio(audio)}status('音效已静音')}
  function fallback(name,epoch){
    if(!sound||epoch!==audioEpoch)return;
    const audio=new Audio('data:audio/mpeg;base64,'+audioData(name));audio.preload='auto';audio.volume=.75;activeAudio.add(audio);audio.onended=()=>releaseAudio(audio);
    function failed(error){if(!activeAudio.has(audio))return;releaseAudio(audio);if(error?.name!=='AbortError')status('播放失败：'+memeNames[name]+'，请点击试听重试')}
    audio.onerror=()=>failed();audio.play().then(()=>{if(sound&&epoch===audioEpoch)status('正在播放：'+memeNames[name])}).catch(failed);
  }
  function smash(forcedName){
    if(!sound)return;
    let name=memeFiles.includes(forcedName)?forcedName:document.querySelector('#meme-select').value;
    if(name==='random'){const pool=memeFiles.filter(n=>n!==lastMeme);name=pool[Math.floor(Math.random()*pool.length)]}
    if(!memeFiles.includes(name))return;
    lastMeme=name;const epoch=audioEpoch;status('正在加载：'+memeNames[name]);document.querySelector('#meme-preview').title='当前音效：'+memeNames[name];
    try{
      const ctx=engine();if(!ctx){fallback(name,epoch);return}
      const resumed=ctx.state==='running'?Promise.resolve():ctx.resume();
      Promise.all([resumed,decode(name)]).then(([,buffer])=>{
        if(!sound||epoch!==audioEpoch)return;
        if(ctx.state!=='running'){fallback(name,epoch);return}
        const source=ctx.createBufferSource();source.buffer=buffer;source.connect(masterGain);activeSources.add(source);
        source.onended=()=>{activeSources.delete(source);source.disconnect()};source.start();status('正在播放：'+memeNames[name]);
      }).catch(()=>{try{fallback(name,epoch)}catch{status('音频未加载，请刷新页面')}});
    }catch{try{fallback(name,epoch)}catch{status('音频未加载，请刷新页面')}}
  }
  document.addEventListener('pointerdown',()=>{try{const ctx=engine();if(ctx){ctx.resume().catch(()=>{});memeFiles.forEach(name=>decode(name).catch(()=>{}))}}catch{}},{once:true,capture:true});
  document.querySelector('#meme-preview').onclick=()=>{if(!sound)document.querySelector('#sound').click();smash()};
  const canvas=document.querySelector('canvas');if(canvas)canvas.addEventListener('click',e=>{const now=performance.now();combo=now-lastClick<1400?combo+1:1;lastClick=now;const badge=document.querySelector('#combo');badge.querySelector('strong').textContent=combo+' ×';badge.classList.add('active');clearTimeout(comboTimer);comboTimer=setTimeout(()=>badge.classList.remove('active'),1500);smash();pop(combo%5===0?'前方高能！':combo%3===0?'好耶！':'破壁 +1',e.clientX,e.clientY);if(combo===1||combo%3===0)emit(messages[Math.floor(Math.random()*messages.length)])});
  document.querySelector('#sound').onclick=e=>{sound=!sound;e.currentTarget.textContent='音效 '+(sound?'开':'关');e.currentTarget.setAttribute('aria-pressed',sound);if(!sound)stopMeme()};
  document.querySelector('#bullets').onclick=e=>{bullets=!bullets;e.currentTarget.textContent='弹幕 '+(bullets?'开':'关');e.currentTarget.setAttribute('aria-pressed',bullets);if(!bullets)danmaku.replaceChildren()};
  document.querySelector('#bullet-form').onsubmit=e=>{e.preventDefault();const input=document.querySelector('#bullet-input');if(input.value.trim()){if(!bullets)document.querySelector('#bullets').click();emit(input.value.trim());input.value=''}};
  const reactions=document.createElement('div');reactions.className='reaction-bar';reactions.setAttribute('role','group');reactions.setAttribute('aria-label','点赞、投币、收藏');
  const icons={like:'<path d="M9 11 13 3c.6-1.1 2.4-.5 2.4 1.1V9h5.1c1.4 0 2.5 1.3 2.1 2.7l-2.1 8A3 3 0 0 1 17.6 22H9V11ZM2 11h4v11H2z"/>',coin:'<circle cx="12" cy="12" r="11"/><text x="12" y="12" dy=".35em" text-anchor="middle" fill="white" font-family="Microsoft YaHei, PingFang SC, sans-serif" font-size="16" font-weight="700">币</text>',star:'<path d="m12 1.6 3.2 6.5 7.2 1-5.2 5.1 1.2 7.2-6.4-3.4-6.4 3.4 1.2-7.2L1.6 9.1l7.2-1z"/>'};
  const reactionState={like:false,coin:false,star:false},reactionBase={like:8353,coin:1444,star:1095};
  const reactionLabels={like:'点赞',coin:'投币',star:'收藏'},reactionSounds={like:'heheha',coin:'duck',star:'launch'};
  Object.keys(icons).forEach(key=>{const button=document.createElement('button');button.type='button';button.id='reaction-'+key;button.className='reaction-button';button.setAttribute('aria-label',reactionLabels[key]+(key==='like'?'，长按一键三连':''));button.setAttribute('aria-pressed','false');button.innerHTML='<span class="reaction-icon"><svg viewBox="0 0 24 24" aria-hidden="true">'+icons[key]+'</svg></span><span class="reaction-count">'+reactionBase[key]+'</span>';reactions.append(button)});
  const reactionHint=document.createElement('div');reactionHint.className='reaction-hint';reactionHint.textContent='长按点赞，一键三连';reactionHint.setAttribute('role','status');reactions.append(reactionHint);
  document.querySelector('#bullet-form').prepend(reactions);
  function renderReactions(){Object.keys(reactionState).forEach(key=>{const button=document.querySelector('#reaction-'+key);button.classList.toggle('selected',reactionState[key]);button.setAttribute('aria-pressed',String(reactionState[key]));button.querySelector('.reaction-count').textContent=reactionBase[key]+Number(reactionState[key])})}
  function toggleReaction(key){reactionState[key]=!reactionState[key];renderReactions();smash(reactionSounds[key])}
  const likeButton=document.querySelector('#reaction-like');let holdFrame=0,holdStart=0,holdPointer=null,holding=false,holdDone=false,suppressClick=false;
  function resetHold(){cancelAnimationFrame(holdFrame);holding=false;holdPointer=null;reactions.classList.remove('holding');reactions.style.setProperty('--hold','0%');if(!holdDone)reactionHint.textContent='长按点赞，一键三连'}
  function triple(){reactionState.like=reactionState.coin=reactionState.star=true;renderReactions();reactionHint.textContent='三连成功！感谢支持 ♡';reactions.classList.remove('triple-done');void reactions.offsetWidth;reactions.classList.add('triple-done');emit('点赞！投币！收藏！一键三连！');const r=reactions.getBoundingClientRect();pop('三连成功 ♡',r.left+r.width/2,r.top);smash('soup')}
  function startHold(){resetHold();reactions.classList.remove('triple-done');holdDone=false;suppressClick=false;holding=true;holdStart=performance.now();reactions.classList.add('holding');reactionHint.textContent='继续按住，即将三连…';function tick(){if(!holding)return;const progress=Math.min(1,(performance.now()-holdStart)/800);reactions.style.setProperty('--hold',progress*100+'%');if(progress===1){holdDone=true;suppressClick=true;resetHold();triple();return}holdFrame=requestAnimationFrame(tick)}tick()}
  likeButton.addEventListener('pointerdown',e=>{if(e.button!==0||!e.isPrimary)return;startHold();holdPointer=e.pointerId;likeButton.setPointerCapture(e.pointerId)});
  likeButton.addEventListener('pointerup',()=>resetHold());
  likeButton.addEventListener('pointercancel',()=>{suppressClick=true;resetHold()});
  likeButton.addEventListener('lostpointercapture',()=>{if(holding)resetHold()});
  likeButton.addEventListener('pointermove',e=>{if(!holding||holdPointer!==e.pointerId)return;const r=likeButton.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){suppressClick=true;resetHold()}});
  likeButton.addEventListener('contextmenu',e=>e.preventDefault());
  likeButton.addEventListener('click',()=>{if(suppressClick){suppressClick=false;return}toggleReaction('like')});
  likeButton.addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();if(!e.repeat)startHold()}});
  likeButton.addEventListener('keyup',e=>{if(e.code==='Space'){e.preventDefault();const completed=holdDone;resetHold();if(!completed)toggleReaction('like');suppressClick=false}});
  likeButton.addEventListener('blur',resetHold);window.addEventListener('blur',resetHold);
  ['coin','star'].forEach(key=>document.querySelector('#reaction-'+key).addEventListener('click',()=>toggleReaction(key)));
  setTimeout(()=>emit('欢迎来到破壁放映室！'),1000);setInterval(()=>{if(bullets)emit(messages[Math.floor(Math.random()*messages.length)])},4500);
})();