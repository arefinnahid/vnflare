/* Behavior only. Visuals come exclusively from browser-extracted YouTube assets. */
(() => {
  'use strict';
  window.YT_FEEDBACK={initialize(root,video){
    const assets=window.YT_INTERACTION_ASSETS;
    let bezel=null,seek=null,bezelTimer,seekTimer,lastSeek=0,lastDirection='',total=0;
    const animations=new Set();
    const parse=html=>{const t=document.createElement('template');t.innerHTML=html;return t.content.firstElementChild;};
    const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
    function show(name,text,icon){
      clearTimeout(bezelTimer);bezel?.remove();
      bezel=parse(assets.bezel[name]||assets.bezel.play);
      bezel.style.removeProperty('display');
      bezel.classList.toggle('ytp-bezel-text-hide',!text);
      bezel.querySelector('.ytp-bezel-text').textContent=text||'';
      const b=bezel.querySelector('.ytp-bezel');
      b.setAttribute('aria-label',text||name);
      if(icon)b.querySelector('.ytp-bezel-icon').innerHTML=icon;
      root.append(bezel);
      const duration=parseFloat(getComputedStyle(b).animationDuration)*1000;
      if(reduced())for(const a of bezel.getAnimations({subtree:true}))a.finish();
      bezelTimer=setTimeout(()=>{bezel?.remove();bezel=null;},duration||1000);
    }
    function run(node,motion){
      const animation=node.animate(motion.keyframes,motion.timing);animations.add(animation);
      animation.finished.then(()=>animations.delete(animation)).catch(()=>animations.delete(animation));
      return animation;
    }
    function seekFeedback(delta){
      const now=performance.now(),direction=delta<0?'back':'forward';
      total=now-lastSeek<700&&direction===lastDirection?total+Math.abs(delta):Math.abs(delta);
      lastSeek=now;lastDirection=direction;
      clearTimeout(seekTimer);
      for(const a of animations)a.cancel();animations.clear();
      seek?.remove();seek=parse(assets.seek);seek.style.removeProperty('display');root.append(seek);
      const container=seek.querySelector('.ytp-seek-overlay-animation-'+direction);
      container.querySelector('.ytp-seek-overlay-duration').textContent=(delta<0?'− ':'+ ')+total;
      const motions=assets.motion[direction];
      const entrance=motions.find(m=>m.kind==='container'&&m.keyframes.at(-1).opacity==='1');
      const exit=motions.find(m=>m.kind==='container'&&m.keyframes.at(-1).opacity==='0');
      if(entrance)run(container,entrance);
      for(const motion of motions){
        if(motion.kind==='container'||motion.kind==='additional')continue;
        const node=container.querySelector(motion.kind==='arrow'?'.ytp-seek-overlay-arrow-persistent':'.ytp-seek-overlay-duration');
        if(node)run(node,motion);
      }
      if(reduced())for(const a of animations)a.finish();
      seekTimer=setTimeout(()=>{
        if(exit){const a=run(container,exit);a.finished.then(()=>{seek?.remove();seek=null;}).catch(()=>{});}
        else {seek?.remove();seek=null;}
      },700);
    }
    function keyFeedback(e){
      if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest('.ytp-settings-menu,input,textarea,select,[contenteditable="true"]'))return;
      const key=e.key.toLowerCase();
      if(key===' '&&e.target.closest('button,[role=button]'))return;
      if([' ','k'].includes(key)&&!e.repeat){const wasPaused=video.paused;setTimeout(()=>{if(video.paused!==wasPaused)show(video.paused?'pause':'play');},0);}
      if(['arrowup','arrowdown','m'].includes(key))setTimeout(()=>show(video.muted||!video.volume?'mute':'volume',Math.round((video.muted?0:video.volume)*100)+'%'),0);
      if(['j','l','arrowleft','arrowright'].includes(key)&&!e.target.closest('.ytp-volume-panel'))seekFeedback((['j','arrowleft'].includes(key)?-1:1)*(['j','l'].includes(key)?10:5));
      if(key==='c')setTimeout(()=>{const b=root.querySelector('.ytp-subtitles-button');if(b.getAttribute('aria-disabled')!=='true')show('play',b.getAttribute('aria-pressed')==='true'?'Subtitles/CC on':'Subtitles/CC off',b.innerHTML);},0);
      if(key==='>'||key==='<')setTimeout(()=>show('play',video.playbackRate.toFixed(2)+'x',root.querySelector('.ytp-settings-button').innerHTML),0);
    }
    root.addEventListener('keydown',keyFeedback);
    return {
      show,
      seekFeedback,
      destroy(){root.removeEventListener('keydown',keyFeedback);clearTimeout(bezelTimer);clearTimeout(seekTimer);bezel?.remove();seek?.remove();for(const a of animations)a.cancel();}
    };
  }};
})();
