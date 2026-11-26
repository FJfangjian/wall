(() => {
  const ui=document.querySelector('#fan-ui'),form=document.querySelector('#bullet-form'),reactions=document.querySelector('.reaction-bar');
  if(!ui||!form||!reactions)return;
  const dock=document.createElement('section');dock.id='video-toolbar';dock.setAttribute('aria-label','弹幕与互动工具栏');ui.append(dock);
  const lower=document.createElement('div');lower.className='toolbar-lower';lower.append(reactions);dock.append(form,lower);
  const viewer=document.createElement('span');viewer.className='toolbar-viewers';viewer.textContent='1 人正在看';form.prepend(viewer);
  const bullets=document.querySelector('#bullets');form.insertBefore(bullets,document.querySelector('#bullet-input'));bullets.title='开启或关闭弹幕';
  const input=document.querySelector('#bullet-input');input.placeholder='发个友善的弹幕见证当下';
  const svg=(path)=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+path+'</svg>';
  const settings=document.createElement('button');settings.type='button';settings.className='toolbar-danmaku-settings';settings.setAttribute('aria-label','弹幕与音效设置');settings.innerHTML=svg('<rect x="3" y="5" width="16" height="14" rx="3"/><path d="m7 2 2 3m5-3-2 3M6 10h9M6 14h5"/>');form.insertBefore(settings,input);
  const etiquette=document.createElement('button');etiquette.type='button';etiquette.className='toolbar-etiquette';etiquette.textContent='弹幕礼仪 ›';form.insertBefore(etiquette,form.querySelector('button[type="submit"]'));
  const share=document.createElement('button');share.type='button';share.className='toolbar-share';share.setAttribute('aria-label','分享');share.title='分享';share.innerHTML=svg('<path d="M14 3 23 11l-9 8v-5C7 14 4 16 1 21c0-10 5-14 13-14z"/>');reactions.insertBefore(share,document.querySelector('.reaction-hint'));
  const utilities=document.createElement('div');utilities.className='toolbar-utilities';utilities.innerHTML='<button type="button" id="toolbar-report"><span aria-hidden="true">⚠</span> 稿件举报</button><button type="button" id="toolbar-note"><span aria-hidden="true">▤</span> 记笔记</button><button type="button" id="toolbar-more" aria-label="更多设置" aria-expanded="false">⋮</button>';lower.append(utilities);
  const popup=document.createElement('section');popup.id='toolbar-popup';popup.hidden=true;popup.setAttribute('role','dialog');popup.setAttribute('aria-label','工具');popup.innerHTML='<div class="popup-heading"><b id="popup-title"></b><button type="button" id="popup-close" aria-label="关闭">×</button></div><div id="popup-content"></div>';dock.append(popup);
  const content=popup.querySelector('#popup-content');let returnFocus=null;
  const controls=document.querySelector('.fan-controls');const settingsHost=document.createElement('div');settingsHost.append(controls);settingsHost.hidden=true;dock.append(settingsHost);
  function close(){popup.hidden=true;if(content.contains(controls)){settingsHost.append(controls)}content.replaceChildren();document.querySelector('#toolbar-more').setAttribute('aria-expanded','false');returnFocus?.focus()}
  function open(title,trigger){if(!popup.hidden)close();returnFocus=trigger;popup.querySelector('#popup-title').textContent=title;popup.hidden=false;content.replaceChildren();popup.querySelector('#popup-close').focus()}
  popup.querySelector('#popup-close').onclick=close;document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!popup.hidden)close()});
  function openSettings(trigger){open('弹幕与音效设置',trigger);content.append(controls);document.querySelector('#toolbar-more').setAttribute('aria-expanded','true')}
  settings.onclick=()=>openSettings(settings);document.querySelector('#toolbar-more').onclick=e=>{if(!popup.hidden&&content.contains(controls)){close()}else openSettings(e.currentTarget)};
  etiquette.onclick=()=>{open('弹幕礼仪',etiquette);const p=document.createElement('p');p.textContent='友善交流，尊重他人。请勿发送辱骂、刷屏、个人隐私或广告内容。';content.append(p)};
  function editor(title,trigger,key,placeholder,description){open(title,trigger);const text=document.createElement('textarea');text.maxLength=2000;text.placeholder=placeholder;text.setAttribute('aria-label',title);try{text.value=localStorage.getItem(key)||''}catch{}const status=document.createElement('p');status.className='popup-status';status.textContent=description;text.oninput=()=>{try{localStorage.setItem(key,text.value);status.textContent='已保存到本机'}catch{status.textContent='无法保存，建议复制内容'}};content.append(text,status);text.focus();return text}
  document.querySelector('#toolbar-note').onclick=e=>editor('我的笔记',e.currentTarget,'wall-local-note','记录一下此刻的想法…','笔记自动保存在本机。');
  document.querySelector('#toolbar-report').onclick=e=>editor('问题反馈',e.currentTarget,'wall-local-feedback','描述你遇到的问题…','此页不是 B 站投稿；反馈仅保存在本机，不会向 B 站提交。');
  share.onclick=()=>{open('分享',share);const field=document.createElement('input');field.readOnly=true;field.value=location.href;field.setAttribute('aria-label','页面地址');const copy=document.createElement('button');copy.type='button';copy.textContent='复制地址';copy.onclick=async()=>{try{await navigator.clipboard.writeText(field.value);copy.textContent='已复制'}catch{field.select();copy.textContent='请复制选中的地址'}};content.append(field,copy)};
})();