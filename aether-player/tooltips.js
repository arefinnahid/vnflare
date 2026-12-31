/* Source YouTube tooltip markup/CSS; authored positioning and interaction only. */
(() => {
  const root=document.querySelector('#movie_player');
  const template=document.querySelector('#control-tooltip-template');
  root.append(template.content.cloneNode(true));
  const tip=root.querySelector('#player-control-tooltip');
  const text=tip.querySelector('.ytp-tooltip-bottom-text .ytp-tooltip-text');
  const key=tip.querySelector('.ytp-tooltip-bottom-text .ytp-tooltip-keyboard-shortcut');
  tip.querySelector('.ytp-tooltip-text-wrapper').removeAttribute('aria-hidden');
  let current=null;
  const player=window.extractedPlayer;
  function label(button) {
    const v=player.video;
    if(button.matches('.ytp-play-button'))return [v.paused?'Play':'Pause','K'];
    if(button.matches('.ytp-volume-icon'))return [v.muted||!v.volume?'Unmute':'Mute','M'];
    if(button.matches('.ytp-subtitles-button'))return [player.status.captionsAvailable?'Subtitles/closed captions':'Subtitles/closed captions unavailable','C'];
    if(button.matches('.ytp-settings-button'))return ['Settings',''];
    if(button.matches('.ytp-size-button'))return [player.status.theater?'Default view':'Theater mode','T'];
    if(button.matches('.ytp-fullscreen-button'))return [document.fullscreenElement===root?'Exit full screen':'Full screen','F'];
    if(button.matches('.ytp-autonav-toggle'))return [button.getAttribute('aria-label'),''];
    if(button.matches('.ytp-panel-back-button'))return ['Back to previous menu',''];
    if(button.matches('.ytp-chapter-title'))return [button.textContent.trim(),''];
    return [button.dataset.titleNoTooltip||button.dataset.tooltipTitle||button.getAttribute('aria-label')||button.textContent.trim(),''];
  }
  function hide() {
    if(current)current.removeAttribute('aria-describedby');
    current=null;
    tip.setAttribute('aria-hidden','true');
    tip.style.display='none';
  }
  function show(button) {
    if(!button||button.closest('.ytp-settings-menu')||!button.getClientRects().length){hide();return;}
    const [title,shortcut]=label(button);
    if(!title)return;
    current=button;
    text.textContent=title;key.textContent=shortcut;
    tip.setAttribute('aria-hidden','false');
    tip.style.display='block';
    button.setAttribute('aria-describedby',tip.id);
    const r=root.getBoundingClientRect(),b=button.getBoundingClientRect();
    // Native captured placement: ~49px above the button's top. Geometry only.
    const top=Math.max(0,b.top-r.top-49);
    const left=Math.max(0,Math.min(root.clientWidth-tip.offsetWidth,(b.left+b.right)/2-r.left-tip.offsetWidth/2));
    tip.style.left=left+'px';tip.style.top=top+'px';
  }
  const target=e=>e.target.closest?.('.ytp-settings-menu')?null:e.target.closest?.('.ytp-button');
  root.addEventListener('pointerover',e=>{const b=target(e);if(b&&!b.contains(e.relatedTarget))show(b);});
  root.addEventListener('pointerout',e=>{const b=target(e);if(b&&!b.contains(e.relatedTarget))hide();});
  root.addEventListener('focusin',e=>show(target(e)));
  root.addEventListener('focusout',hide);
  root.addEventListener('pointerdown',hide);
  root.addEventListener('keydown',e=>{if(e.key==='Escape')hide();});
  root.addEventListener('click',()=>{if(current)requestAnimationFrame(()=>show(current));});
  window.addEventListener('resize',hide);
  document.addEventListener('fullscreenchange',hide);
  // Suppress browser-native title bubbles; use the captured tooltip instead.
  function migrateTitles(){
    root.querySelectorAll('.ytp-button[title]').forEach(b=>{
      if(!b.dataset.tooltipTitle)b.dataset.tooltipTitle=b.title;
      b.removeAttribute('title');
    });
  }
  migrateTitles();
  new MutationObserver(migrateTitles).observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['title']});
})();