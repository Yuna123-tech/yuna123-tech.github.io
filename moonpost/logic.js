'use strict'
const streets=['A','B','C','D','1','2','3','4']
const lanes=n=>[n%4,4+Math.floor(n/4)]
const address=n=>lanes(n).map(i=>streets[i]).join('')
const covered=(n,plan)=>lanes(n).some(i=>plan.includes(i))
const loadFor=(n,set)=>Math.max(...lanes(n).map(k=>set.filter(i=>lanes(i).includes(k)).length))
const cache=new Map()
function deal(game,rnd=Math.random){
 // Sample a board with one paired line. Commit before any player input.
 const open=Array.from({length:16},(_,i)=>i).filter(i=>!game.lost.includes(i))
 const id=open.join(",")
 const boards=cache.get(id)||[]
 if(!boards.length)
 for(let a of open)for(let b of open)if(a<b)for(let d of open)if(b<d){
 const set=[a,b,d]
 if(set.filter(i=>loadFor(i,set)===2).length===2&&set.filter(i=>loadFor(i,set)===1).length===1)boards.push(set)
 }
 cache.set(id,boards)
 let set=boards[Math.floor(rnd()*boards.length)]
 const values=[1,2,3]
 for(let i=2;i>0;i--){
 const j=Math.floor(rnd()*(i+1))
 ;[values[i],values[j]]=[values[j],values[i]]
 }
 const stats=game.history.reduce((s,h)=>{
 for(let k=0;k<8;k++)s.lines[k]*=.78
 for(let i=1;i<=3;i++)s.color[i]*=.7
 for(let n of h.set)if(covered(n,h.plan))s.color[h.letters[n]]+=1
 s.pair*=.78;s.solo*=.78
 for(let k of h.plan){s.lines[k]++;if(h.set.filter(i=>lanes(i).includes(k)).length===2)s.pair++;else s.solo++}
 return s
 },{color:[0,0,0,0],lines:Array(8).fill(0),pair:0,solo:0})
 const scored=set.map((n,i)=>{
 const v=values[i]
 const pair=loadFor(n,set)===2
 const habit=(pair?stats.pair:stats.solo)*.55
 const laneRisk=lanes(n).reduce((s,l)=>s+stats.lines[l],0)
 return {n,v,pair,risk:habit+laneRisk,score:v-habit-laneRisk*1.2-1.65*stats.color[v]}
 }).sort((a,b)=>b.score-a.score||b.v-a.v)
 const pick=scored[0],highest=scored.find(i=>i.v===3)
 const avoid=[1,2,3].sort((a,b)=>stats.color[b]-stats.color[a])[0]
 const memory=game.history.length?'자주 지킨 색 '+['','하늘','분홍','금색'][avoid]:''
 const reason=pick.v===3?'들킬 위험을 감수해도 금색이 더 탐났어.':'네가 지킬 것 같던 '+address(highest.n)+' 금색 봉투를 피했어.'
 return {set,letters:Object.fromEntries(scored.map(i=>[i.n,i.v])),dest:pick.n,reason,memory,trend:stats.pair>stats.solo+.35?'두 통을 지키는 길':stats.solo>stats.pair+.35?'한 통을 지키는 길':'뚜렷한 습관 없음'}
}
function freshGame(rnd=Math.random){let g={history:[],lost:[],hits:0,boost:true,peek:true};g.turn=deal(g,rnd);return g}
function inspect(g,rnd=Math.random){
 if(!g.peek||g.end||g.turn.plan||g.turn.excluded!==undefined)return false
 const others=g.turn.set.filter(n=>n!==g.turn.dest)
 g.turn.excluded=others[Math.floor(rnd()*2)]
 g.peek=false
 return true
}
function possible(h,k){
 return h.set.some(n=>n!==h.excluded&&lanes(n).includes(k))
}
function legal(g,plan){
 const h=g.turn
 if(!h||g.end||h.plan||!Array.isArray(plan)||plan.length<1||plan.length>(g.boost?2:1))return false
 const live=h.set.filter(n=>n!==h.excluded)
 // Each selected street must add at least one distinct candidate.
 for(const k of plan)if(!live.some(n=>lanes(n).includes(k)&&!plan.some(j=>j!==k&&lanes(n).includes(j))))return false
 return plan.length===1||plan[0]!==plan[1]
}
function resolve(g,plan){
 const h=g.turn
 if(!legal(g,plan))return false
 h.plan=[...plan];h.win=covered(h.dest,plan)
 if(plan.length===2)g.boost=false
 if(h.win)g.hits++;else g.lost.push(h.dest)
 g.history.push(h)
 if(g.hits===3)g.end='win'
 if(g.lost.length===4)g.end='lose'
 return true
}
