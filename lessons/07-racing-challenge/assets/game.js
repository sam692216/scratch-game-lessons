(() => {
 'use strict';
 const $=id=>document.getElementById(id), canvas=$('race-canvas'), ctx=canvas.getContext('2d');
 const images={}; for(const name of ['player','traffic','endgame']){const im=new Image();im.src='assets/'+name+'.svg';im.onload=draw;images[name]=im;}
 const music=new Audio('assets/music.wav'), skid=new Audio('assets/skid.wav');music.loop=true;music.volume=.3;skid.volume=.6;
 const keys=new Set();let state,previous=performance.now();
 function silence(){music.pause();music.currentTime=0;skid.pause();skid.currentTime=0;}
 function play(audio){if($('race-sound').checked)audio.play().catch(()=>{});}
 function reset(){silence();state={phase:'ready',x:240,score:0,remaining:60,duration:60,elapsed:0,spawn:0,cars:[],road:0,spin:0,angle:0,safe:false};keys.clear();hud();$('race-status').textContent='按開始，再把滑鼠移到賽道上。';draw();}
 function hud(){for(const [id,v] of [['race-score',state.score],['race-time',state.remaining]])if($(id).textContent!==String(v))$(id).textContent=v;canvas.dataset.phase=state.phase;}
 function start(){reset();state.phase='playing';state.duration=Number($('race-duration').value);state.remaining=state.duration;state.safe=$('race-safe').checked;previous=performance.now();canvas.focus({preventScroll:true});$('race-status').textContent=state.safe?'觀察模式：碰撞暫停，觀察倒數與離場加分。':'左右閃開來車；成功離場的來車，每輛加 1 分。';hud();play(music);}
 function end(reason){state.phase='ended';silence();keys.clear();$('race-status').textContent=(reason==='crash'?'撞車了！':'時間到！')+' 本次 '+state.score+' 分，剩餘 '+state.remaining+' 秒。按開始可重玩。';hud();draw();}
 function car(img,x,y,angle=0,hue=0){ctx.save();ctx.translate(x,y);ctx.rotate(-Math.PI/2+angle);if(hue)ctx.filter='hue-rotate('+hue+'deg)';if(img.complete&&img.naturalWidth)ctx.drawImage(img,-33.5,-20,67,40);else{ctx.fillStyle='#61c9ff';ctx.fillRect(-31,-17,62,34);}ctx.restore();}
 function draw(){if(!state)return;ctx.clearRect(0,0,480,360);if(state.phase==='ended'&&images.endgame?.complete&&images.endgame.naturalWidth){ctx.drawImage(images.endgame,0,0,480,360);return;}ctx.fillStyle='#4d4d4d';ctx.fillRect(0,0,480,360);ctx.fillStyle='#fff';for(const x of [160,320])for(let y=-80+state.road;y<400;y+=72)ctx.fillRect(x-4,y,9,37);for(const c of state.cars)car(images.traffic,c.x,c.y,0,c.hue);car(images.player,state.x,322,state.angle);if(state.phase==='ready'){ctx.fillStyle='#10243bda';ctx.fillRect(42,118,396,103);ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='bold 29px "Microsoft JhengHei",sans-serif';ctx.fillText('60 秒賽車挑戰',240,162);ctx.font='18px "Microsoft JhengHei",sans-serif';ctx.fillText('左右閃避，安全通過就加分',240,198);}}
 function frame(now){const dt=Math.min(.05,(now-previous)/1000);previous=now;if(state?.phase==='playing'){
  state.elapsed+=dt;state.remaining=Math.max(0,state.duration-Math.floor(state.elapsed));if(state.elapsed>=state.duration){state.remaining=0;end('time');}
  else{if(keys.has('ArrowLeft'))state.x=Math.max(18,state.x-320*dt);if(keys.has('ArrowRight'))state.x=Math.min(462,state.x+320*dt);state.road=(state.road+240*dt)%72;state.spawn-=dt;
   if(state.spawn<=0){state.cars.push({x:20+Math.random()*440,y:-22,hue:Math.random()*360});state.spawn=.3+Math.random()*.5;}
   for(const c of state.cars)c.y+=210*dt;
   if(!state.safe&&state.cars.some(c=>Math.abs(c.x-state.x)<28&&Math.abs(c.y-322)<55)){state.phase='crash';state.spin=0;music.pause();play(skid);$('race-status').textContent='撞車！倒數和來車先停住，打滑後切換結束背景。';}
   else{const passed=state.cars.filter(c=>c.y>370);state.score+=passed.length;state.cars=state.cars.filter(c=>c.y<=370);}
  }hud();draw();
 }else if(state?.phase==='crash'){state.spin+=dt;state.x+=240*dt;state.angle+=Math.PI*2.5*dt;if(state.spin>=.5)end('crash');else draw();}requestAnimationFrame(frame);}
 function pointer(e){if(state.phase!=='playing')return;const rect=canvas.getBoundingClientRect();state.x=Math.max(18,Math.min(462,(e.clientX-rect.left)*480/rect.width));}
 canvas.addEventListener('pointermove',pointer);canvas.addEventListener('pointerdown',e=>{canvas.focus({preventScroll:true});pointer(e);});
 canvas.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){keys.add(e.key);e.preventDefault();}});canvas.addEventListener('keyup',e=>keys.delete(e.key));canvas.addEventListener('blur',()=>keys.clear());window.addEventListener('blur',()=>keys.clear());
 for(const [id,key]of [['race-left','ArrowLeft'],['race-right','ArrowRight']]){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(key);});for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,()=>keys.delete(key));b.addEventListener('click',e=>{if(e.detail===0&&state.phase==='playing'){state.x=Math.max(18,Math.min(462,state.x+(key==='ArrowLeft'?-35:35)));draw();}});}
 $('race-start').onclick=start;$('race-reset').onclick=reset;$('race-sound').onchange=()=>{if(!$('race-sound').checked)silence();else if(state.phase==='playing')play(music);};
 document.addEventListener('visibilitychange',()=>{keys.clear();previous=performance.now();});reset();requestAnimationFrame(frame);
})();

