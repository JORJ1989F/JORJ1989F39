/* Choosing a match or a venue from pictures. The two dropdowns on the fight card are still what the game reads:
   this hides them behind a picture button, opens a sheet of pictures, and sets the dropdown to what you chose.
   Produced by Jack Orville Rose Jr */
const Pick=(()=>{
 const COL=['#b3251c','#23446f','#2f5a3a','#8a5a08','#5b2a6b','#23120e'],HEAD={'s-type':'Pick a match','s-ven':'Pick a venue'};let sel=null,from=null;
 const teams=v=>{if(v.startsWith('st:')){const s=STIPL.find(s=>'st:'+s.id===v);if(!s)return[0,1];return s.teams||Array.from({length:s.n0},(_,i)=>i)}return{'1v1':[0,1],3:[0,1,2],4:[0,1,2,3],tag:[0,0,1,1],team:[0,0,1,1],royal:[0,1,2,3,4,5]}[v]||[0,1]};
 const pic=(id,v)=>{if(id==='s-ven')return v==='bk:any'?'<i class="ringp" style="--k:1"><b style="font:400 24px/1 Anton;color:#23120e">?</b></i>':v==='back'?`<i style="background-image:url(art/places/bk-${ROOMS[0].id}.webp)"></i>`:`<i style="background-image:url(art/places/${v.replace(':','-')}.webp)"></i>`;const t=[...teams(v)].sort((a,b)=>a-b),k=t.length>4?3:2;return`<i class="ringp" style="--k:${k}">${t.map(q=>`<u style="--q:${COL[q%6]}"></u>`).join('')}</i>`};
 const btn={};
 function sync(){for(const id in btn){const s=$('#'+id),o=s.selectedOptions[0];if(!o)continue;const k=s.value+'|'+o.textContent;if(btn[id].dataset.k===k)continue;btn[id].dataset.k=k;btn[id].innerHTML=pic(id,s.value)+`<span>${esc(o.textContent)}</span>`;btn[id].setAttribute('aria-label',HEAD[id]+'. Now: '+o.textContent)}}
 function open(s){sel=s;from=btn[s.id];const tile=o=>`<button data-v="${esc(o.value)}" class="${o.value===s.value?'sel':''}" ${o.disabled?'disabled':''}>${pic(s.id,o.value)}<span>${esc(o.textContent)}</span></button>`;
  let h='',loose=[];for(const c of s.children)if(c.tagName==='OPTGROUP')h+=`<h3>${esc(c.label)}</h3><div class="pg">${[...c.children].map(tile).join('')}</div>`;else loose.push(tile(c));
  $('#pickh').textContent=HEAD[s.id];$('#pickl').innerHTML=(loose.length?`<div class="pg" style="margin-top:14px">${loose.join('')}</div>`:'')+h;UI.show('pick');const c=$('#pickl .sel');c?.scrollIntoView({block:'center'});setTimeout(()=>{if(UI.cur==='pick')($('#pickl .sel')||$('#pickl button')).focus({preventScroll:true})},45)}
 function shut(){UI.show('card');setTimeout(()=>{if(UI.cur==='card')from?.focus({preventScroll:true})},45)}
 const sec=document.createElement('section');sec.className='scr sheet';sec.id='pick';sec.innerHTML='<div class="pan"><h2 id="pickh"></h2><div id="pickl"></div><div class="rowb"><button class="b" id="pickx" data-back>Back</button></div></div>';$('#card').after(sec);
 sec.addEventListener('click',e=>{const x=e.target.closest('#pickx'),b=e.target.closest('[data-v]');if(!x&&!b)return;e.stopPropagation();Snd.ui(x?'back':'go');if(b){sel.value=b.dataset.v;sel.dispatchEvent(new Event('change',{bubbles:true}))}shut()});
 for(const id of['s-type','s-ven']){const s=$('#'+id),b=document.createElement('button');b.type='button';b.className='pickb';b.onclick=e=>{e.preventDefault();open(s)};s.hidden=true;s.after(b);btn[id]=b}
 const card=UI.card;UI.card=function(...a){const r=card.apply(this,a);sync();return r};
 return{open,shut,sync}})();
