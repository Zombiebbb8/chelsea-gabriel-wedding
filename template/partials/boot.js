(function(){
  /* Runs before first paint: decides whether this visitor sees the code, the
     envelope or the site, so nothing flashes. Storage keys are kept from the
     first version of the site so returning guests stay signed in. */
  var root=document.documentElement,ns=window.PAGE.storage,get=function(k){try{return localStorage.getItem(ns+k)==='1'}catch(e){return false}};
  var opened=get('wdg_v1_opened'),unlocked=opened||get('wdg_v1_unlocked');
  if(!unlocked&&new URLSearchParams(location.search).get('guest')){
    unlocked=true;try{localStorage.setItem(ns+'wdg_v1_unlocked','1')}catch(e){}
  }
  if(!window.PAGE.gated)unlocked=true;
  if(window.PAGE.id!=='home'){
    if(!unlocked)location.replace('/?next='+encodeURIComponent(location.pathname+location.search));
    root.dataset.stage='site';
  }else root.dataset.stage=opened?'site':unlocked?'envelope':'gate';
  if(get('wdg_rsvp_done'))root.classList.add('has-answered');
  if(get('wdg_rsvp_declined'))root.classList.add('has-declined');
  root.classList.add('js');
  window.onTurnstileSuccess=function(t){window.__tsToken=t};
  window.onTurnstileExpired=function(){window.__tsToken=null};
})();
