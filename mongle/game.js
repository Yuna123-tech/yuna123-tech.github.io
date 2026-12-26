'use strict';
const $=s=>document.getElementById(s),cv=$('field'),ctx=cv.getContext('2d'),bg=document.createElement('canvas')
let c=ctx,W,H=940,M,scale,ratio,t=0,time=0,mode='home',stage=0,dog,ai,flock,focus,target,cd=0,rings=[],stars=[],goal,gate,think=0,ball,tipUntil=0,keys={},drag=null,sound=false,audio,seed=5
const PI=Math.PI, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y),rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const paths=['민들레 언덕','바람개비 들판','노을빛 고개'],ink='#273a42',cream='#fff9df',sizes=[5,7,9],pars=[13,20,26]
let intent=null,watch=null,dwell=0,miss=0,swaps=0
function signal(dt){
 const list=candidates()
 const q=list.filter(p=>p.y<dog.y+10&&dist(p,dog)<155&&(!ball||dist(p,ball)<106)).sort((a,b)=>dist(a,ball||dog)-dist(b,ball||dog))[0]
 if(!q||q!==watch){watch=q;dwell=0}
 if(q&&dog.speed>20&&!ball?.wake)dwell+=dt;else dwell=0
 if(intent){
 miss=q===intent?0:miss+dt
 if(miss>.45||still>1||intent.in||list.length<2||focus){intent=null;think=0}
 }
 if(!intent&&!focus&&q&&list.length>1&&dwell>.13&&still<.4){intent=q;miss=0;think=0}
}
let still=0,resting=false
let relay=0,limit=0
let data={open:0,best:[0,0,0]}
try{let a=JSON.parse(localStorage.getItem('mongle-demo1'));if([0,1,2].includes(a?.open)&&Array.isArray(a.best)&&a.best.length===3&&a.best.every(Number.isFinite))data=a}catch{}
stage=data.open
function oval(x,y,w,h,f,r=0){c.beginPath();c.ellipse(x,y,w,h,r,0,PI*2);c.fillStyle=f;c.fill()}
function box(x,y,w,h,f,r=3){c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function poly(f,...p){c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fillStyle=f;c.fill()}
function line(a,b,x,y,f,w){c.beginPath();c.lineCap='round';c.moveTo(a,b);c.lineTo(x,y);c.strokeStyle=f;c.lineWidth=w;c.stroke()}
function label(s,x,y,z,f=ink,b='',sw=5){c.font='1000 '+z+'px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';if(b){c.lineJoin='round';c.lineWidth=sw;c.strokeStyle=b;c.strokeText(s,x,y)}c.fillStyle=f;c.fillText(s,x,y)}
function at(x,y,k,fn){c.save();c.translate(x,y);c.scale(k,k);fn();c.restore()}
function post(x,y){box(x-8,y-37,16,42,'#985534');box(x-8,y-37,12,38,'#e7974e');box(x-8,y-39,16,7,'#ffda84');oval(x,y-24,2.4,2.4,'#734731')}
function rail(a,b,y){for(let v of [y-28,y-13]){box(a,v,b-a,12,'#a2603c');box(a,v,b-a,8,'#ffd18a')}let n=Math.ceil((b-a)/79);for(let i=0;i<=n;i++)post(a+i*(b-a)/n,y)}
function tree(x,y,k){at(x,y,k,()=>{oval(0,0,40,11,'#357d6459');box(-7,-49,14,51,'#965333');for(let j of [0,-23,-43]){let w=40+j*.42;oval(0,j-36,w,w*.82,'#207768');oval(-4,j-45,w*.91,w*.76,'#36a16b');oval(-9,j-54,w*.65,w*.48,'#8dca56')}})}
function scenery(){
 bg.width=Math.ceil(W*ratio);bg.height=Math.ceil(H*ratio);c=bg.getContext('2d');c.scale(ratio,ratio);seed=84
 let g=c.createLinearGradient(0,0,0,232);g.addColorStop(0,['#62cce6','#85c0ee','#ed9293'][stage]);g.addColorStop(1,stage===2?'#ffe2a0':'#fff8cd');box(0,0,W,H,g,0)
 oval(W*.76,91,53,53,'#fffaba')
 for(let i=0;i<8;i++){let x=rand()*W,y=65+rand()*70;for(let j=0;j<4;j++)oval(x+j*24,y,24,12+Math.sin(j)*15,'#fffdeacd')}
 for(let i=-120;i<W+120;i+=135){let y=86+rand()*51;poly('#7cb7bc',i-125,218,i,y,i+120,218);poly('#fffbe3',i-31,y+33,i,y,i+33,y+36,i+8,y+27,i,y+34,i-11,y+24)}
 for(let i=-50;i<W+140;i+=170)oval(i,226,178,64+rand()*35,'#60b784')
 g=c.createLinearGradient(0,180,0,H);g.addColorStop(0,['#bce560','#a2dc75','#efd267'][stage]);g.addColorStop(1,['#6ac76e','#5bc398','#e69758'][stage]);box(0,197,W,H,g,0)
 for(let i=0;i<900;i++){let x=rand()*W,y=197+rand()*750;oval(x,y,4+rand()*21,2+rand()*5,rand()<.5?'#fffcca24':'#32854917')}
 for(let i=0;i<W;i+=43)tree(i,207,.55+rand()*.55)
 at(M,178,.95,()=>{box(-71,-43,142,70,'#cc5746');for(let x=-65;x<68;x+=11)box(x,-40,5,67,'#ef7451');poly('#fe8761',-72,-40,0,-92,72,-40);line(-83,-37,0,-96,'#653d38',13);line(0,-96,83,-37,'#653d38',13);line(-82,-40,0,-99,cream,6);line(0,-99,82,-40,cream,6);box(-13,-69,26,26,cream);box(-9,-65,18,18,'#455464');box(-30,-28,60,56,cream);box(-25,-23,50,51,'#563839');for(let i of [-50,50]){box(i-10,-21,20,24,cream);box(i-7,-18,14,17,'#538c9b')}})
 oval(M,216,gate+15,34,'#e7c47a');oval(M,240,gate*.83,20,'#f5d989')
 for(let i=0;i<W*.68;i++){let x=rand()*W,y=255+rand()*685;line(x,y,x-3,y-6,'#32844655',3);line(x,y,x+4,y-4,'#32844655',3)
 if(i%6===0||x<34||x>W-34){let col=[cream,'#ffb89d','#ffed68'][i%3];for(let j=0;j<5;j++)oval(x+Math.sin(j*1.257)*4,y-6+Math.cos(j*1.257)*4,3,3,col);oval(x,y-6,2.6,2.6,'#eb973d')}}
 rail(0,M-gate,244);rail(M+gate,W,244);rail(0,W,901)
 for(let x of [M-gate,M+gate]){line(x,212,x,156,'#78432d',5);poly('#ee6541',x,157,x+30,167,x,179);oval(x,154,5,5,cream)}
 for(let y=255;y<945;y+=70){tree(-27,y,1.2);tree(W+27,y+19,1.3)}
 c=ctx
}
function pet(p,k=1){
 let {x,y,type,dir=1}=p,s=type==='w',buddy=type==='a',body=buddy?'#474660':'#ee9746',dark=buddy?'#292d45':'#9c5029',step=Math.sin(t*16+p.id)*Math.min(4,(p.speed||0)*.026)
 at(x,y,k,()=>{
 oval(0,15,24,7,'#29423240');c.scale(dir,1)
 for(let i of [-1,1]){box(i*11-4,4+step*i,8,12,s?ink:dark,4);box(i*11-3,12+step*i,7,5,s?ink:cream,3)}
 c.translate(0,Math.sin(t*3+p.id)*1.3-Math.abs(step)*.65)
 if(s){
 oval(0,-2,23,17,'#d6c9ad');for(let i=0;i<10;i++)oval(Math.sin(i*.628)*16,Math.cos(i*.628)*11-4,9,9,i===0?'#f0e4cb':cream)
 oval(1,-5,19,15,cream);oval(9,-2,14,13,'#483e48');for(let i of [-1,1]){oval(9+i*14,-8,7,4,ink,i*.55);oval(9+i*6,-3,2,2.6,'white');oval(9+i*9,2,2.5,1.6,'#eea58b');oval(9+i*5,-14,6,5,'#fffef4')}oval(9,3,2.3,1.5,'#231f27')
 }else{
 oval(-20,-6,7,13,body,-.84+Math.sin(t*8)*.27);oval(-26,-12,5,5,cream);oval(-3,0,20,14,body);oval(5,1,12,12,cream)
 for(let i of [-1,1]){let a=6+14*i;poly(dark,a-10,-14,a+4*i,-42,a+10,-14);poly('#f7a282',a-6,-16,a+3*i,-35,a+6,-16)}
 oval(6,-14,22,19,body);oval(6,-10,5,15,cream);oval(6,-6,16,10,cream)
 for(let i of [-1,1]){oval(6+9*i,-15,2.6,3.5,ink);oval(5+9*i,-16,1,1,'white');oval(6+15*i,-9,3,2,'#ffad86')}
 oval(6,-9,4,3,ink);oval(6,-3,3,3.3,'#e46b6c');poly(buddy?'#34d3ed':'#eb4941',-10,1,19,1,4,13)
 }
 })
}
function init(){
 intent=watch=null;miss=dwell=swaps=0;still=0;resting=false;time=think=cd=tipUntil=0;focus=target=ball=drag=null;keys={};rings=[];stars=[]
 dog={x:M-71,y:747,type:'d',id:8,dir:1};ai={x:M+71,y:747,type:'a',id:11,dir:-1}
 flock=Array.from({length:sizes[stage]},(_,i)=>({id:i,type:'w',sleep:[4,1,6].slice(0,1+stage).includes(i),x:W*([.24,.68,.44,.82,.32,.58,.17,.76,.46][i]),y:[410,377,518,565,638,658,538,459,344][i],vx:0,vy:0,dir:i%2?-1:1}))
}
function resize(){
 let old=W,rect=cv.getBoundingClientRect();scale=Math.min(rect.height/H,rect.width/520);W=Math.min(1260,rect.width/scale);M=W/2;goal={x:M,y:204};gate=[112,93,84][stage];ratio=Math.min(2.2,devicePixelRatio*scale)
 cv.width=rect.width*devicePixelRatio;cv.height=rect.height*devicePixelRatio
 $('stages').style.top=(rect.height/2+scale*86)+'px'
 if(old){for(let p of [...flock,dog,ai])p.x*=W/old;ball=drag=null}else init()
 scenery()
}
function par(){return limit||Math.round(pars[stage]*(1+(W-520)/1500))}
function fmt(n){return n.toFixed(1)+'초'}
function say(s,d=2){$('tip').textContent=s;tipUntil=time+d}
function tone(h,d=.13,end=h*1.3){
 if(!sound||!audio)return
 let o=audio.createOscillator(),g=audio.createGain(),a=audio.currentTime
 o.type='triangle';o.frequency.value=h;o.frequency.exponentialRampToValueAtTime(end,a+d);g.gain.value=.15;g.gain.exponentialRampToValueAtTime(.001,a+d);o.connect(g);g.connect(audio.destination);o.start();o.stop(a+d)
}
function move(p,x,y,v,dt){
 let a=x-p.x,b=y-p.y,d=Math.hypot(a,b)||1,n=Math.min(v,d/dt);p.speed=n
 if(Math.abs(a)>2)p.dir=Math.sign(a)
 p.x=clamp(p.x+n*a/d*dt,17,W-17);p.y=clamp(p.y+n*b/d*dt,254,862)
}
function bark(){
 if(cd>0||mode!=='run')return
 still=0;resting=false;cd=2.3;tone(360,.21,90);rings.push({...dog,r:0})
 for(let p of flock)if(!p.in&&dist(dog,p)<180){if(p.sleep){p.sleep=false;p.waiting=true;say('보리가 겁먹은 양을 안심시키러 가고 있어!',2);think=0}
 if(p.waiting)continue
 let d=dist(dog,p)||1;p.vx+=380*(p.x-dog.x)/d;p.vy+=380*(p.y-dog.y)/d}
}
// Online pairwise logistic preference model. Positive score = player likely to cover.
const profileKey='mongle-bori-v1'
let brain={w:[0,0,0],n:0,on:true},stored=true,approach=null,travel=0,nextObs=0,changed=0,observed=0,why='',lastShift=null
try{
 const v=JSON.parse(localStorage.getItem(profileKey))
 if(Array.isArray(v?.w)&&v.w.length===3&&v.w.every(x=>Number.isFinite(x)&&Math.abs(x)<=3)&&Number.isSafeInteger(v.n)&&v.n>=0&&typeof v.on==='boolean')brain={w:v.w,n:v.n,on:v.on}
}catch{stored=false}
function saveBrain(){
 try{localStorage.setItem(profileKey,JSON.stringify(brain));stored=true}catch{stored=false}
}
function candidates(){return flock.filter(q=>!q.in&&!q.sleep&&!q.waiting)}
function traits(p,all){
 let nearest=240
 for(const q of all)if(p!==q)nearest=Math.min(nearest,dist(p,q))
 return [(p.x-M)/M,(p.y-530)/300,(nearest-140)/100]
}
function dot(w,x){return w.reduce((a,b,i)=>a+b*x[i],0)}
function learn(p,sign){
 const all=candidates()
 if(!brain.on||all.length<2||!all.includes(p)||time<(p.learnAfter||0))return
 const x=traits(p,all),grad=[0,0,0]
 for(let q of all)if(q!==p){
 const delta=traits(q,all).map((v,i)=>sign*(x[i]-v))
 const err=1/(1+Math.exp(dot(brain.w,delta)))
 for(let i=0;i<3;i++)grad[i]+=err*delta[i]/(all.length-1)
 }
 if(Math.hypot(...grad)<.01)return
 brain.w=brain.w.map((v,i)=>clamp(v*.91+grad[i]*1.35,-3,3))
 brain.n++;observed++;p.learnAfter=time+3;saveBrain()
}
function observe(prevX,prevY){
 if(ball?.wake||!brain.on||time<nextObs||dog.speed<45){travel=0;approach=null;return}
 let p=candidates().filter(q=>q!==focus&&q.y<dog.y+18&&dist(q,dog)<170).sort((a,b)=>dist(a,dog)-dist(b,dog))[0]
 if(!p||approach!==p){travel=0;approach=p;return}
 const dx=dog.x-prevX,dy=dog.y-prevY
 travel=Math.max(0,travel+((p.x-dog.x)*dx+(p.y-dog.y)*dy)/Math.max(1,dist(p,dog)))
 if(travel>=32&&dist(p,dog)<126){learn(p,1);nextObs=time+1.25;travel=0}
}
const pairs=[['왼쪽','오른쪽'],['입구 가까운','입구에서 먼'],['무리 속','혼자 있는']]
function tendency(){
 if(!brain.on)return '학습 꺼짐'
 const a=brain.w.map(Math.abs),i=a.indexOf(Math.max(...a))
 if(brain.n<2||a[i]<.24)return '아직 관찰 중'
 return pairs[i][+(brain.w[i]>0)]+' 양을 자주 맡아'
}
function choose(list){
 const score=p=>Math.min(270,dist(dog,p))-.42*dist(p,ai)+.28*dist(p,goal)+(target===p?170:0)
 const best=(a,f)=>a.reduce((u,v)=>f(v)>f(u)?v:u)
 const waiting=list.filter(q=>q.waiting)
 if(waiting.length){why='겁먹은 양부터 안심시켜 줄게.';return focus?.waiting?focus:best(waiting,score)}
 if(focus){why='네가 별표로 맡긴 양을 몰고 있어.';return focus}
 if(intent&&list.includes(intent)&&list.length>1){
 why='네가 다가간 양은 네게 맡기고 다른 양을 골랐어.'
 if(target===intent){swaps++;say('보리 · 그 양은 부탁해! 내가 다른 양을 몰게.',1.7)}
 list=list.filter(q=>q!==intent)
 }
 const base=best(list,score)
 if(!intent)why='우리 둘의 거리와 입구 위치를 보고 골랐어.'
 if(still>2.5){why='네가 쉬는 동안 남은 양을 맡을게.';return base}
 if(!brain.on||brain.n<2||list.length<2)return base
 const adjust=p=>score(p)-145*Math.tanh(dot(brain.w,traits(p,list))*.85)
 const pick=best(list,adjust)
 if(pick!==base){
 let b=traits(base,list),delta=traits(pick,list).map((v,i)=>brain.w[i]*(b[i]-v))
 let i=delta.indexOf(Math.max(...delta))
 why='네가 맡을 것 같은 양 대신 '+pairs[i][+(brain.w[i]<0)]+' 양을 골랐어.'
 if(pick!==target){changed++;lastShift=why;if(target!==intent)say('보리 · '+pairs[i][+(brain.w[i]<0)]+' 양은 내게 맡겨!',1.7)}
 }
 return pick
}
function notebook(back,confirm=false){
 mode='notes'
 panel('AI 보리  ·  '+brain.n+'번 관찰','보리의 작전 수첩',
 confirm?'보리가 배운 습관을 지울까?<br>목장 해금과 최고 기록은 그대로 남아.':
 '<section><b>내가 본 너</b>　'+tendency()+'</section>'+
 '<section>네가 직접 다가간 양과 내게 맡긴 양을 비교해. 두 번 이상 관찰하면 네가 맡을 가능성이 낮은 양에 더 신경 써.</section>'+
 (back===resume?'<section><b>지금 내 선택</b>　'+(target&&!target.in?why:'양이 깨어나길 기다리고 있어.')+'</section>':'')+
 (lastShift?'<section><b>최근 작전 변경</b>　'+lastShift+'</section>':'')+
 '<section>별표 지정과 겁먹은 양이 우선이야. 학습을 꺼도 네 움직임을 보고 양을 넘겨줄 수 있어.</section>'+
 '<section><small>'+(stored?'이 브라우저에 학습 수치와 설정만 저장해.':'저장할 수 없어. 이번 접속 중에만 기억해.')+'</small></section>',
 confirm?'취소':back===resume?'계속하기':'돌아가기',confirm?()=>notebook(back):back)
 $('cover').className='rules'
 if(confirm){opt('학습 기록 지우기',()=>{brain.w=[0,0,0];brain.n=0;lastShift=null;think=0;saveBrain();notebook(back)});return}
 opt(brain.on?'학습 끄기':'학습 켜기',()=>{brain.on=!brain.on;think=0;saveBrain();notebook(back)})
 opt('학습 초기화',()=>notebook(back,true))
}
$('notes').onclick=()=>notebook(home)
$('strategy').onclick=()=>notebook(resume)

function tick(dt){
 const prevX=dog.x,prevY=dog.y
 time+=dt;cd=Math.max(0,cd-dt)
 let dx=+(keys.ArrowRight||keys.d||0)-(keys.ArrowLeft||keys.a||0),dy=+(keys.ArrowDown||keys.s||0)-(keys.ArrowUp||keys.w||0)
 if(dx||dy){ball=null;move(dog,dog.x+dx*100,dog.y+dy*100,293,dt)}
 else if(ball)move(dog,ball.x,ball.y,317,dt);else dog.speed=0
 still=Math.hypot(dog.x-prevX,dog.y-prevY)<dt*4?still+dt:0
 const yieldGate=still>1.1&&dog.y<395&&Math.abs(dog.x-M)<gate+125
 if(yieldGate&&!resting)say('입구에서 멈추면 몸을 낮춰 양을 보내 줘.',2)
 resting=yieldGate
 observe(prevX,prevY)
 signal(dt)
 let loose=flock.filter(p=>!p.in&&!p.sleep)
 rings=rings.filter(r=>(r.r+=dt*450)<180)
 if(focus?.in)focus=null
 if(!loose.length){
 target=null
 move(ai,M,306,180,dt)
 if(time>tipUntil)say('Zzz 양 가까이 가서 멍!을 눌러 줘.',3)
 return
 }
 think-=dt
 if(think<=0||target?.in||!target){
 think=.25
 target=choose(loose)

 }
 let p=target,ax=p.x+p.vx*.12,ay=p.y+p.vy*.12
 let tx=clamp(ax, M-gate+33,M+gate-33),ty=193
 if(ay<295&&Math.abs(ax-M)>gate)ty=ay
 let angle=Math.atan2(ay-ty,ax-tx)
 let diff=Math.atan2(ai.y-ay,ai.x-ax)-angle
 diff=Math.atan2(Math.sin(diff),Math.cos(diff))
 let orbit=Math.abs(diff)>.83
 if(orbit)angle+=diff-Math.sign(diff)*.74
 let r=orbit?94:48
 move(ai,ax+Math.cos(angle)*r,ay+Math.sin(angle)*r,216,dt)
 if(p.waiting&&dist(p,ai)<83){
 p.waiting=false;relay++;think=0;tone(510,.18,810)
 say('안심했어! 양 뒤에서 위쪽 입구로 몰아 줘.',2.3)
 }
 for(let s of loose){
 if(s.waiting)continue
 let fx=0,fy=0
 for(let q of loose)if(q!==s){
 let d=dist(q,s)||1
 if(d<42){fx+=(s.x-q.x)*(42-d)/d*5;fy+=(s.y-q.y)*(42-d)/d*5}
 else if(d<130){fx+=(q.x-s.x)*.09;fy+=(q.y-s.y)*.09}
 }
 for(let q of [dog,ai]){
 let d=dist(q,s)||1
 let a=q===dog?Math.max(0,137-d)*2.25*(resting?0:1):q===ai&&s===target&&!orbit?Math.max(0,109-d)*1.8:Math.max(0,42-d)*1.1
 fx+=a*(s.x-q.x)/d;fy+=a*(s.y-q.y)/d
 }
 let wind=stage===1?Math.sin(time*1.4)*22:stage===2?Math.sin(time*1.7)*29:0
 fx+=wind+Math.cos(t+s.id)*10;fy+=Math.sin(t*.9+s.id)*9
 if(s.y<315&&Math.abs(s.x-M)<gate-8)fy-=84
 if(s.x<57)fx+=(57-s.x)*3;if(s.x>W-57)fx-=(s.x-W+57)*3
 if(s.y>780)fy-=(s.y-780)*3
 if(s.y<275&&Math.abs(s.x-M)>gate-8)fx+=Math.sign(M-s.x)*48
 s.vx+=(fx-s.vx)*dt*6;s.vy+=(fy-s.vy)*dt*6
 s.x=clamp(s.x+dt*s.vx,24,W-24);s.y=clamp(s.y+dt*s.vy,240,829);s.speed=Math.hypot(s.vx,s.vy)
 if(Math.abs(s.vx)>6)s.dir=Math.sign(s.vx)
 if(s.y<251&&Math.abs(s.x-M)<gate-8){
 s.in=true;s.speed=0;tone(700,.16,1390)
 for(let i=0;i<14;i++)stars.push({x:s.x,y:240,vx:Math.random()*240-120,vy:-Math.random()*215,life:.8})
 if(focus===s)say('보리에게 맡긴 양이 도착했어!',1.5)
 if(flock.every(q=>q.in)){finish();return}
 }else if(s.y<260&&Math.abs(s.x-M)>=gate-8)s.y=260
 }
 stars=stars.filter(s=>{s.x+=dt*s.vx;s.y+=dt*s.vy;s.vy+=dt*490;return (s.life-=dt)>0})
}
function draw(){
 let z=scale*devicePixelRatio
 ctx.setTransform(z,0,0,z,(cv.width-W*z)/2,(cv.height-H*z)/2)
 c.fillStyle=['#62cce6','#85c0ee','#ed9293'][stage];c.fillRect(-3000,-3000,8000,8000);c.fillStyle=['#6ac76e','#5bc398','#e69758'][stage];c.fillRect(-3000,200,8000,4000);
 for(let x of [-W,W]){c.save();c.translate(x+W,0);c.scale(-1,1);c.drawImage(bg,0,0,W,H);box(0,0,W,H,'#143e38cc',0);c.restore()}
 c.drawImage(bg,0,0,W,H)
 if(mode==='home'){
 for(let [x,y,k] of [[.14,359,1.34],[.84,408,1.35],[.29,490,1.17],[.74,530,1.27],[.12,583,1.1]])pet({x:W*x,y,type:'w',dir:x<.5?1:-1,id:y},k)
 let w=Math.min(.94,W/640)
 at(M,251,w,()=>{
 label('몽글목장',0,12,108,'#29554b','#29554b',21);label('몽글목장',0,0,108,'#fff9d7','#29554b',17);label('몽글목장',0,-3,108,'#fff9d7')
 box(-123,71,246,44,'#27564b',21);label('두 발짝 콤비   ✦   DEMO',0,92,20,cream)
 })
 pet({...dog,x:M-62,y:454},2.32);pet({...ai,x:M+62,y:454},2.32)
 }else{
 let n=0
 label('입구',M,225,20,cream,ink)
 for(let s of flock)if(s.in){pet({...s,x:M+((n%5)-2)*29,y:187+Math.floor(n/5)*25},.63);n++}
 for(let i=-1;i<=1;i++)poly('#fffbe9',M+i*37,239+Math.sin(t*4)*4,M+i*37-11,253,M+i*37+11,253)
 if(stage)label(Math.sin(time*(stage===1?1.4:1.7))>0?'바람 →':'← 바람',M,125,20,cream,ink)
 if(ball&&dist(ball,dog)>15){oval(ball.x,ball.y,14,8,'#fff4cb98');oval(ball.x,ball.y,6,4,'#ef754d')}
 if(target&&!target.in){
 c.setLineDash([5,11]);line(ai.x,ai.y,target.x,target.y,'#1953838c',3);c.setLineDash([])
 oval(target.x,target.y+5,33,21,focus?'#fdcc47bd':'#7bd6ff8c')
 if(focus&&!focus.in)label('★',focus.x,focus.y-41,25,'#ffda56',ink)
 }
 if(intent&&!intent.in&&!focus&&target!==intent&&!target?.waiting){
 c.setLineDash([6,8]);line(dog.x,dog.y,intent.x,intent.y,'#b43c2acc',3);c.setLineDash([])
 oval(intent.x,intent.y+5,33,21,'#ff745599')
 label('나',intent.x,intent.y-37,18,cream,'#ab4023',7)
 }
 for(let r of rings){c.beginPath();c.arc(r.x,r.y,r.r,0,PI*2);c.strokeStyle='#fff8de';c.lineWidth=5;c.stroke()}
 for(let s of [...flock.filter(s=>!s.in),dog,ai].sort((a,b)=>a.y-b.y)){
 if(s===dog&&resting){c.save();c.translate(0,s.y*.42);c.scale(1,.58);pet(s,1.17);c.restore()}
 else pet(s,s.type==='w'?1.06:1.17)
 }
 for(let p of flock)if(p.waiting){
 box(p.x-42,p.y-66,84,29,'#20557e',13);label('보리 대기',p.x,p.y-51,16,'white')
 }
 for(let p of flock)if(p.sleep){
 let near=dist(p,dog)<180
 box(p.x-35,p.y-65,70,30,near?'#af3c27':'#494977',14)
 label(near?'멍!':'Z z z',p.x,p.y-49,20,'white')
 for(let i of [-1,1])line(p.x+9*p.dir+i*6-2,p.y-4,p.x+9*p.dir+i*6+2,p.y-4,ink,5)
 }
 for(let p of [dog,ai]){box(p.x- (p===dog?19:42),p.y-76,p===dog?38:84,27,p===dog?'#b73f26':'#20557e',13);label(p===dog?(resting?'쉼':'나'):'AI 보리',p.x,p.y-63,17,'white')}
 for(let s of stars)box(s.x,s.y,7,7,'#fff7aa')
 let sleeping=flock.filter(p=>p.sleep),waiting=flock.filter(p=>p.waiting)
 $('goal').textContent=waiting.length?'보리가 안심시키는 중 · '+waiting.length+'마리':sleeping.length?(sleeping.some(p=>dist(p,dog)<180)?'멍!으로 깨우기':'Zzz 양을 눌러 다가가기')+' · '+sleeping.length+'마리':'▲ 위쪽 입구로 몰기 · '+(flock.length-n)+'마리 남음'
 $('count').textContent=n+' / '+flock.length;$('clock').textContent=fmt(time)
 $('bark').textContent=cd>0?'멍! '+cd.toFixed(1):'멍!  ⦿';$('bark').disabled=cd>0
 $('strategy').textContent=(!brain.on?'기본 AI':brain.n<2?'관찰 '+brain.n+'/2':'작전 수첩')
 $('partner').textContent=focus?'★ 지정 해제':'보리에게 맡기기'
 }
 $('tip').hidden=mode!=='run'||time>tipUntil
}
function controls(){
 $('notes').hidden=mode!=='home'
 $('how').hidden=mode!=='home';$('goal').hidden=mode!=='run';$('tip').hidden=true
 $('cover').scrollTop=0
 $('cover').hidden=mode==='run';$('cover').className=mode==='home'?'home':''
 $('score').hidden=$('clock').hidden=mode!=='run'
 $('pause').hidden=$('bottom').hidden=mode!=='run'
 $('stages').hidden=mode!=='home'
 $('top').hidden=mode!=='run'&&mode!=='home';$('top').style.zIndex=mode==='home'?2:0
 $('menu').replaceChildren()
 drag=ball=null;keys={}
}
function opt(name,f,where='menu'){
 let el=document.createElement('button');el.textContent=name;el.onclick=f;$(where).append(el);return el
}
function panel(tag,title,desc,go,f){
 controls();$('tag').textContent=tag;$('title').textContent=title;$('desc').innerHTML=desc;$('play').textContent=go;$('play').onclick=f
}
function home(){
 mode='home';limit=0;init();resize()
 panel('','','AI 보리와 함께 양 '+sizes[stage]+'마리를 모두<br>위쪽 헛간으로 몰면 성공!',paths[stage]+'  ▶',()=>rules(true))
 $('stages').replaceChildren()
 paths.forEach((s,i)=>{let b=opt((i>data.open?'🔒 ':'')+(i+1)+'목장',()=>{stage=i;home()},'stages');b.disabled=i>data.open;b.className=i===stage?'active':''})
}
function rules(begin){
 mode='rules'
 let a=par()
 panel(paths[stage]+' · '+sizes[stage]+'마리','보리와 함께 양 몰기',
 '<section><b>① 깨우기</b>　빨간 목도리가 나야. Zzz 양을 누르면 가까이 가. 표시가 빨간색이 되면 <b>멍!</b>을 눌러. 다시 짖기까지 2.3초가 걸려.</section>'+
 '<section><b>② 보리와 나누기</b>　방금 깬 양은 겁이 나서 멈춰 있어. AI 보리가 다가가면 움직여. 파란 점선은 보리의 목표야. 깨어 있는 양을 누르면 보리에게 맡겨. 같은 양을 다시 누르면 해제돼. 보리는 겁먹은 양부터 돌봐.</section>'+
 '<section><b>역할 교대</b>　파란 점선이 닿은 양 바로 아래의 풀밭을 눌러 다가가 봐. 다른 양이 있으면 보리가 양을 넘겨줘. 빨간 점선은 네가 맡은 양이야. 별표 지정이 우선해.</section>'+
 '<section><b>③ 위로 몰기</b>　풀밭을 누르거나 방향키로 움직여. 양은 강아지를 피해 가니까 양 아래에 서 봐. 위쪽 깃발 사이로 '+sizes[stage]+'마리가 모두 들어가면 성공이야. 입구에서 멈추면 몸을 낮춰 길을 비켜 줘.</section>'+
 (stage?'<section>바람이 부는 방향으로 양이 밀려. 화살표를 봐.</section>':'')+
 '<section><b>별 3개</b> '+a+'초 이내 · <b>별 2개</b> '+fmt(a*1.6)+' 이내<br>더 걸려도 별 1개로 통과해. 시간 제한은 없어.</section>',
 begin?'양몰이 시작':'계속하기',begin?start:resume)
 $('cover').className='rules'
 if(begin)opt('목장 선택',home);else{opt('다시 도전',start);opt('처음으로',home)}
}
$('how').onclick=()=>rules(true)
function resume(){mode='run';controls()}
function start(){
 changed=observed=travel=nextObs=0;approach=lastShift=null;why=""
 relay=0;limit=0;limit=par()
 init();resize();mode='run';controls();$('level').textContent=(stage+1)+'목장'
 say('잠든 양 가까이 가서 멍!을 눌러 줘.',3.5)
 tone(450)
}
function pause(){
 if(mode!=='run')return
 rules(false)
}
function finish(){
 mode='end';time=Math.round(time*10)/10;let old=data.best[stage],best=!old||time<old
 if(best)data.best[stage]=time;data.open=Math.max(data.open,Math.min(stage+1,2))
 let saved=true;try{localStorage.setItem('mongle-demo1',JSON.stringify(data))}catch{saved=false}
 result()
 function result(){
 mode='end'
 panel(paths[stage]+'  ·  '+(time<=par()?'★★★':time<=par()*1.6?'★★☆':'★☆☆'),stage===2?'모두 집에 왔어!':'한 마리도 빠짐없이!','보리가 양을 넘겨준 횟수 '+swaps+'회<br>관찰 '+observed+'회 · 학습으로 목표 변경 '+changed+'회<br>보리와 함께 깨운 양 '+relay+'마리<br>'+flock.length+'마리 도착 · '+fmt(time)+(best?' · 최고 기록!':'')+'<br>최고 '+fmt(data.best[stage])+'  /  별 셋 '+par()+'초'+(saved?'':'<br>이 브라우저에 저장할 수 없어.'),stage===2?'첫 목장부터 다시':'다음 목장  ▶',()=>{stage=(stage+1)%3;home();rules(true)})
 opt('기록 도전',start);opt('보리 수첩',()=>notebook(result));opt('처음으로',home)
}
}
function point(e){return {x:(e.clientX-innerWidth/2)/scale+M,y:(e.clientY-cv.clientHeight/2)/scale+H/2}}
function assign(p){if(p.sleep){ball={x:p.x,y:p.y+80,wake:true};say('가까이 왔을 때 멍!을 눌러 줘.');return}intent=watch=null;dwell=0;focus=focus===p?null:p;if(focus)learn(focus,-1);think=0;say(focus?(flock.some(q=>q.waiting)&&!p.waiting?'겁먹은 양을 돌본 뒤 맡을게!':'보리야, 별이 뜬 양을 부탁해!'):'이제 보리가 직접 고를게.',1.6);tone(860)}
cv.onpointerdown=e=>{
 if(mode!=='run'||drag!==null)return
 let a=point(e),p=flock.filter(q=>!q.in&&(dist(a,q)<32||(q.sleep&&Math.abs(a.x-q.x)<36&&Math.abs(a.y-q.y+50)<21))).sort((u,v)=>dist(a,u)-dist(a,v))[0]
 if(p){assign(p);return}
 cv.setPointerCapture(e.pointerId);drag=e.pointerId;ball=a
}
cv.onpointermove=e=>{if(drag===e.pointerId)ball=point(e)}
cv.onpointercancel=cv.onpointerup=e=>{if(drag===e.pointerId)drag=null}
$('partner').onclick=()=>assign(focus||flock.filter(p=>!p.in&&!p.sleep).sort((a,b)=>dist(b,goal)-dist(a,goal))[0]||flock.find(p=>p.sleep))
$('pause').onclick=pause;$('bark').onclick=bark
$('audio').onclick=()=>{try{audio??=new AudioContext();audio.resume();sound=!sound;tone(630);$('audio').textContent=sound?'소리 끄기':'소리 켜기'}catch{$('audio').textContent='소리 불가'}}
onkeydown=e=>{if(e.key==='Escape')pause();if(mode!=='run')return;if(e.code==='Space'){e.preventDefault();if(!e.repeat)bark()}keys[e.key]=1}
onkeyup=e=>keys[e.key]=0
onblur=pause;document.onvisibilitychange=()=>{if(document.hidden)pause()}
onresize=resize
let prev=0
function frame(now){
 let dt=Math.min(.05,(now-prev)/1000);prev=now;t+=dt
 if(mode==='run'&&dt>0){let n=Math.ceil(dt*90);for(let i=0;i<n&&mode==='run';i++)tick(dt/n)}
 draw();requestAnimationFrame(frame)
}
resize();home();requestAnimationFrame(frame)
if(location.protocol==='https:' && 'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
