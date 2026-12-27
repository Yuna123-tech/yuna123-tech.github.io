'use strict'
const $=id=>document.getElementById(id)
function pixel(canvas,pattern,palette){
 const ctx=canvas.getContext('2d')
 pattern.forEach((r,y)=>[...r].forEach((v,x)=>{if(palette[v]){ctx.fillStyle=palette[v];ctx.fillRect(x,y,1,1)}}))
}
pixel($('cat'),[
 '        ##            ##',
 '        #x#          #x#',
 '        #xp#        #px#',
 '        #xpp########ppx#',
 '        #xpxvvvvvvvxxpx#',
 '        #xxxxxxxxxxxxxx#',
 '       #xxxxxxxxxxxxxxxx#',
 '       #xxgggxxxxxxgggxx#',
 '       #xxgwgxxxxxxgwgxx#',
 '       #xxgggxxxxxxgggxx#    ###',
 '     ##xxxxxxxppxxxxxxxx##  #vvx#',
 '       #pxxxxxxxxxxxxxxp#  #vxx#',
 '     ##x#xxxxwwwwxxxxxx#x# #xx#',
 '         #xrrrrrrrrrrr#    #vx#',
 '   www   #xxrrgygrrxxx#     #vx#',
 '    wwwww#xxxxgygxxxxxx#     #vx#',
 '     wwwp############xxx#    #vx#',
 '    www#ywwwwwwwwwwwy#xx#    #xx#',
 '      #yyrrwwwwwwwrryy#xx#  #vxx#',
 '      #wywwrrwwwrrwwyy#xx###vxx#',
 '      #wywwwwrrrwwwwyy#xxxxxxx#',
 '      #wywwwwwwwwwwwyy#xxxxx##',
 '      #yyyyyyyyyyyyyyy#xxx##',
 '      #####################',
 '        #wwwwx#   #wwwwx#',
 '       ########  ########',
],{'#':'#100f28',x:'#262143',v:'#544070',p:'#ff9393',g:'#ffd35d',w:'#fff7ce',r:'#cf4664',y:'#e4a15b'})
function envelope(v){
 const el=document.createElement('canvas');el.width=16;el.height=12
 pixel(el,[' ############## ','#wwwwwwwwwwwwww#','#wssaaaaaaaaass#','#waassaaaaassaa#','#waaassaaassaaa#','#waaaaassaaaaaa#','#waaaammmmaaaaa#','#waaasmmwmsaaaa#','#waassmmmmsaaaa#','#wassaaaaaassaa#','#ssssssssssssss#',' ############## '],{'#':'#201b45',w:'#fffde1',a:['','#82e4fa','#ff9fb9','#ffdb63'][v],s:['','#3498ca','#db5478','#d88236'][v],m:'#933859'})
 return el
}
let g,lines=[],both=false,report=false,prizes=[],persistent=true
const badges=['달섬의 비밀','무분실 경비','도구 없이 승리','섬으로 배달','축제 초대']
const key='moonpost1'
try{const a=JSON.parse(localStorage.getItem(key));if(Array.isArray(a))prizes=badges.filter(b=>a.includes(b))}catch{persistent=false}
function collect(b){if(!prizes.includes(b))prizes.push(b);try{localStorage.setItem(key,JSON.stringify(prizes))}catch{persistent=false}}
function newCase(){g=freshGame();advance(true)}
function advance(first=false){
 if(!first)g.turn=deal(g)
 lines=[];both=false;report=false;render()
}
function select(i){
 if(report)return
 if(lines.includes(i))lines=lines.filter(k=>k!==i)
 else if(!both)lines=[i]
 else lines=[...lines.slice(-1),i]
 render()
}
function lane(k){
 const el=document.createElement('button')
 el.className=(k<4?'col ':'')+(lines.includes(k)?'guard':'')
 el.textContent=streets[k]
 el.disabled=report||!possible(g.turn,k)
 el.setAttribute('aria-pressed',String(lines.includes(k)))
 el.setAttribute('aria-label',streets[k]+(k<4?' 세로':' 가로')+' 경비')
 el.onclick=()=>{select(k);$('board').querySelectorAll('button')[k].focus({preventScroll:true})}
 $('board').append(el)
}
const names=['','하늘','분홍','금색']
function render(){
 const h=g.turn,round=g.history.length+(report?0:1)
 $('night').textContent='NIGHT 0'+round+'  /  AI 루루'
 $('found').textContent='◆'.repeat(g.hits)+'◇'.repeat(3-g.hits)+' '+g.hits+'/3'
 $('lost').textContent='■'.repeat(g.lost.length)+'□'.repeat(4-g.lost.length)+' '+g.lost.length+'/4'
 $('board').replaceChildren()
 const moon=document.createElement('div');moon.textContent='✦';$('board').append(moon)
 for(let i=0;i<4;i++)lane(i)
 for(let n=0;n<16;n++){
 if(n%4===0)lane(4+n/4)
 const el=document.createElement('div');el.className='room'
 let v=h.letters[n],note=address(n)
 if(v){
 el.classList.add('letter',['','blue','pink','gold'][v]);note+=' '+names[v]+' 편지'
 if(h.excluded===n){el.textContent='제외';note+=' 제외'}else el.append(envelope(v))
 let tag=document.createElement('i');tag.textContent=address(n);el.append(tag)
 }else if(g.lost.includes(n)){el.classList.add('empty');el.textContent='×';note+=' 분실'}
 if(covered(n,lines))el.classList.add('guard')
 if(report&&n===h.dest)el.classList.add('hit')
 el.setAttribute('role','img');el.setAttribute('aria-label',note)
 $('board').append(el)
 }
 $('tools').hidden=report;$('tools').style.display=report?'none':'flex'
 $('peek').disabled=!g.peek;$('peek').textContent=g.peek?'돋보기 · 1회':'돋보기 사용함'
 $('double').disabled=!g.boost;$('double').className=both?'on':''
 $('double').textContent=both?'두 줄 취소':g.boost?'두 줄 경비 · 1회':'두 줄 사용함'
 $('go').disabled=!report&&(lines.length!==(both?2:1)||!legal(g,lines))
 $('badges').textContent='✦ 우표첩 '+prizes.length+'/5'+(persistent?'  ·  게임 방법에서 확인':'  ·  기기 저장 불가')
 if(report){
 let story=['','봉투에 배표가 붙어 있어. 행선지는 배가 끊긴 달섬이야.','봉투 뒷면에는 잉크 묻은 발자국. 루루가 지워진 주소를 덧그리고 있었어.','배표와 발자국을 따라가니 달섬에서 온 편지가 있었어. 루루가 말해. “섬에 남은 친구들도 축제에 오고 싶대.”']
 $('headline').textContent=address(h.dest)+(h.win?' 방어 성공! 단서 +1':g.end?' 편지 분실 · 사건 종료':' 편지 분실 · 패배까지 '+(4-g.lost.length)+'번')
 $('story').textContent=h.win?story[g.hits]:g.end?'네 번째 편지까지 사라지고 축제의 아침이 왔어. 루루의 행선지는 여전히 수수께끼야.':'빈 우편함 옆에 고양이 발자국이 남았어. 다음 밤에는 루루의 예상을 뒤집어 봐.'
 $('mind').textContent='루루의 선택  “'+h.reason+'”'
 $('caption').textContent='★ 루루가 간 곳  '+address(h.dest)+'  ·  경비한 길  '+lines.map(k=>streets[k]).join(' + ')
 $('go').textContent=g.end==='win'?'루루의 부탁 듣기 ▶':g.end?'다시 도전 ▶':'다음 밤 ▶'
 }else{
 $('headline').textContent=round===1?'편지 도둑을 세 번 막아라!':'오늘 밤, 어느 길을 지킬까?'
 $('story').textContent=round===1?'축제 초대장이 매일 한 통씩 사라져. 우체국장인 네가 루루를 세 번 막고 이유를 밝혀 줘. 네 통을 잃으면 실패야.':'루루가 네 경비 기록을 보고 오늘의 목적지를 정했어. 금색을 좋아하지만 들킬 것 같으면 다른 편지를 노려.'
 $('mind').textContent=h.excluded!==undefined?'돋보기 단서 · '+address(h.excluded)+'에는 발자국이 없어.':round===1?'첫날은 금색! 금색 편지가 있는 줄을 골라.':'루루의 기억 · '+h.trend+' / '+h.memory
 $('caption').textContent=lines.length?lines.map(i=>streets[i]).join(' + ')+' 경비 · '+h.set.filter(n=>covered(n,lines)&&n!==h.excluded).map(address).join(' / ')+(both&&lines.length===1?' · 한 줄 더 선택':''):'위쪽 알파벳은 세로, 왼쪽 숫자는 가로야.'
 if(lines.length===2&&!legal(g,lines))$('caption').textContent='같은 편지만 겹쳐. 다른 편지를 지키는 길을 골라 줘.'
 $('go').textContent=!lines.length?'지킬 길을 골라 줘':both&&lines.length===1?'두 번째 길 선택':!legal(g,lines)?'길을 다시 선택해 줘':'이대로 경비하기 ▶'
 }
}
function modal(title,content,label='닫기',fn){
 $('read').innerHTML='<h2 id="ruleTitle">'+title+'</h2>'+content
 $('close').textContent=label;$('close').onclick=()=>{$('close').closest('dialog').close();if(fn)fn()}
 document.querySelector('dialog').showModal();document.querySelector('dialog').scrollTop=0
}
const music=$('track'),dialog=document.querySelector('dialog')
let begun=false,sound=true
try{sound=localStorage.getItem('moonpost-music')!=='off'}catch{}
music.volume=.36
function musicLabel(){
 $('music').textContent=sound?'♫ 켜짐':'♪ 꺼짐'
 $('music').setAttribute('aria-label',sound?'배경음악 끄기':'배경음악 켜기')
 $('music').setAttribute('aria-pressed',String(sound))
}
async function syncMusic(){
 musicLabel()
 if(!sound||!begun||document.hidden){music.pause();return}
 try{await music.play()}catch(e){if(e.name!=='AbortError'){sound=false;musicLabel();$('music').textContent='♪ 재시도'}}
}
function setSound(v){
 sound=v
 try{localStorage.setItem('moonpost-music',v?'on':'off')}catch{}
 syncMusic()
}
$('music').onclick=()=>setSound(!sound)
document.addEventListener('visibilitychange',syncMusic)
dialog.oncancel=e=>{if(!begun||$('island')||$('close').textContent==='새 사건에 도전')e.preventDefault()}
function guide(intro){
 const info='<p class="victory">루루를 <b>3번 막으면 승리</b> · 편지 <b>4통을 잃으면 패배</b></p>'+
 '<p>축제 초대장이 매일 밤 사라져. 우체국장이 되어 도둑 루루가 노리는 편지를 지켜 줘.</p>'+
 '<p><b>① 편지 세 통을 살펴봐.</b><br>루루는 네가 고르기 전에 한 통을 정해. 첫날은 금색을 노려. 다음부터는 네가 자주 지킨 길과 색을 피하기도 해.</p>'+
 '<p><b>② 한 줄을 골라 경비해.</b><br>위쪽 A~D는 세로, 왼쪽 1~4는 가로야. 예를 들어 B2는 B나 2를 누르면 지킬 수 있어. 경비를 확정해. 그 줄에 루루가 오면 단서 1개를 얻고, 빗나가면 편지 1통을 잃어.</p>'+
 '<p><b>③ 도구는 한 판에 한 번씩!</b><br>돋보기는 목적지가 아닌 한 곳을 바로 지워. 두 줄 경비는 각 줄이 서로 다른 편지를 적어도 한 통씩 지켜야 해. 확정 전에는 취소할 수 있어.</p>'
 modal(intro?'달밤 우체국에 온 걸 환영해!':'게임 방법',info+(intro?'<label class="sound"><input type="checkbox" id="allow"> 배경음악과 함께 시작</label>':'<h2>기념 우표 '+prizes.length+'/5</h2>'+badges.map(b=>(prizes.includes(b)?'◆ ':'◇ ')+b).join('<br>')),intro?'게임 시작 ▶':'돌아가기',intro?()=>{begun=true;newCase();setSound($('allow').checked)}:null)
 if(intro)$('allow').checked=sound
}
$('help').onclick=()=>guide(false)
$('peek').onclick=()=>{
 if(report||!inspect(g))return
 lines=lines.filter(k=>possible(g.turn,k));render()
}
$('double').onclick=()=>{if(g.boost&&!report){both=!both;lines=lines.slice(0,1);render()}}
function ending(choice){
 collect(badges[choice])
 modal(badges[choice],choice===3?'<p>루루와 함께 낡은 우편선을 고쳐 달섬으로 갔어. 부두에서 아이들이 편지를 꼭 쥐고 웃었지. 그날부터 매주 금요일엔 달섬으로 편지를 보내.</p>':'<p>달섬 쪽으로 등불을 줄지어 켰어. 축제의 첫 배가 섬 친구들을 데려왔지. 이제 루루는 우체국에서 빠진 주소가 없는지 살피는 검은 고양이 집배원이야.</p>','새 사건에 도전',newCase)
}
$('go').onclick=()=>{
 if(report){
 if(g.end==='win'){
 modal('배달되지 못한 초대장','<p>“달섬이 지도에서 빠진 뒤로 초대장이 한 장도 안 왔어. 주소를 바꿔서라도 섬 친구들에게 보내고 싶었어. 미안해.”</p><p>루루와 함께 달섬 앞으로 새 초대장을 썼어. 어떻게 전할까?</p><button id="island">우편선을 고쳐 섬에 직접 배달하기</button>','축제 배로 섬 친구들 초대하기',()=>ending(4))
 $('island').onclick=()=>{document.querySelector('dialog').close();ending(3)};return
 }
 if(g.end)newCase();else advance();return
 }
 if((both&&lines.length!==2)||!resolve(g,lines))return
 if(g.end==='win'){collect(badges[0]);if(!g.lost.length)collect(badges[1]);if(g.peek&&g.boost)collect(badges[2])}
 report=true;render()
}
musicLabel();guide(true)
