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
 el.disabled=report||!g.turn.set.some(n=>lanes(n).includes(k))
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
 if(h.excluded===n){el.textContent='×';note+=' 제외'}else el.append(envelope(v))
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
 $('go').disabled=!report&&lines.length!==(both?2:1)
 $('badges').textContent='✦ 우표첩 '+prizes.length+'/5'+(persistent?'  ·  게임 방법에서 확인':'  ·  기기 저장 불가')
 if(report){
 let story=['','봉투에 배표가 붙어 있어. 행선지는 배가 끊긴 달섬이야.','봉투 뒷면에는 잉크 묻은 발자국. 루루가 지워진 주소를 덧그리고 있었어.','배표와 발자국을 따라가니 달섬에서 온 편지가 있었어. 루루가 말해. “섬에 남은 친구들도 축제에 오고 싶대.”']
 $('headline').textContent=address(h.dest)+(h.win?' 방어 성공! 단서 +1':' 편지 분실 · 패배까지 '+(4-g.lost.length)+'번')
 $('story').textContent=h.win?story[g.hits]:g.end?'네 번째 편지까지 사라지고 축제의 아침이 왔어. 루루의 행선지는 여전히 수수께끼야.':'빈 우편함 옆에 고양이 발자국이 남았어. 다음 밤에는 루루의 예상을 뒤집어 봐.'
 $('mind').textContent='루루의 선택  “'+h.reason+'”'
 $('caption').textContent='★ 루루가 간 곳  '+address(h.dest)+'  ·  경비한 길  '+lines.map(k=>streets[k]).join(' + ')
 $('go').textContent=g.end==='win'?'루루의 부탁 듣기 ▶':g.end?'다시 도전 ▶':'다음 밤 ▶'
 }else{
 $('headline').textContent=round===1?'편지 도둑을 세 번 막아라!':'오늘 밤, 어느 길을 지킬까?'
 $('story').textContent=round===1?'축제 초대장이 매일 한 통씩 사라져. 우체국장인 네가 루루를 세 번 막고 이유를 밝혀 줘. 네 통을 잃으면 실패야.':'루루가 네 경비 기록을 보고 오늘의 목적지를 정했어. 금색을 좋아하지만 들킬 것 같으면 다른 편지를 노려.'
 $('mind').textContent=h.excluded!==undefined?'돋보기 단서 · '+address(h.excluded)+'에는 발자국이 없어.':round===1?'첫날은 금색! 금색 편지가 있는 줄을 골라.':'루루의 기억 · '+h.trend+' / '+h.memory
 $('caption').textContent=lines.length?lines.map(i=>streets[i]).join(' + ')+' 경비 · '+h.set.filter(n=>covered(n,lines)&&n!==h.excluded).map(address).join(' / ')+(both&&lines.length===1?' · 한 줄 더 선택':''):'위쪽 알파벳은 세로, 왼쪽 숫자는 가로야.'
 $('go').textContent=!lines.length?'지킬 길을 골라 줘':both&&lines.length===1?'두 번째 길 선택':'이대로 경비하기 ▶'
 }
}
function modal(title,content,label='닫기',fn){
 $('read').innerHTML='<h2>'+title+'</h2>'+content
 $('close').textContent=label;$('close').onclick=()=>{$('close').closest('dialog').close();if(fn)fn()}
 document.querySelector('dialog').showModal()
}
$('help').onclick=()=>modal('루루와의 심리전','<p>축제 전까지 편지 도둑을 3번 막으면 승리해. 초대장 4통을 잃으면 실패야.</p><p>① 세 편지 중 루루의 목적지는 이미 정해져 있어. 첫날은 금색이야. 그다음부터는 네가 자주 지킨 길과 봉투 색, 한 번에 몇 통을 지켰는지 기억해.</p><p>② 지도 위 A~D 또는 왼쪽 1~4 중 하나를 골라. 밝아진 한 줄에 루루가 오면 단서를 얻어. 두 통을 지키는 길이 항상 정답은 아니야.</p><p>③ 한 판에 한 번씩 돋보기로 빈 후보 한 곳을 지우거나, 두 줄 경비로 두 길을 동시에 지킬 수 있어. 돋보기는 즉시 소모돼.</p><h2>기념 우표 '+prizes.length+'/5</h2>'+badges.map(b=>(prizes.includes(b)?'◆ ':'◇ ')+b).join('<br>'))
$('peek').onclick=()=>{
 if(!g.peek||report)return
 let options=g.turn.set.filter(n=>n!==g.turn.dest)
 g.turn.excluded=options[Math.floor(Math.random()*options.length)];g.peek=false;render()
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
 if(!resolve(g,lines))return
 if(g.end==='win'){collect(badges[0]);if(!g.lost.length)collect(badges[1]);if(g.peek&&g.boost)collect(badges[2])}
 report=true;render()
}
newCase()
