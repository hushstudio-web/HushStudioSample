const root=document.documentElement;
const defaults={size:100,contrast:false,motion:matchMedia('(prefers-reduced-motion: reduce)').matches,links:false};
const prefs={...defaults};
try{Object.assign(prefs,JSON.parse(localStorage.getItem('kudrat-preferences')||'{}'))}catch{}
function applyPrefs(){
 root.style.fontSize=prefs.size+'%';
 for(let key of ['contrast','motion','links'])root.toggleAttribute('data-'+key,!!prefs[key]);
}
applyPrefs();
