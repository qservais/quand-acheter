// Mesure d'usage anonyme (functions/api/usage.js) : zones cliquées, défilement, temps actif. Ni cookie, ni stockage, ni identifiant.
// Entrée sur le site : u = utm_source si c'est un de nos messages ou l'extension Chrome, m = mode application, x = sans site d'origine (renvoyés avec g, en mémoire de la page).
(function(){var n=navigator,w=window,d=document,L=d.documentElement;if(w.top!==w||n.webdriver||n.doNotTrack=="1"||w.doNotTrack=="1"||n.globalPrivacyControl||!n.sendBeacon)return;
var W=innerWidth,A=W<768?"t":W<1100?"a":"o",y=(performance.getEntriesByType("navigation")[0]||{}).type,r=d.referrer,E=0;try{E=y!="reload"&&y!="back_forward"&&(!r||new URL(r).origin!=location.origin)?1:0}catch(_){}
var F={},U=new URLSearchParams(location.search).get("utm_source");if(E){if(/^(alerte|push|lettre|brevo|extension|gta6secretmap)$/.test(U))F.u=U;if(matchMedia("(display-mode: standalone)").matches||n.standalone)F.m=1;if(!r)F.x=1}
var Q="a,button,input,select,textarea,label,summary,[role=button],[role=tab],[role=link],[tabindex]:not([tabindex=\"-1\"])",V=1,G=0,g=0,T=0,t=0,M=Date.now(),S=0,s=0,C={},k=0,R=[],I=Math.random()<.2;
function nom(e){while(e!=L&&!e.id&&!e.classList.length&&e.parentElement&&!e.matches(Q))e=e.parentElement;var x=e.id&&!/\d{3}/.test(e.id)?"#"+e.id:e.tagName.toLowerCase()+(e.classList[0]?"."+e.classList[0]:"");if(!e.id&&!e.classList.length&&e.parentElement&&e!=L){var p=e.parentElement;while(p!=L&&!p.id&&!p.classList.length&&p.parentElement)p=p.parentElement;x=(p.id?"#"+p.id:p.classList[0]?"."+p.classList[0]:p.tagName.toLowerCase())+" "+x}return x}
function cib(e){var z=e.closest("[data-z]");return(z?"z:"+z.dataset.z+(z.dataset.c?"="+z.dataset.c:""):nom(e.closest(Q)||e)).replace(/[^\w#.:= -]/g,"").slice(0,60)}
function vu(){M=Date.now()}function haut(){var h=L.scrollHeight,p=h?(scrollY+innerHeight)/h:1;S|=(p>=.25)|(p>=.5)<<1|(p>=.75)<<2|(p>=.98)<<3}
function note(x,y,c,q){var key=Math.min(49,Math.max(0,Math.floor(x/L.clientWidth*50)))+","+Math.min(399,Math.max(0,Math.floor(y/50)))+","+c+","+q;if(C[key]||k<60){C[key]=(C[key]||0)+1;C[key]==1&&k++}}
addEventListener("click",function(e){var o=e.target;if(!(o instanceof Element))return;vu();G=1;if(!e.detail)return;var c=cib(o),m=!o.closest(Q)&&getComputedStyle(o).cursor!="pointer",h=Date.now();note(e.pageX,e.pageY,c,m?"m":"c");
R=R.filter(function(q){return h-q[0]<1e3&&Math.abs(q[1]-e.pageX)<30&&Math.abs(q[2]-e.pageY)<30});R.push([h,e.pageX,e.pageY]);if(R.length==3){note(e.pageX,e.pageY,c,"r");R=[]}},true);
["scroll","pointermove","keydown","touchstart"].forEach(function(x){addEventListener(x,vu,{passive:true,capture:true})});addEventListener("scroll",haut,{passive:true});haut();
setInterval(function(){if(!d.hidden&&Date.now()-M<15e3&&++T>=10)G=1},1e3);
function inv(){var l=[],u={};d.querySelectorAll(Q+",[data-z]").forEach(function(e){if(l.length<50&&e.getClientRects().length){var c=cib(e);u[c]||(u[c]=1,l.push(c))}});return l}
function part(){var o={p:location.pathname,a:A},x=0,b=S&~s,c=[],j;if(V){o.v=1;o.e=E;V=0;x=1}if(E&&G&&!g){o.g=g=1;x=1}if(o.e||o.g)Object.assign(o,F);if(b){o.s=b;s|=b;x=1}if(T>t){o.t=Math.min(T-t,1800);t=T;x=1}
for(j in C){var q=j.split(",");c.push([+q[0],+q[1],q[2],q[3],C[j]])}if(c.length){o.c=c;C={};k=0;x=1}if(I){o.i=inv();I=0;x=1}if(x)try{n.sendBeacon("/api/usage",JSON.stringify(o))}catch(_){}}
d.addEventListener("visibilitychange",function(){d.hidden&&part()});addEventListener("pagehide",part)})();
