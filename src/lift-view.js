// Lift review shared controls. Local coordinates in m, Y is vertical in the mesh.
let wheel=false,variant=false,finish=0,lastFinish=0
const phases=wheelPress.stages
const ix=()=>Math.min(phases.length-1,Math.floor(t*phases.length))
const saved=[0,1.32/phases.length],plans=[false,false]
const wNeighbors=yard.all.filter(o=>o.b===0&&o.i!==5).map(o=>({...o,x:-74.5,y:-17.21}))
const wPads=foundationData.filter(r=>!r.b&&r.i!==5).map(r=>({i:r.i,x:r.x/1000-74.5,y:r.y/1000-17.21,geo:transform(make(()=>box(0,-.21,0,r.w,.22,r.h,0xa6bcb9)),rotated(0,0,r.angle*PI/180))}))
const axEnd=[
 ()=>{for(const s of [-1,1])box(s*2.25,-1.75,0,.86,.28,2.7,0xb8ad99)},
 ()=>{box(0,.08,0,2.56,.43,4.9,0x495775);for(let d of [-1,1])box(d*.94,.51,0,.32,.1,4.88,0xb3c1c8)},
 ()=>{for(const d of [-1,1]){box(0,-.18,d*3.3,2.6,.48,1.65,0x596f8a);box(0,.3,d*3.3,2.6,.1,1.65,0x9aabb2)}},
 ()=>{box(0,8.76,0,1.52,1.71,1.5,0x465d7c);for(let d of [-1,1])box(d*.63,8.79,.75,.09,1.6,.09,0xb8cacc);box(0,10.47,0,1.59,.1,1.6,0x294154)},
 ()=>{box(0,7.19,0,4.71,1.55,2.64,0x485779);box(0,8.74,0,5.76,.11,3.65,0x34455a)
 for(let d of [-1,1]){
 for(let k=-2.8;k<=2.81;k+=.7)cyl(k,8.85,d*1.79,.036,.98,0x233742)
 for(let y of [9.31,9.82]){box(0,y,d*1.79,5.69,.055,.055,0x233742);box(d*2.8,y,0,.05,.05,3.6,0x233742)}
 box(-2.57,0,d*.33,.054,8.88,.055,0x233742)}
 for(let i=0;i<28;i++)box(-2.57,.25+i*.31,0,.06,.05,.7,0xaac1c2)}
].map(f=>transform(make(f),rotated(0,0,pitRot)))
const after=['Seated','Undercast','Press table','Table plate','Elevated tank','Crown & access']
const axleModes=$('measureMode').innerHTML
function syncPress(){
 $('scrub').max=wheel?26000:1000
 $('identity').textContent=wheel?'WHEEL 05   /   WL03 · 80/20':'AXLE 15   /   MONOBLOCK'
 $('pair').textContent=wheel?'80 t EOT + 100 t mobile':'350 t + 200 t mobile'
 $('source').href=wheel?'wheel.html':'press.html'
 $('full').href='index.html#'+(wheel?'wl':'al')+(variant?'B':'A')
 $('form').textContent=wheel?(variant?'−X mobile':'+X mobile'):(variant?'Wider spacing':'Base spacing')
 for(const [key,on] of Object.entries({wheel,axle:!wheel,first:!variant,second:variant}))$(key).setAttribute('aria-pressed',on)
 $('part').hidden=!wheel;$('after').hidden=wheel
 const cams=$('views').children
 cams[3].textContent=wheel?'Frame':'Well';cams[4].textContent=wheel?'Wheel line':'Axle line';cams[8].textContent=wheel?'Mobile':'Plates'
 const group=wheel?['Feet','Pack I','Pack II','Table','Cylinder','Slide','Finish']:['Horizontal','Rotate','Upright','Over well','Seated']
 $('steps').style.gridTemplateColumns='repeat('+group.length+',1fr)'
 Array.from($('steps').children).forEach((b,i)=>{b.hidden=i>=group.length;b.textContent=group[i]||''})
 $('basis').textContent=wheel?'Model only · WL03 travel, height and hook limits assumed. The two-mobile example on slide 4 differs from this requested pairing.':'AL01 / AL02 · 30/10 per V00. Mobile cranes proposed. 110 t as reported. Confirm mass with slide fitted. Fill, 50 mm plates and well geometry unverified.'
}
function changeLine(w,b=plans[+w],jump=false){
 stop();saved[+wheel]=t;if(!wheel)lastFinish=finish
 if(w!==wheel||jump){
 wheel=w;finish=w||jump?0:lastFinish;t=jump?(wheel?1.32/phases.length:.36):saved[+w]
 $('measureMode').innerHTML=wheel?'<option value="radius">Travel & radius</option><option value="grid">Grid offsets</option><option value="spread">Outriggers</option><option value="ties">Plate outline</option>':axleModes
 view=0;yaw=wheel?.58:.22;pitch=.48;zoom=1
 }
 variant=b;plans[+wheel]=b
 if(wheel)wheelPress.setup(b);else mhftLift.setup(b)
 syncPress();draw()
}
function setNote(s){if($('context').textContent!==s)$('context').textContent=s}
function showWheel(){
 const f=wheelPress.frame(t*phases.length),[e,a]=wheelPress.rigs,active=f.picks.length>0,hold=active&&e.limit
 const c=cos(yaw),s=sin(yaw),m=sin(pitch),v=cos(pitch),wide=view===4,detail=view===8,focus=view===3
 const cx=detail&&active?a.x:wide?-14:0,cz=detail&&active?a.z:focus||detail?0:5.29,cy=detail?2:focus?7:10
 const top=document.querySelector('.legend').offsetHeight+35,bot=$('views').offsetHeight+18
 const bw=detail?14:focus?18:wide?124:41,bh=detail?14:focus?19:46
 S=zoom*Math.max(.8,Math.min((W-16)/(bw*Math.abs(c)+bh*Math.abs(s)),(H-top-bot)/(m*(bw*Math.abs(s)+bh*Math.abs(c))+v*(detail?8:focus?20:23))))
 project=(x,z,y=0)=>[W/2+S*((x-cx)*c-(z-cz)*s),(H+top-bot)/2+S*(((x-cx)*s+(z-cz)*c)*m-(y-cy)*v)]
 const floor=(x,z,w,h)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*w/2,0,z+j*h/2])
 shape(floor(-14,5.29,121,45),'#b1c8c5','#e0eae7')
 if($('grid').checked){
 for(let i=8;i<=21;i++){
 const x=8*(i-8)+4*Math.max(0,Math.min(i-16,4))-74.5
 shape([[x,0,-17.21],[x,0,27.79]],'#86a29e',null,1,[6,4])
 tag(x,0,17,String(i),ink)}
 for(const [i,k] of [...'MLKJHG'].entries()){
 const z=i*9-17.21;shape([[-74.5,0,z],[45.5,0,z]],'#86a29e',null,1,[6,4]);tag(wide?-59:-16,0,z,k,ink)}
 for(const pair of [[[-74,0,0],[45,0,0]],[[0,0,-17.21],[0,0,27.79]]])shape(pair,rust,null,1.65,[14,4,2,4])
 }
 const dims=dimensions(),mode=$('measureMode').value
 if(active&&$('areas').checked)shape(floor(a.x,a.z,8.8,10.4),sea,'#128d8625',1.6,[6,3])
 const data=[...wPads,...f.items.concat(f.equipment).map(geo=>({geo,x:0,y:0}))]
 if($('machines').checked)data.push(...wNeighbors)
 paintStations(data,c,s,m,v)
 let info='17/M · X −1,500   Y +17,210 mm'
 if(active&&dims&&mode==='radius'&&$('arcs').checked){
 const p=f.picks[1],q=[p[0],0,p[2]]
 shape([[a.x,0,a.z],q,p],sea,null,1.8,[5,3])
 shape(Array.from({length:47},(_,i)=>[a.x+a.r*cos(a.angle+(i-23)*.03),0,a.z+a.r*sin(a.angle+(i-23)*.03)]),sea,null,1,[5,3])
 shape([[e.x,0,-17.21],[e.x,0,e.z],[e.x,18,e.z]],rust,null,1.6,[4,3])
 info=(hold?'WL03 · TRAVEL HOLD':'WL03 Y '+(e.z+17.21).toFixed(2)+' m')+'   /   Mobile R '+a.r.toFixed(2)+' m'
 }else if(active&&dims&&mode==='grid'){
 shape([[1.5,0,-17.21],[a.x,0,-17.21],[a.x,0,a.z]],sea,null,2,[5,3])
 info='Mobile 17/M · X '+(variant?'−12,500':'+9,500')+'   Y +26,210 mm'
 }else if(active&&dims&&mode==='spread'){
 shape([0,1,3,2,0].map(i=>a.plates[i]),sea,null,2,[5,2]);info='Jacks · 6,760 × 6,740 mm assumed'
 }else if(dims&&mode==='ties')info='Frame plate · 14,050 × 4,780 mm'
 if(!active&&detail)info='No mobile pick shown for this step'
 $('arcs').disabled=!dims||!active
 $('measureText').textContent=dims?info:''
 if(dims){
 ctx.font='600 '+(W<540?11:13)+'px Segoe UI,Arial';ctx.textAlign='center';ctx.textBaseline='middle'
 const len=ctx.measureText(info).width+20
 ctx.fillStyle=hold?'#973807':ink;ctx.fillRect((W-len)/2,top-25,len,23);ctx.fillStyle='white';ctx.fillText(info,W/2,top-14)
 }
 $('context').dataset.hold=String(hold)
 $('part').value=f.j
 $('angle').textContent=f.angle==null?(f.j+1)+'/26':f.angle+'°'
 if($('caption').textContent!==f.s.label)$('caption').textContent=f.s.label
 $('scrub').value=Math.round(t*26000)
 $('scrub').setAttribute('aria-valuetext',f.s.label+' · slides '+f.s.slides)
 setNote('Slides '+f.s.slides+' · '+(hold?'HOLD — target outside assumed trolley travel. Both hooks disconnected.':f.s.kind==='plate'?'Inside out · 5 → 8 then 4 → 1. Preliminary plate mass 47 t.':f.j>=16&&f.j<=19?'Cylinder delivery split unresolved. Assembled mass unknown.':f.j>=22?'Slide guides and supports precede services and elevated tank.':'Illustrative sequence. No hook load verified.'))
 Array.from($('steps').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===groups.findLastIndex(k=>k<=f.j)))
 Array.from($('views').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===view))
}
const groups=[0,1,6,11,16,22,24]
