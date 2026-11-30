const cv=document.getElementById('c'),g=cv.getContext('2d'),W=360,H=540,LANES=3,LW=W/LANES-0;
const TOTAL=10,CW=54,CH=88,PY=H-130;
const colors=['#ff7a59','#4dabf7','#9b5de5','#2ec4b6','#f15bb5','#ff9f1c'];
const mine=['#ffd23f','#ff4d5e','#4dabf7','#2ec4b6','#9b5de5','#f15bb5','#ff9f1c','#ffffff'];
let myColor=mine[0];try{myColor=localStorage.getItem('carColor')||myColor}catch(e){}
function buildPick(){
  const p=$('pick');p.innerHTML='';
  mine.forEach(c=>{
    const b=document.createElement('button');
    b.className='sw'+(c===myColor?' on':'');
    b.style.background=c;
    b.setAttribute('aria-label','Car color');
    b.onclick=()=>{myColor=c;try{localStorage.setItem('carColor',c)}catch(e){}buildPick();draw()};
    p.appendChild(b)
  })
}
let score=0,base=0,best=0;try{best=+localStorage.getItem('carBest')||0}catch(e){}
function hud(){$('sc').textContent=score;$('best').textContent=Math.max(best,score)}
function finish(){const nb=score>best;if(nb){best=score;try{localStorage.setItem('carBest',best)}catch(e){}}hud();return nb}
let state='menu',level=1,lane=1,px=LW*1+LW/2,cars=[],dist=0,spawnT=0,roadOff=0,last=0;
const $=id=>document.getElementById(id);
function cx(l){return l*LW+LW/2}
function cfg(){return{
  speed:230+level*40,
  gap:Math.max(.5,1.05-level*.06),
  len:Math.min(2600+level*700,7000),
  two:level>=3
}}
function start(){score=base;hud();cars=[];dist=0;spawnT=0;lane=1;px=cx(1);state='play';$('ov').style.display='none';$('lv').textContent='Level '+level;last=performance.now();requestAnimationFrame(loop)}
function show(t,m,b){$('t').textContent=t;$('m').textContent=m;$('go').textContent=b;$('ov').style.display='flex';$('go').focus()}
function move(d){if(state!=='play')return;lane=Math.max(0,Math.min(LANES-1,lane+d))}
function spawn(){
  const ls=[0,1,2].sort(()=>Math.random()-.5),n=cfg().two&&Math.random()<.45?2:1;
  for(let i=0;i<n;i++)cars.push({l:ls[i],y:-CH,c:colors[Math.floor(Math.random()*colors.length)]})
}
function car(x,y,c,me){
  g.fillStyle='#0003';g.fillRect(x-CW/2+4,y+6,CW,CH);
  g.fillStyle='#222';g.fillRect(x-CW/2-5,y+10,8,20);g.fillRect(x+CW/2-3,y+10,8,20);g.fillRect(x-CW/2-5,y+CH-30,8,20);g.fillRect(x+CW/2-3,y+CH-30,8,20);
  g.fillStyle=c;g.beginPath();g.roundRect(x-CW/2,y,CW,CH,14);g.fill();g.lineWidth=3;g.strokeStyle='#23262f';g.stroke();
  g.fillStyle='#bfe9ff';g.beginPath();g.roundRect(x-CW/2+8,y+(me?18:30),CW-16,24,6);g.fill();
  g.fillStyle='#ffffff55';g.fillRect(x-CW/2+8,y+(me?60:20),CW-16,8);
  g.fillStyle=me?'#fff6a8':'#ff4d5e';g.fillRect(x-CW/2+5,y+(me?2:CH-8),10,6);g.fillRect(x+CW/2-15,y+(me?2:CH-8),10,6)
}
function draw(){
  g.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--road');g.fillRect(0,0,W,H);
  g.strokeStyle='#fff';g.lineWidth=5;g.setLineDash([34,26]);g.lineDashOffset=-roadOff;
  for(let i=1;i<LANES;i++){g.beginPath();g.moveTo(i*LW,0);g.lineTo(i*LW,H);g.stroke()}
  g.setLineDash([]);
  const p=dist/cfg().len;
  if(p>.9){const y=(1-(p-.9)/.1)*PY-20;for(let i=0;i<12;i++){g.fillStyle=i%2?'#fff':'#111';g.fillRect(i*30,y,30,14);g.fillStyle=i%2?'#111':'#fff';g.fillRect(i*30,y+14,30,14)}}
  cars.forEach(o=>car(cx(o.l),o.y,o.c,false));
  car(px,PY,myColor,true)
}
function loop(t){
  if(state!=='play')return;
  const dt=Math.min(.04,(t-last)/1000);last=t;const c=cfg();
  px+=(cx(lane)-px)*Math.min(1,dt*14);
  dist+=c.speed*dt;roadOff+=c.speed*dt;spawnT-=dt;
  if(spawnT<=0&&dist<c.len-420){spawn();spawnT=c.gap+Math.random()*.4}
  cars.forEach(o=>o.y+=c.speed*dt);cars.forEach(o=>{if(!o.p&&o.y>PY+CH){o.p=1;score+=10;hud()}});cars=cars.filter(o=>o.y<H+CH);
  $('fill').style.width=Math.min(100,dist/c.len*100)+'%';
  for(const o of cars){
    if(Math.abs(cx(o.l)-px)<CW-8&&o.y<PY+CH-10&&o.y+CH>PY+10){state='lose';draw();const nb=finish();show('Crash! 💥','Score: '+score+'  Best: '+best+(nb?' 🌟 New best!':''),'Try again');return}
  }
  if(dist>=c.len){
    draw();
    if(level>=TOTAL){state='win';const nb=finish();show('🏆 You did it! All levels done','Score: '+score+'  Best: '+best+(nb?' 🌟 New best!':''),'Play again');level=1;base=0}
    else{state='next';level++;base=score;show('🎉 Great job!','Score: '+score+'. The next level is a little faster.','Level '+level)}
    return
  }
  draw();requestAnimationFrame(loop)
}
$('go').onclick=start;
$('L').onclick=()=>move(-1);$('R').onclick=()=>move(1);
addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'){move(-1);e.preventDefault()}
  else if(e.key==='ArrowRight'){move(1);e.preventDefault()}
  else if(e.key==='Enter'&&state!=='play'&&$('ov').style.display!=='none'&&!e.target.classList.contains('sw')){start()}
});
let sx=null;
cv.addEventListener('pointerdown',e=>{sx=e.clientX});
cv.addEventListener('pointerup',e=>{if(sx===null)return;const d=e.clientX-sx;if(Math.abs(d)>25)move(d>0?1:-1);else{const r=cv.getBoundingClientRect();move(e.clientX<r.left+r.width/2?-1:1)}sx=null});
buildPick();draw();hud();