/* Behavior adapter only. Spinner DOM, CSS, and keyframes are extracted from YouTube. */
(() => {
  'use strict';
  window.YT_LOADING_FEEDBACK={initialize(root,video){
    const template=document.createElement('template');
    template.innerHTML=window.YT_INTERACTION_ASSETS.spinner;
    const spinner=template.content.firstElementChild;
    spinner.setAttribute('role','status');
    spinner.setAttribute('aria-label','Loading video');
    spinner.setAttribute('aria-hidden','true');
    root.append(spinner);
    let loading=false,quality=false,buffering=false,starved=false,destroyed=false;
    let qualityTimer=null,frameCallback=null,shakaPlayer=null;
    const listeners=[];
    function render(){
      const visible=!destroyed&&!video.error&&(loading||quality||(!video.paused&&!video.ended&&(buffering||starved)));
      spinner.style.display=visible?'':'none';
      spinner.setAttribute('aria-hidden',String(!visible));
      spinner.setAttribute('aria-label',quality?'Switching video quality':'Loading video');
      root.setAttribute('aria-busy',String(visible));
      if(visible&&matchMedia('(prefers-reduced-motion: reduce)').matches){
        for(const animation of spinner.getAnimations({subtree:true}))animation.pause();
      }
    }
    function cancelQuality(){
      clearTimeout(qualityTimer);qualityTimer=null;
      if(frameCallback!=null&&video.cancelVideoFrameCallback)video.cancelVideoFrameCallback(frameCallback);
      frameCallback=null;
    }
    function finishQuality(){cancelQuality();quality=false;render();}
    function playable(){
      if(video.readyState<3||video.seeking||buffering)return;
      loading=false;starved=false;
      if(quality)finishQuality();else render();
    }
    function checkQuality(){
      if(!quality||destroyed)return;
      // Inspect actual readiness; this is a watchdog, not a fake animation duration.
      if(video.readyState>=3&&!video.seeking&&!buffering){playable();return;}
      qualityTimer=setTimeout(checkQuality,250);
    }
    function on(target,type,listener){target.addEventListener(type,listener);listeners.push(()=>target.removeEventListener(type,listener));}
    on(video,'loadstart',()=>{loading=true;starved=false;render();});
    on(video,'waiting',()=>{starved=true;render();});
    on(video,'stalled',()=>{if(video.readyState<3){starved=true;render();}});
    on(video,'seeking',()=>{if(video.readyState<3){starved=true;render();}});
    for(const type of ['loadeddata','canplay','canplaythrough','seeked','playing'])on(video,type,playable);
    on(video,'pause',()=>{starved=false;if(quality&&video.readyState>=2&&!video.seeking&&!buffering)finishQuality();else render();});
    for(const type of ['error','ended','emptied'])on(video,type,()=>{loading=false;quality=false;starved=false;buffering=false;cancelQuality();render();});
    on(video,'play',()=>{starved=video.readyState<3;render();});
    function onBuffering(event){buffering=Boolean(event.buffering);if(!buffering)playable();render();}
    function attachShaka(player){
      if(shakaPlayer)shakaPlayer.removeEventListener('buffering',onBuffering);
      shakaPlayer=player;
      player?.addEventListener('buffering',onBuffering);
    }
    function beginLoad(){cancelQuality();quality=false;loading=true;buffering=false;starved=false;render();}
    function endLoad(){loading=false;starved=!video.paused&&video.readyState<3;render();}
    function beginQualitySwitch(){
      cancelQuality();quality=true;render();
      // A decoded post-switch frame is the best completion signal while playing.
      if(!video.paused&&video.requestVideoFrameCallback){
        frameCallback=video.requestVideoFrameCallback(()=>{frameCallback=null;playable();});
      }
      qualityTimer=setTimeout(checkQuality,250);
    }
    function fail(){cancelQuality();loading=false;quality=false;starved=false;buffering=false;render();}
    render();
    return {attachShaka,beginLoad,endLoad,beginQualitySwitch,fail,destroy(){destroyed=true;cancelQuality();attachShaka(null);listeners.forEach(remove=>remove());spinner.remove();root.setAttribute('aria-busy','false');}};
  }};
})();
