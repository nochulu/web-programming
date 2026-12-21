const IMG="picture.jpg",S=50,C=9,R=6,N=C*R,$=id=>document.getElementById(id);
const stage=$('stage'),board=$('board'),url=`url(${IMG})`;
let L,tiles=[],sel=null,k=1,peek=false;
function layout(){
  const narrow=$('wrap').clientWidth<700;
  const n=narrow?{w:480,h:920,bx:15,by:35,zl:[0,370,480,550],zr:[0,0,480,370],sx:0,sy:375,cols:7,dx:68,dy:67}
                :{w:1076,h:520,bx:593,by:110,zl:[0,0,560,520],zr:[560,0,516,520],sx:12,sy:25,cols:8,dx:67,dy:68};
  const changed=L&&L.w!==n.w;L=n;
  k=Math.min(1,$('wrap').clientWidth/L.w);
  stage.style.cssText=`width:${L.w}px;height:${L.h}px;transform:scale(${k})`;
  $('wrap').style.height=L.h*k+'px';
  for(const [id,color] of [['zl','left'],['zr','right']]){const [x,y,w,h]=L[id];$(id).style.cssText=`left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:var(--${color})`}
  board.style.left=L.bx+'px';board.style.top=L.by+'px';
  if(changed)tiles.forEach(t=>{if(t.cell<0)home(t);draw(t)});else tiles.forEach(draw);
}
function home(t){const i=t.slot;t.x=L.sx+(i%L.cols)*L.dx+t.jx;t.y=L.sy+Math.floor(i/L.cols)*L.dy+t.jy}
function draw(t){
  if(t.cell>=0){t.x=L.bx+t.cell%C*S;t.y=L.by+Math.floor(t.cell/C)*S}
  t.el.style.left=t.x+'px';t.el.style.top=t.y+'px';
  t.el.classList.toggle('in',t.cell>=0);
}
function start(){
  tiles.forEach(t=>t.el.remove());sel=null;stage.classList.remove('won');$('status').textContent='Перетащите кусочек на поле или нажмите на него, а потом на клетку.';
  const order=[...Array(N).keys()];
  for(let i=N-1;i>0;i--){const j=Math.random()*(i+1)|0;[order[i],order[j]]=[order[j],order[i]]}
  tiles=order.map((id,slot)=>{
    const el=document.createElement('button');el.className='t';el.setAttribute('aria-label','Кусочек '+(slot+1));
    el.style.backgroundImage=url;el.style.backgroundPosition=`-${id%C*S}px -${Math.floor(id/C)*S}px`;
    const t={id,slot,el,cell:-1,jx:Math.random()*12,jy:Math.random()*12};
    el.onpointerdown=e=>down(e,t);
    el.onclick=e=>{e.stopPropagation();if(e.detail===0)tap(t)};
    home(t);stage.append(el);draw(t);return t});
  count();
}
const locked=t=>t.cell===t.id;
const at=c=>tiles.find(t=>t.cell===c);
function pt(e){const r=stage.getBoundingClientRect();return{x:(e.clientX-r.left)/k,y:(e.clientY-r.top)/k}}
function cellAt(x,y){const c=Math.floor((x-L.bx)/S),r=Math.floor((y-L.by)/S);return c>=0&&c<C&&r>=0&&r<R?r*C+c:-1}
function select(t){sel?.el.classList.remove('sel');sel=t;t?.el.classList.add('sel')}
function place(t,c){
  const o=at(c);if(o===t)return;if(o&&locked(o))return;
  const from={cell:t.cell,x:t.x,y:t.y};
  if(o){o.cell=from.cell;o.x=from.x;o.y=from.y;draw(o);check(o)}
  t.cell=c;draw(t);check(t);count();
}
function check(t){
  if(!locked(t))return;
  t.el.classList.add('ok','flash');t.el.disabled=true;
}
function count(){
  const n=tiles.filter(locked).length;$('count').textContent=`На месте: ${n} из ${N}`;
  if(n===N){stage.classList.add('won');$('status').textContent='Готово! Картинка собрана.'}
}
function tap(t){
  if(locked(t))return;
  if(sel&&sel!==t&&t.cell>=0){const s=sel;select(null);place(s,t.cell)}
  else select(sel===t?null:t);
}
function down(e,t){
  if(locked(t)||e.button>0)return;e.preventDefault();
  const p=pt(e),ox=p.x-t.x,oy=p.y-t.y,orig={x:t.x,y:t.y};let moved=false;
  t.el.setPointerCapture(e.pointerId);
  t.el.onpointermove=ev=>{
    const q=pt(ev);if(!moved&&Math.hypot(q.x-p.x,q.y-p.y)<5)return;
    moved=true;select(null);t.el.classList.add('drag');
    t.x=Math.max(0,Math.min(L.w-S,q.x-ox));t.y=Math.max(0,Math.min(L.h-S,q.y-oy));
    t.el.style.left=t.x+'px';t.el.style.top=t.y+'px';
  };
  const end=ev=>{
    t.el.onpointermove=t.el.onpointerup=t.el.onpointercancel=null;t.el.classList.remove('drag');
    if(!moved){if(ev.type==='pointerup')tap(t);return}
    const c=cellAt(t.x+S/2,t.y+S/2),x=t.x,y=t.y;
    if(c<0){t.cell=-1;draw(t);return}
    t.x=orig.x;t.y=orig.y;
    const o=at(c);
    if(o&&o!==t&&locked(o)){draw(t);return}
    if(o===t){draw(t);return}
    place(t,c);
  };
  t.el.onpointerup=t.el.onpointercancel=end;
}
stage.onclick=e=>{
  if(!sel||e.target.closest('.t'))return;
  const p=pt(e),c=cellAt(p.x,p.y);if(c<0)return;
  const s=sel;select(null);place(s,c);
};
$('hint').onclick=()=>{
  peek=!peek;board.style.backgroundImage=peek?url:'';stage.classList.toggle('peek',peek);$('grid').style.display=peek?'none':'';
  $('hint').textContent=peek?'Скрыть образец':'Показать образец';$('hint').setAttribute('aria-pressed',peek);
};
$('again').onclick=start;
layout();start();addEventListener('resize',layout);
