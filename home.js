const one = selector => document.querySelector(selector);
const scenes = [
  ['camera','外屏横拍','.journey'], ['waist','腰平取景','.journey'],
  ['chamber','打开胶卷仓','#film-wall'], ['film-wall','选择胶卷','#film-wall'],
  ['film-detail','成片对比','#film-detail'], ['film-access','获得胶卷','#film-access'],
  ['community','社区照片墙','#community']
];
const panels = [...new Set(scenes.map(s => one(s[2])))];
const track = one('.track');
scenes.forEach((scene,i) => {
  const button=document.createElement('button');
  button.setAttribute('aria-label',scene[1]);
  button.onclick=()=>showScene(i);
  track.append(button);
});
let current=-1;
function showScene(requested) {
  const index=Math.max(0,Math.min(scenes.length-1,requested));
  if(index===current)return;
  const previous=current;
  if ((previous===5 && index===6)||(previous===6 && index===5)) {
    animateSharedPhoto(index===6);
  }
  current=index;
  const [id,label,selector]=scenes[index];
  document.body.dataset.scene=id;
  panels.forEach(panel=>{
    const active=panel===one(selector);
    panel.classList.toggle('visible',active);
    panel.inert=!active;
  });
  window.kocoCapture(index===1?1:0);
  window.showFilmShelf(index===3);
  one('.hero').dataset.stage=String(index===1?1:0);
  one('#headline').innerHTML=index===1?'放低视角，<br>看见不同。':'把日常，<br>拍成胶片。';
  one('#mode').textContent=index===1?'WAIST LEVEL / 腰平取景':'VIEWFINDER / 外屏横拍';
  one('#kf-wall-title').textContent=index===2?'打开胶卷仓。':'今天，装哪一卷？';
  one('#sceneName').textContent=label;
  [...track.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)));
  one('#prev').disabled=index===0;
  one('#next').disabled=index===scenes.length-1;
  const nav=one('.top nav').children;
  [...nav].forEach((a,i)=>{if(i===(index<2?0:index<6?1:2))a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
  if(previous!==-1)history.replaceState(null,'','#'+id);
}
function animateSharedPhoto(toWall) {
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const print=one('.kf-daily-photo'), tile=one('.kw-lead img');
  const from=(toWall?print:tile).getBoundingClientRect();
  const to=(toWall?tile:print).getBoundingClientRect();
  const copy=print.cloneNode();
  copy.alt='';
  Object.assign(copy.style,{position:'fixed',zIndex:3,pointerEvents:'none',objectFit:'cover',left:from.x+'px',top:from.y+'px',width:from.width+'px',height:from.height+'px'});
  document.body.append(copy);
  const move=copy.animate([{}, {left:to.x+'px',top:to.y+'px',width:to.width+'px',height:to.height+'px',opacity:0}],{duration:650,easing:'cubic-bezier(.22,.75,.23,1)',fill:'forwards'});
  move.onfinish=()=>copy.remove();
}
window.showScene=showScene;
function fromHash(){let index=scenes.findIndex(s=>s[0]===location.hash.slice(1));showScene(Math.max(0,index))}
one('#next').onclick=()=>showScene(current+1);
one('#prev').onclick=()=>showScene(current-1);
document.querySelectorAll('.top a').forEach(a=>a.onclick=e=>{e.preventDefault();showScene(scenes.findIndex(s=>'#'+s[0]===a.hash))});
window.addEventListener('hashchange',fromHash);
fromHash();
const modalOpen=()=>!!document.querySelector('dialog[open]');
let wheelSum=0,lastWheel=0,lastTurn=-Infinity,consumed=false;
window.addEventListener('wheel',e=>{
  if(modalOpen()||e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
  e.preventDefault();
  const now=performance.now();
  if(now-lastWheel>170){wheelSum=0;consumed=false}
  lastWheel=now;
  wheelSum+=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
  if(!consumed&&Math.abs(wheelSum)>=24&&now-lastTurn>350){
    consumed=true;lastTurn=now;showScene(current+Math.sign(wheelSum));
  }
},{passive:false});
let start=null;
window.addEventListener('touchstart',e=>{start=e.touches.length===1&&!modalOpen()?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
window.addEventListener('touchend',e=>{
  if(!start||modalOpen())return;
  const dx=e.changedTouches[0].clientX-start[0],dy=e.changedTouches[0].clientY-start[1];start=null;
  if(Math.abs(dy)>38&&Math.abs(dy)>Math.abs(dx))showScene(current-Math.sign(dy));
});
window.addEventListener('touchcancel',()=>start=null);
window.addEventListener('keydown',e=>{
  if(modalOpen()||e.altKey||e.metaKey||e.ctrlKey)return;
  const next=['ArrowDown','PageDown'],prev=['ArrowUp','PageUp'];
  if(next.includes(e.key)||prev.includes(e.key)){e.preventDefault();if(!e.repeat)showScene(current+(next.includes(e.key)?1:-1))}
});
document.querySelectorAll('[data-download]').forEach(b=>b.onclick=()=>one('#downloadPanel').showModal());
one('#info').onclick=()=>one('#infoPanel').showModal();
