(function(){
  var N=12, M=20, T=N*N;
  var boardEl=document.getElementById('board'), msgEl=document.getElementById('msg'), flagsEl=document.getElementById('flags');
  document.getElementById('mines').textContent=M;
  var FLAG='<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="3" y="2" width="1.8" height="16" fill="#9a9a9a"/><path d="M4.8 2.5 17 7.5 4.8 12.5z" fill="#d9363e"/></svg>';
  var BOMB='<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="12" r="6.5" fill="#fff"/><rect x="8" y="2.5" width="4" height="3.5" rx="1" fill="#fff" transform="rotate(35 10 5)"/><path d="M13 4l2.5-1.5" stroke="#fff" stroke-width="1.3" fill="none"/><circle cx="16.5" cy="2.5" r="1.2" fill="#fff"/></svg>';
  var cells=[], mines, open, flag, adj, started, over, openCount, cur, cursorOn;

  for(var i=0;i<T;i++){
    var d=document.createElement('div');d.className='cell';d.setAttribute('role','gridcell');d.dataset.i=i;
    boardEl.appendChild(d);cells.push(d);
  }

  function nb(i){
    var r=Math.floor(i/N),c=i%N,res=[];
    for(var dr=-1;dr<=1;dr++)for(var dc=-1;dc<=1;dc++){
      if(!dr&&!dc)continue;var rr=r+dr,cc=c+dc;
      if(rr>=0&&rr<N&&cc>=0&&cc<N)res.push(rr*N+cc);
    }
    return res;
  }

  function reset(){
    mines=new Array(T).fill(false);open=new Array(T).fill(false);flag=new Array(T).fill(false);adj=new Array(T).fill(0);
    started=false;over=false;openCount=0;cur=0;cursorOn=false;
    msgEl.textContent='';msgEl.className='msg';
    for(var i=0;i<T;i++)draw(i);
    updFlags();
  }

  function place(first){
    var banned=nb(first).concat(first), pool=[];
    for(var i=0;i<T;i++)if(banned.indexOf(i)<0)pool.push(i);
    for(var k=pool.length-1;k>0;k--){var j=Math.floor(Math.random()*(k+1));var t=pool[k];pool[k]=pool[j];pool[j]=t}
    for(var m=0;m<M;m++)mines[pool[m]]=true;
    for(var a=0;a<T;a++)adj[a]=nb(a).filter(function(x){return mines[x]}).length;
    started=true;
  }

  function draw(i,boom){
    var el=cells[i],cls='cell';
    if(open[i])cls+=' open';
    else if(flag[i])cls+=' flag';
    if(over&&mines[i]&&!flag[i]&&!open[i])cls+=' mine';
    if(boom)cls+=' mine';
    if(cursorOn&&i===cur)cls+=' cur';
    el.className=cls;
    if(open[i])el.textContent=adj[i]?adj[i]:'';
    else if(boom||(over&&mines[i]&&!flag[i]))el.innerHTML=BOMB;
    else if(flag[i])el.innerHTML=FLAG;
    else el.textContent='';
  }

  function updFlags(){flagsEl.textContent=flag.filter(Boolean).length}

  function openCell(i){
    if(over||flag[i]||open[i])return;
    if(!started)place(i);
    if(mines[i]){lose(i);return}
    var stack=[i];
    while(stack.length){
      var x=stack.pop();
      if(open[x]||flag[x]||mines[x])continue;
      open[x]=true;openCount++;draw(x);
      if(adj[x]===0)nb(x).forEach(function(y){if(!open[y]&&!flag[y])stack.push(y)});
    }
    if(openCount===T-M)win();
  }

  function toggleFlag(i){
    if(over||open[i])return;
    flag[i]=!flag[i];draw(i);updFlags();
  }

  function lose(i){
    over=true;
    for(var k=0;k<T;k++)draw(k,k===i);
    msgEl.textContent='Вы проиграли';msgEl.className='msg lose';
  }

  function win(){
    over=true;
    for(var k=0;k<T;k++){if(mines[k])flag[k]=true;draw(k)}
    updFlags();
    msgEl.textContent='Победа!';msgEl.className='msg win';
  }

  function setCur(i,on){var old=cur;cur=i;cursorOn=on;draw(old);draw(cur)}

  // мышь
  boardEl.addEventListener('mousedown',function(e){
    var t=e.target.closest('.cell');if(!t)return;
    var i=+t.dataset.i;
    if(e.button===0){setCur(i,false);openCell(i)}
    else if(e.button===2){setCur(i,false);toggleFlag(i)}
  });
  boardEl.addEventListener('contextmenu',function(e){e.preventDefault()});

  // клавиатура
  document.addEventListener('keydown',function(e){
    var r=Math.floor(cur/N),c=cur%N,moved=false;
    if(e.key==='ArrowUp'){r=Math.max(0,r-1);moved=true}
    else if(e.key==='ArrowDown'){r=Math.min(N-1,r+1);moved=true}
    else if(e.key==='ArrowLeft'){c=Math.max(0,c-1);moved=true}
    else if(e.key==='ArrowRight'){c=Math.min(N-1,c+1);moved=true}
    else if(e.key===' '||e.key==='Enter'){
      if(e.target.closest&&e.target.closest('button'))return;
      e.preventDefault();
      if(!cursorOn){setCur(cur,true);}
      if(e.ctrlKey)toggleFlag(cur);else openCell(cur);
      return;
    }
    if(moved){e.preventDefault();setCur(r*N+c,true)}
  });

  document.getElementById('new').addEventListener('click',function(){reset();boardEl.focus()});
  reset();
  boardEl.focus();
})();
