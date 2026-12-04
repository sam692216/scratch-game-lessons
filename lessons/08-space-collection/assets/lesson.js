(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const arena = byId('arena');
  const draw = arena.getContext('2d');
  const frames = Object.fromEntries(['stage','end','ship','rock','battery'].map(name => [name,new Image()]));
  const status = byId('game-status');
  const size = {ship: [51,63], rock: [36,36], battery: [25,39]};
  const shipY = 309;
  const limit = (value,low,high) => Math.max(low,Math.min(high,value));

  let game = {mode:'ready',shipX:240,seconds:60,score:0,objects:[]};
  let frame = 0;
  const arrows = new Set();

  function image(name,x,y,width,height,angle=0) {
    if (!frames[name].naturalWidth) return;
    draw.save();
    draw.translate(x,y);
    draw.rotate(angle);
    draw.drawImage(frames[name],-width/2,-height/2,width,height);
    draw.restore();
  }

  function paint() {
    draw.clearRect(0,0,480,360);
    image(game.mode === 'end' ? 'end' : 'stage',240,180,480,360);
    if (game.mode === 'end') return;
    for (const item of game.objects) {
      image(item.kind,item.x,item.y,...size[item.kind]);
    }
    image('ship',game.shipX,shipY,size.ship[1],size.ship[0],-Math.PI/2);
  }

  function updateHud() {
    byId('score').textContent = game.score;
    byId('seconds').textContent = game.seconds;
  }

  function finish(reason) {
    game.mode = 'end';
    game.objects = [];
    arrows.clear();
    status.textContent = reason + ' 這次接到 ' + game.score + ' 顆電池。想再挑戰，可按「開始／重玩」。';
  }

  function intersects(item) {
    const [width,height] = size[item.kind];
    return Math.abs(item.x-game.shipX) < (width+size.ship[0])*.39 &&
           Math.abs(item.y-shipY) < (height+size.ship[1])*.39;
  }

  function addObject(kind) {
    game.objects.push({kind,x:38+Math.random()*404,y:-16});
  }

  function tick(now) {
    if (game.mode !== 'play') return;
    const elapsed = (now-game.started)/1000;
    const dt = Math.min(.08,(now-game.last)/1000);
    game.last = now;
    game.seconds = Math.max(0,60-Math.floor(elapsed));
    if (game.seconds === 0) finish('時間到！');
    else {
      const direction = Number(arrows.has('ArrowRight'))-Number(arrows.has('ArrowLeft'));
      game.shipX = limit(game.shipX + direction*230*dt,26,454);
      if (elapsed >= game.nextBattery) {
        addObject('battery');
        game.nextBattery = elapsed+1.15;
      }
      if (elapsed >= game.nextRock) {
        addObject('rock');
        game.nextRock = elapsed+1.35;
      }
      for (const item of game.objects) item.y += (item.kind === 'rock' ? 150 : 120)*dt;
      if (game.objects.some(item => item.kind === 'rock' && intersects(item))) finish('撞到隕石了！');
      else {
        game.objects = game.objects.filter(item => {
          if (item.kind === 'battery' && intersects(item)) {
            game.score += 1;
            return false;
          }
          return item.y < 380;
        });
      }
    }
    updateHud();
    paint();
    if (game.mode === 'play') frame = requestAnimationFrame(tick);
  }

  byId('start').addEventListener('click', () => {
    cancelAnimationFrame(frame);
    const now = performance.now();
    game = {mode:'play',shipX:240,seconds:60,score:0,objects:[],
      started:now,last:now,nextBattery:.55,nextRock:1.5};
    arrows.clear();
    updateHud();
    paint();
    arena.focus({preventScroll:true});
    status.textContent = '任務開始！接電池、閃隕石。';
    frame = requestAnimationFrame(tick);
  });
  const point = event => {
    if (game.mode !== 'play') return;
    const box = arena.getBoundingClientRect();
    game.shipX = limit((event.clientX-box.left)*480/box.width,26,454);
  };
  arena.addEventListener('pointermove',point);
  arena.addEventListener('pointerdown',point);
  arena.addEventListener('keydown',event => {
    if (game.mode !== 'play' || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    arrows.add(event.key);
  });
  window.addEventListener('keyup',event => arrows.delete(event.key));
  arena.addEventListener('blur',() => arrows.clear());
  for (const [id,dx] of [['go-left',-42],['go-right',42]]) {
    byId(id).addEventListener('click',() => {
      if (game.mode !== 'play') return;
      game.shipX = limit(game.shipX+dx,26,454);
      arena.focus({preventScroll:true});
    });
  }
  for (const [name,frameImage] of Object.entries(frames)) {
    frameImage.addEventListener('load',paint);
    frameImage.src = 'assets/'+name+'.png';
  }

  const checkboxes = [...document.querySelectorAll('[data-mission]')];
  const progressKey = 'afu-lesson8-space-progress-v1';
  let done = [];
  try {
    const stored = JSON.parse(localStorage.getItem(progressKey));
    if (Array.isArray(stored)) done = stored;
  } catch {}
  function updateProgress() {
    done = checkboxes.filter(box=>box.checked).map(box=>box.dataset.mission);
    byId('progress').textContent = '完成 '+done.length+'／'+checkboxes.length;
    try { localStorage.setItem(progressKey,JSON.stringify(done)); } catch {}
  }
  for (const box of checkboxes) {
    box.checked = done.includes(box.dataset.mission);
    box.addEventListener('change',updateProgress);
  }
  byId('reset-progress').addEventListener('click',() => {
    for (const box of checkboxes) box.checked = false;
    updateProgress();
  });
  updateProgress();

  let order = [];
  const optionButtons = [...document.querySelectorAll('[data-step]')];
  const result = byId('order-result');
  for (const button of optionButtons) {
    button.addEventListener('click',() => {
      order.push(button.dataset.step);
      const item = document.createElement('li');
      item.textContent = button.textContent;
      byId('sequence').append(item);
      button.disabled = true;
      result.textContent = '';
    });
  }
  byId('check-order').addEventListener('click',() => {
    if (order.length < 3) result.textContent = '還有積木沒選到，排完三塊再試。';
    else if (order.join(' ') === 'touch score delete') result.textContent = '排對了！先判斷碰到，再加分，最後刪除這顆電池。';
    else result.textContent = '再試一次！先想想應該在哪一步才知道有沒有接到。';
  });
  byId('clear-order').addEventListener('click',() => {
    order = [];
    byId('sequence').replaceChildren();
    for (const button of optionButtons) button.disabled = false;
    result.textContent = '';
    optionButtons[0].focus();
  });
})();