/* Short, independent gameplay illustrations for choosing lesson 8. */
(() => {
 'use strict';const $=id=>document.getElementById(id),c=$('next-canvas'),g=c.getContext('2d'),keys=new Set();
 let s,last=performance.now();const names={runner:'萌寵跳躍跑酷',platform:'平台闖關',collect:'太空收集任務'};
 function reset(mode=$('preview-mode').value){s={mode,running:false,elapsed:0,x:45,y:274,vy:0,grounded:true,obs:[],spawn:1,score:0};keys.clear();$('next-status').textContent='選一種玩法，再按開始體驗。';c.dataset.mode=mode;c.dataset.phase='ready';draw();}
 function start(){reset();s.running=true;last=performance.now();c.focus({preventScroll:true});$('next-status').textContent=s.mode==='runner'?'按空白鍵或跳躍按鈕，跳過迎面而來的箱子。':s.mode==='platform'?'左右移動，按空白鍵跳上平台，碰到右上角旗子。':'左右移動接黃色星星，避開紫色隕石。';c.dataset.phase='playing';}
 function jump(){if(s.running&&s.mode!=='collect'&&s.grounded){s.vy=-460;s.grounded=false;}}
 function end(message){s.running=false;keys.clear();c.dataset.phase='ended';$('next-status').textContent=message+' 這是選題體驗，按開始可以再試一次。';}
 function draw(){if(!s)return;g.clearRect(0,0,480,320);g.fillStyle=s.mode==='collect'?'#11243b':'#dff2fc';g.fillRect(0,0,480,320);g.textAlign='left';g.font='bold 18px "Microsoft JhengHei",sans-serif';g.fillStyle=s.mode==='collect'?'#fff':'#173a52';g.fillText(names[s.mode],15,27);g.font='16px "Microsoft JhengHei",sans-serif';g.fillText('體驗得分 '+s.score,15,52);
  if(s.mode==='collect'){
   for(let i=0;i<23;i++){g.fillStyle='#ffffff70';g.fillRect((i*73)%480,(i*97)%320,2,2);}for(const o of s.obs){g.fillStyle=o.good?'#ffce54':'#a78bd9';g.beginPath();g.arc(o.x,o.y,o.good?10:16,0,Math.PI*2);g.fill();}g.fillStyle='#64d6c4';g.beginPath();g.moveTo(s.x,264);g.lineTo(s.x-19,301);g.lineTo(s.x+19,301);g.closePath();g.fill();
  }else{g.fillStyle='#6cba9d';g.fillRect(0,310,480,10);if(s.mode==='platform'){for(const p of platforms()){g.fillStyle='#457a89';g.fillRect(p.x,p.y,p.w,12);}g.fillStyle='#187c64';g.fillRect(432,76,4,65);g.fillStyle='#f3b83f';g.beginPath();g.moveTo(436,76);g.lineTo(464,88);g.lineTo(436,101);g.closePath();g.fill();}
   for(const o of s.obs){g.fillStyle='#d9893f';g.fillRect(o.x,o.y,o.w,o.h);g.strokeStyle='#865226';g.strokeRect(o.x+4,o.y+4,o.w-8,o.h-8);}g.fillStyle='#aa7954';g.fillRect(s.x,s.y,34,36);g.fillStyle='#aa7954';g.beginPath();g.arc(s.x+7,s.y+2,8,0,Math.PI*2);g.arc(s.x+27,s.y+2,8,0,Math.PI*2);g.fill();g.fillStyle='#18323e';g.fillRect(s.x+24,s.y+10,4,4);
  }
  if(!s.running&&c.dataset.phase==='ready'){g.fillStyle=s.mode==='collect'?'#ffffff':'#1b405c';g.textAlign='center';g.font='bold 23px "Microsoft JhengHei",sans-serif';g.fillText('按開始，試試這種玩法',240,160);}}
 function platforms(){return[{x:0,y:310,w:480},{x:145,y:250,w:100},{x:280,y:195,w:95},{x:400,y:140,w:70}];}
 function frame(now){const dt=Math.min(.04,(now-last)/1000);last=now;if(s.running){s.elapsed+=dt;if(s.elapsed>=20)end('體驗時間到！');else if(s.mode==='collect'){
   const dx=(keys.has('ArrowRight')?1:0)-(keys.has('ArrowLeft')?1:0);s.x=Math.max(20,Math.min(460,s.x+dx*240*dt));s.spawn-=dt;if(s.spawn<=0){s.obs.push({x:20+Math.random()*440,y:50,good:Math.random()>.3});s.spawn=.65;}for(const o of s.obs)o.y+=130*dt;
   for(const o of s.obs)if(!o.used&&Math.abs(o.x-s.x)<27&&Math.abs(o.y-284)<28){o.used=true;if(o.good)s.score++;else end('碰到隕石了。');}s.obs=s.obs.filter(o=>o.y<340&&!o.used);
  }else{
   const prevBottom=s.y+36;if(s.mode==='platform'){const dx=(keys.has('ArrowRight')?1:0)-(keys.has('ArrowLeft')?1:0);s.x=Math.max(0,Math.min(446,s.x+dx*180*dt));}s.vy+=1300*dt;s.y+=s.vy*dt;s.grounded=false;
   for(const p of s.mode==='platform'?platforms():[{x:0,y:310,w:480}])if(s.vy>=0&&prevBottom<=p.y+.5&&s.y+36>=p.y&&s.x+31>p.x&&s.x<p.x+p.w){s.y=p.y-36;s.vy=0;s.grounded=true;}
   if(s.mode==='runner'){s.spawn-=dt;if(s.spawn<=0){s.obs.push({x:485,y:278,w:30,h:32});s.spawn=1.6+Math.random()*.6;}for(const o of s.obs){o.x-=170*dt;if(!o.scored&&o.x+o.w<s.x){o.scored=true;s.score++;}if(s.x+30>o.x&&s.x+4<o.x+o.w&&s.y+35>o.y&&s.y<o.y+o.h)end('碰到箱子了。');}s.obs=s.obs.filter(o=>o.x>-40);}
   else if(s.x+34>430&&s.y+36<150){s.score=1;end('成功到達旗子！');}
  }draw();}requestAnimationFrame(frame);}
 $('preview-mode').onchange=()=>reset();$('next-start').onclick=start;$('next-reset').onclick=()=>reset();$('next-jump').onclick=jump;
 for(const [id,key]of [['next-left','ArrowLeft'],['next-right','ArrowRight']]){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(key);});for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,()=>keys.delete(key));b.addEventListener('click',e=>{if(e.detail===0&&s.running){s.x=Math.max(0,Math.min(446,s.x+(key==='ArrowLeft'?-20:20)));draw();}});}
 c.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight',' '].includes(e.key)){e.preventDefault();keys.add(e.key);if(e.key===' '&&!e.repeat)jump();}});c.addEventListener('keyup',e=>keys.delete(e.key));c.addEventListener('blur',()=>keys.clear());c.addEventListener('pointerdown',()=>{c.focus({preventScroll:true});if(s.mode!=='collect')jump();});c.addEventListener('pointermove',e=>{if(s.running&&s.mode==='collect'){const r=c.getBoundingClientRect();s.x=Math.max(20,Math.min(460,(e.clientX-r.left)*480/r.width));}});window.addEventListener('blur',()=>keys.clear());reset();requestAnimationFrame(frame);
})();
