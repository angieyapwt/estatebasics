import {DEFAULT_MUSIC} from './core.js?v=20261229-smooth';

export function setupTourAudio(property,assetUrl,button,notify=()=>{}){
 button.hidden=true;
 if(property.musicEnabled===false)return ()=>{};
 const audio=document.createElement('audio');audio.id='tour-audio';audio.hidden=true;audio.loop=true;audio.preload='metadata';audio.volume=property.volume;
 audio.src=property.music?assetUrl(property.music):new URL(DEFAULT_MUSIC,import.meta.url).href;document.body.append(audio);
 button.hidden=false;let userMuted=false,trying=false,resume=false,destroyed=false,unavailable=false;
 const events=new AbortController(),options={signal:events.signal};
 function render(){
  const label=unavailable?'Music unavailable':userMuted?'Unmute music':audio.paused?'Play music':'Mute music';
  button.querySelector('.control-label').textContent=label;button.querySelector('.control-icon').textContent=userMuted?'🔇':audio.paused?'♫':'🔊';
  button.setAttribute('aria-label',label);button.title=label;button.setAttribute('aria-pressed',String(userMuted));button.disabled=unavailable;
 }
 async function play(explicit=false){
  if(destroyed||trying||userMuted||unavailable||document.hidden)return;
  trying=true;try{audio.muted=false;await audio.play();}catch(error){if(explicit&&error.name!=='AbortError')notify(error.name==='NotAllowedError'?'Tap Play music to allow audio in this browser.':'Music could not play. Check the music file.');}finally{trying=false;if(!destroyed)render();}
 }
 button.onclick=()=>{if(userMuted){userMuted=false;audio.muted=false;render();void play(true);}else if(!audio.paused){userMuted=true;audio.muted=true;render();}else void play(true);};
 const firstGesture=e=>{if(e.isTrusted&&!e.target.closest?.('#public-music')&&!userMuted&&audio.paused)void play();};
 document.addEventListener('pointerup',firstGesture,{...options,capture:true});document.addEventListener('keydown',firstGesture,options);
 audio.addEventListener('play',render,options);audio.addEventListener('pause',render,options);
 audio.addEventListener('error',()=>{unavailable=true;render();},options);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){resume=!audio.paused;audio.pause();}else if(resume&&!userMuted){resume=false;void play();}},options);
 render();void play();
 return ()=>{destroyed=true;events.abort();audio.pause();audio.removeAttribute('src');audio.load();audio.remove();button.onclick=null;};
}
