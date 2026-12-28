(function(){
'use strict'
// Metres in a drawing-local frame. Grid 8/M is the mathematical origin only.
const $=id=>document.getElementById(id), cv=document.querySelector('canvas'),ctx=cv.getContext('2d')
const X=n=>8*(n-8)+4*Math.max(0,Math.min(n-16,4))
const bays=[{name:'Wheel',id:'WL',n:18,start:0,end:45,ref:'18/M',step:9},{name:'Axle',id:'AL',n:15,start:45,end:85,ref:'15/G',step:8}]
const civil=!!document.querySelector('a[href="Machine-survey.pdf"]')
const signed=n=>(n>0?'+':n<0?'−':'')+Math.abs(n).toLocaleString('en-US')
const rows=foundationData.map((entry,i)=>{
 const {x,y,b,name}=entry
 const station=civil?{no:entry.no,name,oem:'',h:0}:machines[i]
 let geo
 if(!civil&&!$('erect')){
 mesh=[];build({...station,x:0,z:0},false)
 geo=new Float32Array(mesh);mesh=[]
 }
 return {i:i+1,x:x/1000,y:y/1000,b,name,entry,station,geo}
})
const num=v=>v.toLocaleString('en-US'), teal='#006b65',amber='#945109',ink='#233f4b',light='#f8faf8'
let pivot=null,mode=0,selected=null,az=.22,el=.94,zoom=1,dx=0,dy=0,plan=false,hits=[],W,H,S,project,thin
const shown=b=>!mode||b===mode-1
const press=(e,on)=>e.setAttribute('aria-pressed',on)
const robotI=rows[12]
const robotII={...robotI,x:62,entry:{...robotI.entry,n:16,gx:64000,x:62000,dx:-2000,rx:6000}}
const moving=!!$('erect'),reduced=matchMedia('(prefers-reduced-motion: reduce)')
let jobs=[],beat=0,playing=false,follow=false,rate=1,frame=0,last=0,live=null,poseNow=null,sceneParts=[],stopAt=Infinity
// Keep the detailed mechanism meshes for forging. Erection uses one rigid assembly.
const pressJob={i:15,b:1,g:0,stage:2,title:'MHFT-10 monoblock',hydraulic:true}
const wheelJobs=moving?wheelPress.stages.map((s,g)=>({i:5,g,b:0,stage:2,wheel:true,title:s.label})):[]
let wheelB=false,axleB=false
let wheelPose=null,wheelClose=false
const sequence=moving?yard.all.flatMap(o=>o.i===5?(o.g===0?wheelJobs:[]):o.i!==15?[o]:o.g===0?[pressJob]:[]):[]
const context=moving?yard.all.filter(o=>o.b===1&&o.i!==15&&o.i!==13).map(o=>{
 const geo=o.geo.slice()
 for(let k=0;k<geo.length;k+=stride)for(let j=3;j<=5;j++)geo[k+j]=geo[k+j]*.64+.24
 return {...o,geo}
}):[]
let erection=null,opening=null
const poses=[0,.34,.56,.75,.999]
let cells=false,continuous=true,forging=false,process=null,watch=0,stored=[null,0]
const endTime=()=>forging?20:jobs.length+1
function changeSequence(next){
 if(next===forging)return
 pause();stored[+forging]=beat;forging=next;stopAt=Infinity;live=poseNow=process=null
 selected=null;rows[12]=robotI;watch=mode===2?1:0
 $('filter').value=''
 if(forging)beat=stored[1]
 else{loadSequence();beat=Math.min(endTime(),stored[0]??endTime())}
 $('beat').max=endTime()
 $('beat').setAttribute('aria-label',forging?'Forging position':'Erection position')
 $('continuous').hidden=!forging
 $('trackLift').textContent=forging?'Follow stock':'Follow lift'
 document.querySelector('h1').textContent=forging?'Forging cycle':'Machine erection'
 document.querySelector('footer strong').textContent=forging?'Illustrative process':'Illustrative · No lift approval'
 document.querySelector('footer span').textContent=forging?'Schematic routes and timings · No telemetry':'Schematic foundations, lifts and rigging · No field verification'
 const titles=forging?['Cutting','Prepare','Form','Shape','Finish']:['Civil','Heavy','Transfer','Handling','Finishing']
 Array.from($('chapters').children).forEach((e,i)=>e.textContent=titles[i])
 Array.from($('sequence').children).forEach((e,i)=>press(e,+forging===i))
 register();fit()
}
function processState(){
 const t=beat===20&&continuous?19.999:reduced.matches?Math.min(20,Math.floor(beat)+.49):beat
 process=forge.frame(t,mode,continuous);sceneParts=process.parts
 const stock=process.points.find(p=>p.b===watch)||process.points[0]
 poseNow={px:stock.x,pz:stock.z}
 if(selected==='6'||selected==='9'){const r=rows[+selected-1];poseNow={px:r.x,pz:r.y}}
 live={i:forge.cues[stock.b][Math.min(19,Math.floor(t))][0]}
 const desc=process.cues.filter((_,j)=>!process.points[j].slot).map(([i,name])=>'<span class="'+(i>11?'axle':'wheel')+'">'+(continuous?(i>11?'A1':'W1'):(i>11?'AL':'WL'))+' #'+String(i).padStart(2,'0')+' · '+name+'</span>').join('')
 const value=beat>=20&&!continuous?'Cycle complete · '+desc:desc
 if($('liftCaption').innerHTML!==value)$('liftCaption').innerHTML=value
 for(const el of $('list').children){
 const idx=process.cues.findIndex(([i])=>i===+el.dataset.id)
 el.classList.toggle('live',idx>=0)
 const code=idx>=0&&continuous?process.points[idx].code:''
 if(code){if(el.dataset.batch!==code)el.dataset.batch=code}
 else if(el.dataset.batch)delete el.dataset.batch
 }
 Array.from($('chapters').children).forEach((el,i)=>press(el,i===Math.min(4,Math.floor(beat/4))))
 $('beat').value=beat;$('beat').setAttribute('aria-valuetext',$('liftCaption').innerText)
}
function loadSequence(){
 if(forging){watch=+(mode===2);stopAt=Infinity;return}
 const prev=live,done=beat===jobs.length+1
 jobs=sequence.filter(j=>shown(j.b))
 $('beat').max=jobs.length+1
 let n=jobs.indexOf(prev)
 if(prev&&n<0)n=jobs.findIndex(j=>j.stage>=prev.stage)
 beat=done?jobs.length+1:n>=0?1+n+beat%1:Math.min(.999,beat)
 stopAt=Infinity
}
function frameState(){
 if(!moving)return
 erection=null;wheelPose=null;opening=null
 $('alternates').hidden=true
 if(forging){$('wheelSteps').hidden=true;$('measureText').textContent='';$('liftTools').hidden=true;$('pressSteps').hidden=true;return processState()}
 const count=Math.floor(beat)-1,full=beat>=jobs.length+1
 live=jobs[count]??null
 let u=reduced.matches?1:beat%1
 const prev=b=>jobs.slice(0,Math.max(count,0)).findLast(j=>j.crane===b)
 const later=b=>jobs.slice(count+1).some(j=>j.crane===b)
 sceneParts=jobs.slice(0,Math.max(0,count)).filter(o=>!o.hydraulic&&!o.wheel)
 const installed=jobs.indexOf(pressJob)
 const station=rows[14]
 const addPress=geo=>sceneParts.push({x:station.x,y:station.y,i:15,geo})
 $('liftTools').hidden=$('pressSteps').hidden=!live?.hydraulic;if(!live?.hydraulic)$('measureText').textContent=''
 const firstW=jobs.indexOf(wheelJobs[0]),wp=rows[4]
 $('wheelSteps').hidden=!live?.wheel
 if(!live?.wheel)wheelClose=false
 if(live?.wheel){
 wheelPose=wheelPress.frame(live.g+(reduced.matches?.98:u))
 poseNow={px:wp.x,pz:wp.y+(wheelClose?0:plan?5.29:2)}
 $('wheelPhase').value=live.g
 press($('wheelDims'),$('dims').checked);press($('wheelClose'),wheelClose)
 for(const geo of wheelPose.equipment)sceneParts.push({x:wp.x,y:wp.y,geo})
 }
 if(wheelPose||firstW>=0&&count>=firstW+wheelJobs.length)
 for(const geo of wheelPose?.items||wheelPress.assembled)sceneParts.push({x:wp.x,y:wp.y,i:5,geo})
 if(live?.hydraulic){
 const progress=reduced.matches?poses.reduce((a,b)=>Math.abs(b-beat%1)<Math.abs(a-beat%1)?b:a):u
 erection=mhftLift.sample(progress)
 poseNow={px:station.x-2,pz:station.y-2}
 sceneParts.push(...context,{x:station.x,y:station.y,geo:mhftLift.fill})
 addPress(mhftLift.well);addPress(erection.frame)
 for(const geo of erection.equipment)sceneParts.push({x:station.x,y:station.y,geo})
 Array.from($('pressSteps').children).forEach((e,i)=>press(e,i===erection.stage))
 }else if(!wheelPose){
 if(installed>=0&&count>installed){addPress(mhftLift.well);addPress(mhftLift.seat)}
 poseNow=live?yard.pose(live,u,prev(live.crane),later(live.crane)):null
 if(live)sceneParts.push({...live,x:poseNow.dx,y:poseNow.dz,alt:poseNow.dy})
 }
 if(wheelPose||erection){
 $('alternates').hidden=false
 const b=wheelPose?wheelB:axleB
 press($('planA'),!b);press($('planB'),b)
 $('setting').textContent=wheelPose?'80 t EOT + 100 t mobile · '+(b?'−X':'+X'):'350 t + 200 t · '+(b?'Wider':'Base')
 }
 const desc=wheelPose?'#05 · '+wheelPose.s.label+(wheelPose.picks.length&&wheelPress.rigs[0].limit?' · HOLD':'')+(wheelPose.angle==null?'':' · '+wheelPose.angle+'°')+' · p. '+wheelPose.s.slides:erection?'#15 · MHFT-10 · A + B · '+['Horizontal','Rotating','Upright','Lowering','Seated'][erection.stage]+' · '+erection.deg+'°':live?[(count+1)+'/'+jobs.length,live.crane.code,'#'+String(live.i).padStart(2,'0')+(cv.clientWidth>830?' '+foundationData[live.i-1].name:''),live.title,reduced.matches?'Seated':poseNow.phase].join(' · '):full?'Assembled view · '+rows.filter(r=>shown(r.b)).length+' groups':'Civil · Foundation grid'
 if($('liftCaption').textContent!==desc){
 $('liftCaption').textContent=desc
 for(let el of $('list').children)el.classList.toggle('live',+el.dataset.id===live?.i)
 Array.from($('chapters').children).forEach((el,i)=>press(el,i+1===(live?.stage??(full?5:1))))
 }
 $('beat').value=beat
 $('beat').setAttribute('aria-valuetext',desc)
 const warning=wheelPose?(wheelPose.picks.length&&wheelPress.rigs[0].limit?'HOLD · EOT travel exceeded · Both hooks disconnected':'Model only · Load share, clearance and capacity unverified'):erection?'Proposed fill · 8 × 50 mm plates · Support and capacity unverified':'Schematic foundations, lifts and rigging · No field verification'
 const footer=document.querySelector('footer span')
 if(footer.textContent!==warning)footer.textContent=warning
 if(full&&follow)followOff()
 if(!full)for(const b of yard.cranes.filter(b=>shown(b.b)&&!(wheelPose&&b.b===0)&&!(erection&&b.b===1)))sceneParts.push(yard.rig(b,b===live?.crane?live:null,b===live?.crane?poseNow:null,u,later(b)?prev(b):null))
}
function followOff(){follow=false;if(moving)press($('trackLift'),false)}
function pause(){playing=false;cancelAnimationFrame(frame);$('run').textContent='Play'}
function position(t){
 beat=Math.max(0,Math.min(endTime(),t))
 if(forging){
 if(selected&&forge.cues[+(+selected>11)][Math.min(19,Math.floor(beat))][0]!==+selected){selected=null;register()}
 draw();return
 }
 const job=jobs[Math.floor(beat)-1],target=job?.i===13&&job.g===1?robotII:robotI
 if(selected&&(+selected!==job?.i||rows[12]!==target)){selected=null;rows[12]=target;register()}
 if(!selected)rows[12]=target
 draw()
}
function tick(now){
 if(!playing)return
 if(now-last<32){frame=requestAnimationFrame(tick);return}
 const delta=Math.min(200,now-last);last=now
 const next=Math.min(stopAt,beat+delta*rate/(forging?3100:beat<1?1800:live?.wheel?5200:live?.hydraulic?24000:7200))
 position(forging&&continuous&&stopAt===Infinity?next%20:next)
 if(beat>=endTime()||beat>=stopAt){pause();stopAt=Infinity;return}
 frame=requestAnimationFrame(tick)
}
function start(){
 if(beat>=endTime())position(0)
 playing=true;last=performance.now();$('run').textContent='Pause'
 frame=requestAnimationFrame(tick)
}
function go(t){pause();if(pivot)fit();stopAt=Infinity;position(t)}
function preview(i){
 pause();fit();cv.focus();follow=(!reduced.matches||(!forging&&(i===15||i===5)));press($('trackLift'),follow)
 if(forging){
 watch=+(i>11);const first=forge.cues[watch].findIndex(c=>c[0]===i)
 let end=first+1;while(forge.cues[watch][end]?.[0]===i)end++
 stopAt=end-.001
 position(first);start();return
 }
 const first=jobs.findIndex(j=>j.i===i)
 stopAt=first+1+jobs.filter(j=>j.i===i).length-.001
 if(i===15||i===5){az=i===5?.53:.22;el=.48;plan=false;press($("cams").children[0],true);press($("cams").children[1],false)}position(first+1);start()
}
function controls(){
 loadSequence();beat=jobs.length+1
 $('measureSwitch').onclick=()=>{$('dims').click()}
 $('measureMode').onchange=()=>{if(!$('dims').checked)$('dims').click();else draw()}
 wheelJobs.forEach((job,i)=>$('wheelPhase').add(new Option((i+1)+' / '+wheelJobs.length+' · '+job.title,i)))
 $('wheelPhase').onchange=()=>{pause();let k=jobs.indexOf(wheelJobs[0])+1;stopAt=k+wheelJobs.length-.001;position(k+Number($('wheelPhase').value)+.5)}
 for(const [i,id] of ['planA','planB'].entries())$(id).onclick=()=>{
 pause()
 if(wheelPose)wheelPress.setup(wheelB=!!i)
 else if(erection)mhftLift.setup(axleB=!!i)
 draw()
 }
 $('wheelDims').onclick=()=>$('dims').click()
 $('wheelClose').onclick=()=>{wheelClose=!wheelClose;follow=true;press($('trackLift'),true);dx=dy=0;zoom=1;draw()}
 $('wheelLift').onclick=()=>{
 if(forging)changeSequence(false)
 if(mode!==1)$('lines').children[1].click()
 rows[12]=robotI;selected='5';$('filter').value='';register();preview(5)
 }
 $('mainLift').onclick=()=>{
 if(forging)changeSequence(false)
 if(mode!==2)$('lines').children[2].click()
 rows[12]=robotI;selected='15';$('filter').value='';register();preview(15)
 }
 Array.from($('pressSteps').children).forEach((el,i)=>el.onclick=()=>{
 pause();const first=jobs.indexOf(pressJob)+1
 stopAt=first+.999
 position(first+poses[i])
 if(i===4)stopAt=Infinity
 })
 Array.from($('sequence').children).forEach((e,i)=>e.onclick=()=>changeSequence(!!i))
 $('continuous').onclick=()=>{
 continuous=!continuous
 press($('continuous'),continuous)
 stopAt=Infinity
 register();draw()
 }
 $('run').onclick=()=>{if(playing)pause();else {if(pivot)fit();start()}}
 $('restart').onclick=()=>{fit();go(0)}
 $('beat').oninput=e=>go(+e.target.value)
 $('ahead').onclick=()=>go(Math.floor(beat)+1)
 $('back').onclick=()=>go(Math.floor(beat)-1)
 $('rate').onclick=()=>{rate=rate===1?2:rate===2?4:rate===4?.5:1;$('rate').textContent=rate+'×'}
 $('trackLift').onclick=()=>{if(follow){followOff();draw()}else{fit();follow=true;press($('trackLift'),true);draw()}}
 Array.from($('chapters').children).forEach((e,i)=>e.onclick=()=>go(forging?i*4:i?jobs.findIndex(j=>j.stage===i+1)+1:0))
 reduced.onchange=()=>{followOff();draw()}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
}
function mobileCranes(labels){
 for(const a of mhftLift.cranes){
 const x=rows[14].x+a.x,z=rows[14].y+a.z
 if(labels){
 const p=project(x+(a.name==="A"?-1:2),z+5.75)
 if(p[0]>21&&p[0]<W-21&&p[1]<H-35)text([p[0],p[1]+9],a.name+' · '+a.rating+' t','white',11,a.tone)
 continue
 }
 path(box(-4.425,-5.225,8.85,10.45).map(([u,v])=>{const [X,,Z]=a.local(u,0,v);return project(57+X,72+Z)}),a.tone+'24',a.tone,1.5,[6,3])
 if(!$('dims').checked||$('measureMode').value!=='radius')continue
 const arc=Array.from({length:91},(_,i)=>[x+a.r*Math.cos(a.angle+(i-45)*.022),z+a.r*Math.sin(a.angle+(i-45)*.022)])
 path(arc.map(p=>project(...p)),null,a.tone,1.6,[6,4])
 line([x,z],arc[45],a.tone,1.65,[10,4,2,4])
 }
}
function rails(){
 if(forging||beat>=jobs.length+1)return
 for(const [i,b] of bays.entries()){
 if(!shown(i)||wheelPose&&i===0||erection&&i===1)continue
 let end=i?96:120
 for(const y of [b.start+1,b.end-1]){
 for(let x=0;x<=end;x+=24)line([x,y],[x,y,yard.height],'#526b7666',1.5)
 line([0,y,yard.height],[end,y,yard.height],'#435f6a8c',2.4)
 }
 }
 if(wheelPose){
 for(const a of wheelPress.rigs)if(!a.eot&&wheelPose.picks.length){
 const x=74.5+a.x,y=17.21+a.z
 path(box(x-4.4,y-5.2,8.8,10.4).map(p=>project(...p)),a.tone+'22',a.tone,1,[6,4])
 }
 return
 }
 if(erection)return mobileCranes(false)
 if(live){
 const {px,pz,bottom}=poseNow
 const {mid,hi,lo}=live
 ring(project(mid[0],mid[2]),10,'#b65806','#f4b64f55')
 const w=hi[0]-lo[0],h=hi[2]-lo[2]
 path(box(px-w/2,pz-h/2,w,h).map(t=>project(...t)),'#1b353a28')
 if(bottom>.5)line([px,pz],[px,pz,bottom],'#96621c',1,[3,3])
 }
}
function crosses(data){
 if(!$('axes').checked)return
 for(const r of data){
 const e=r.entry,color=r.b?'#a15508':'#00615e'
 for(const x of r.i===13?[52,62]:[r.x]){
 const y=r.y
 for(let a of [-1,1]){
 line([x+a*e.w*.38,y],[x+a*(e.w*.5+1.7),y],color,1.6,[7,3,2,3])
 line([x,y+a*e.h*.38],[x,y+a*(e.h*.5+1.7)],color,1.6,[7,3,2,3])
 }
 }
 }
}
function choose(id){
 if(moving){pause();followOff();stopAt=Infinity}
 if(pivot)fit()
 const next=id==='13b'?robotII:robotI
 if(id==='13b')id='13'
 if(forging&&Number(id))watch=+(Number(id)>11)
 selected=id===selected&&rows[12]===next?null:id
 rows[12]=next
 register();draw()
}
function register(){
 let content='',info=forging?(continuous?'Staggered production · '+(mode===1?'4 wheel batches':mode===2?'2 axle billets':'4 wheel batches / 2 axle billets')+'. Timeline follows '+(mode===1?'W1':mode===2?'A1':'W1 and A1')+'.':'One cycle per line. Hot stock enters after Cutting. Select a machine to replay its operation.'):civil?'Select a pad or row for grid offsets in mm. Hatched outlines are illustrative.':'Select a machine to inspect its location and open its animation.',count=0
 const query=$('filter').value.trim().toLowerCase()
 bays.forEach((b,i)=>{
 if(!shown(i))return
 content+='<button class="ref" data-id="'+b.id+'">'+b.name+' · '+b.ref+'<span>'+('MG'[i])+' → '+('GB'[i])+'</span></button>'
 if(selected===b.id)info=b.name+' reference at '+b.ref+' · Sheet 001. Five bays of '+num(b.step*1000)+' mm. Site mark and level unverified.'
 for(const r of rows.filter(r=>r.b===i)){
 if(selected===String(r.i))info='<b>#'+r.station.no+' · '+r.name+'</b><br>'+b.name+' · '+b.ref+' · Approx. location<br><button id="focus">Focus</button> <a href="plant.html?machine='+r.i+'">Inspect model &amp; animation ↗</a>'
 if((civil||moving)&&selected===String(r.i)){
 const e=r.entry
 info='<b>#'+e.no+(r.i===13?(r===robotI?' I':' II'):'')+' · '+e.name+'</b><br>'+e.type+' · mm<br>Grid '+e.n+'/'+e.l+' &nbsp; X '+signed(e.dx)+' &nbsp; Y '+signed(e.dy)+'<br>Ref '+e.ref+' &nbsp; X '+signed(e.rx)+' &nbsp; Y '+signed(e.ry)+'<br><button id="focus">Focus</button> <a href="Machine-survey.html#M'+e.no+'">Field sheet ↗</a><details><summary>Drawing notes</summary>'+e.note+'</details>'
 }
 if(moving&&selected===String(r.i))info+='<button id="jumpLift">'+(forging?'Play operation':'Play assembly')+'</button> <a href="plant.html?machine='+r.i+'">Inspect model ↗</a>'
 if((civil||moving)&&selected==='13'&&r.i===13)info+='<button id="swap">Show robot '+(r===robotI?'II':'I')+'</button>'
 if(!('#'+r.station.no+' '+r.name+' '+r.station.name+' '+r.station.oem).toLowerCase().includes(query))continue
 count++
 content+='<button data-id="'+r.i+'"><span>'+r.station.no+'</span>'+r.name+'</button>'
 }
 })
 $('count').textContent=count+' / 17'
 const focus=document.activeElement.dataset.id
 $('list').innerHTML=content
 for(const e of $('list').children){press(e,selected===e.dataset.id);e.onclick=()=>choose(e.dataset.id);if(focus===e.dataset.id)e.focus({preventScroll:true})}
 $('detail').innerHTML=info
 if(civil&&selected&&!matchMedia("(max-width:840px)").matches&&document.activeElement.dataset.id===undefined)$('detail').parentElement.scrollTop=0
 if($('jumpLift'))$('jumpLift').onclick=()=>preview(+selected)
 if(moving)for(let el of $('list').children)el.classList.toggle('live',+el.dataset.id===live?.i)
 if($('swap'))$('swap').onclick=()=>choose(rows[12]===robotI?'13b':'13')
 if($('focus'))$('focus').onclick=()=>{
 const r=rows[Number(selected)-1];fit();pivot=r;zoom=Math.min(8,Math.min(W/23,H/20)/S);draw()
 cv.focus()
 }
 Array.from($('lines').children).forEach((e,i)=>press(e,mode===i))
}
$('filter').oninput=register
function path(points,fill,stroke,width=1,dash=[]){
 ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y))
 if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
 if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([])}
}
function line(a,b,color,w,dash){path([project(...a),project(...b)],null,color,w,dash)}
function text(p,label,color=ink,size=12,bg=null,angle=0){
 ctx.save();ctx.translate(...p);ctx.rotate(angle);ctx.font='600 '+size+'px Segoe UI, Arial';ctx.textAlign='center';ctx.textBaseline='middle'
 const w=ctx.measureText(label).width+10
 if(bg){ctx.fillStyle=bg;ctx.beginPath();ctx.roundRect(-w/2,-size/2-4,w,size+8,4);ctx.fill()}
 ctx.fillStyle=color;ctx.fillText(label,0,0);ctx.restore();return w
}
function tag(p,label,c,id,off=0){
 p[1]+=off;const w=text(p,label,'white',thin?10:12,selected===id?'#b35206':c)
 hits.push({id,p,w})
}
function ring(p,r,c,fill){
 ctx.beginPath();ctx.arc(...p,r,0,7);ctx.fillStyle=fill;ctx.fill();ctx.lineWidth=1.3;ctx.strokeStyle=c;ctx.stroke()
}
function dimension(a,b,label,c=ink){
 const p=project(...a),q=project(...b),ang=Math.atan2(q[1]-p[1],q[0]-p[0])
 path([p,q],null,c,1.15)
 for(let [x,y] of [p,q]){let u=5*Math.cos(ang+.85),v=5*Math.sin(ang+.85);path([[x-u,y-v],[x+u,y+v]],null,c,1.7)}
 let angle=ang;if(angle>Math.PI/2)angle-=Math.PI;if(angle< -Math.PI/2)angle+=Math.PI
 text([(p[0]+q[0])/2,(p[1]+q[1])/2],label,c,thin?10:12,light,angle)
}
function box(x,y,w,h){return [[x,y],[x+w,y],[x+w,y+h],[x,y+h]]}
// Orthographic depth buffer shared by visible machines. The same pixels drive picking.
let padHits=[]
const surface=document.createElement('canvas'),g=surface.getContext('2d')
let pixels,depth,ids,ratio
function hitMachine(x,y){
 const pad=padHits.find(o=>ctx.isPointInPath(o.p,x*cv.width/W,y*cv.height/H))?.id??null
 if(civil)return pad
 const value=ids[Math.floor(y*ratio)*surface.width+Math.floor(x*ratio)]
 return value?(value===13&&pad==='13b'?pad:String(value)):pad
}
function paintStations(data,c,s,m,v){
 ratio=Math.min(playing?1.25:2,Math.sqrt(2300000/(W*H)))
 const w=Math.ceil(W*ratio),h=Math.ceil(H*ratio)
 if(!pixels||surface.width!==w||surface.height!==h){
 surface.width=w;surface.height=h;pixels=g.createImageData(w,h)
 depth=new Float32Array(w*h);ids=new Uint8Array(w*h)
 }
 depth.fill(-Infinity);ids.fill(0);pixels.data.fill(0)
 const rgb=pixels.data
 for(const r of data){
 const [cx,cy]=project(r.x,r.y),scale=S*ratio,geo=r.geo,chosen=selected===String(r.i)
 if(!moving){
 const length=r.i===17?14:r.i===12||r.i===13?9:6
 const pad=box(r.x-length/2,r.y-2.7,length,5.4).map(p=>project(...p))
 ctx.save();ctx.shadowColor='#25414c77';ctx.shadowOffsetY=4;ctx.shadowBlur=6
 path(pad,chosen?'#ffdb96':'#b2c2c2',chosen?'#bb5200':'#6d8588',chosen?2:1)
 ctx.restore()}
 const pt=new Float64Array(9)
 for(let j=0;j<geo.length;j+=3*stride){
 for(let n=0;n<3;n++){
 let k=j+n*stride,x=geo[k],y=geo[k+1]+(r.alt||0),z=geo[k+2]
 pt[3*n]=cx*ratio+(x*c-z*s)*scale
 pt[3*n+1]=cy*ratio+((x*s+z*c)*m-y*v)*scale
 pt[3*n+2]=((r.x+x)*s+(r.y+z)*c)*v+y*m
 }
 let ax=pt[0],ay=pt[1],az=pt[2],bx=pt[3]-ax,by=pt[4]-ay,cx1=pt[6]-ax,cy1=pt[7]-ay
 let det=bx*cy1-by*cx1
 if(Math.abs(det)<.001)continue
 let left=Math.max(0,Math.floor(Math.min(ax,pt[3],pt[6]))),right=Math.min(w-1,Math.ceil(Math.max(ax,pt[3],pt[6])))
 let top=Math.max(0,Math.floor(Math.min(ay,pt[4],pt[7]))),bottom=Math.min(h-1,Math.ceil(Math.max(ay,pt[4],pt[7])))
 let light=.72+.45*Math.max(0,-geo[j+8]*.54+geo[j+9]*.8+geo[j+10]*.36)+.06*geo[j+9]
 let R=geo[j+3]*255*light,G=geo[j+4]*255*light,B=geo[j+5]*255*light
 for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
 const a=((x+.5-ax)*cy1-(y+.5-ay)*cx1)/det,b=((y+.5-ay)*bx-(x+.5-ax)*by)/det
 if(a<0||b<0||a+b>1)continue
 let z=az+a*(pt[5]-az)+b*(pt[8]-az),i=y*w+x
 if(z<=depth[i])continue
 if(opening&&r.i===15){
 const vertical=((y+.5)/ratio-opening[1])/S
 const offset=r.x*s+r.y*c
 if((z-offset*v)*m-vertical*v<-.015){
 const lateral=((x+.5)/ratio-opening[0])/S,forward=vertical/m
 const X=lateral*c+forward*s,Z=forward*c-lateral*s
 const ca=Math.cos(mhftLift.pitRot),sa=Math.sin(mhftLift.pitRot)
 if(Math.abs(X*ca+Z*sa)>2.93||Math.abs(-X*sa+Z*ca)>2.03)continue
 }
 }
 depth[i]=z;ids[i]=r.i||0;rgb[i*4]=R;rgb[i*4+1]=G;rgb[i*4+2]=B;rgb[i*4+3]=255
 }
 }
 }
 g.putImageData(pixels,0,0);ctx.drawImage(surface,0,0,w/ratio,h/ratio)
}
function paintPads(data){
 padHits=[]
 const active=data.find(r=>String(r.i)===selected)
 for(const r of data){
 const {w,h,angle}=r.entry,rad=angle*Math.PI/180,c=Math.cos(rad),s=Math.sin(rad)
 const color=r.b?amber:teal,on=r===active
 for(const x of r.i===13?[52,62]:[r.x]){
 const y=r.y,poly=box(-w/2,-h/2,w,h).map(([a,b])=>[x+a*c-b*s,y+a*s+b*c])
 const top=poly.map(t=>project(...t)),base=poly.map(t=>project(...t,-.85))
 ctx.save();ctx.shadowColor='#19343b55';ctx.shadowBlur=6;ctx.shadowOffsetY=3;path(base,'#607179');ctx.restore()
 for(let k=0;k<4;k++){const j=(k+1)%4;path([top[k],top[j],base[j],base[k]],k%2?'#546a77':'#899ca3','#586b72')}
 const p=new Path2D();top.forEach(([x,y],k)=>k?p.lineTo(x,y):p.moveTo(x,y));p.closePath()
 padHits.push({p,id:r.i===13&&x===62?'13b':String(r.i)})
 path(top,on&&r.x===x?'#ffdf99':r.b?'#ebd8b8':'#bcdad5',on?'#a05000':color,on?2:1)
 ctx.save();ctx.clip(p)
 const yy=top.map(p=>p[1]),xx=top.map(p=>p[0]),len=Math.max(...yy)-Math.min(...yy)
 for(let j=Math.min(...xx)-len;j<Math.max(...xx);j+=6)path([[j,Math.max(...yy)],[j+len,Math.min(...yy)]],null,'#273d492b',1)
 ctx.restore()
 if($('axes').checked){
 const a=Math.max(2,w/2+1),b=Math.max(2,h/2+1)
 line([x-a,y],[x+a,y],color,on?2:1.35,[9,3,2,3])
 line([x,y-b],[x,y+b],color,on?2:1.35,[9,3,2,3])
 ring(project(x,y),on?4:2.4,color,'white')
 }
 if(!live&&r.i===13&&x!==r.x){const q=project(x,y-4);if(thin){q[0]+=35;q[1]+=12;path([project(x,y),q],null,color)}tag(q,x===62?'13 II':'13 I',color,x===62?'13b':'13')}
 }
 }
 if(active&&$('dims').checked&&!live){
 const e=active.entry,u=e.gx/1000,t=e.gy/1000,x=active.x,y=active.y
 const p=project(x,y),q=project(u,t)
 line([u,t],[x,t],ink,1.6);line([x,t],[x,y],ink,1.6)
 ring(q,4,ink,light)
 if(pivot||S>15){
 const color='#0f4450'
 const z=project(x,t)
 if(e.dx&&Math.hypot(z[0]-q[0],z[1]-q[1])<=66)text([(q[0]+z[0])/2,(q[1]+z[1])/2-18],'X '+signed(e.dx),color,11,light)
 if(e.dx&&Math.hypot(z[0]-q[0],z[1]-q[1])>66)dimension([u,t],[x,t],signed(e.dx),color)
 if(e.dy&&Math.hypot(z[0]-p[0],z[1]-p[1])<=66)text([(p[0]+z[0])/2+42,(p[1]+z[1])/2],'Y '+signed(e.dy),color,11,light)
 if(e.dy&&Math.hypot(z[0]-p[0],z[1]-p[1])>66)dimension([x,t],[x,y],signed(e.dy),color)
 }
 text([W/2,H-36],'#'+e.no+(e.i===13?(active===robotII?' II':' I'):'')+'   '+e.n+'/'+e.l+'   ·   X '+signed(e.dx)+'   Y '+signed(e.dy)+' mm   ·   '+e.type,'white',thin?10:13,ink)
 }
}
function draw(){
 frameState()
 W=cv.clientWidth;H=cv.clientHeight;if(!H||!W)return
 const d=Math.min(2,devicePixelRatio)
 cv.width=W*d;cv.height=H*d;ctx.scale(d,d);hits=[];thin=W<600
 const first=8,last=mode===2?19:21,x0=X(first),x1=X(last),y0=mode===2?45:0,y1=mode===1?45:85
 const close=follow&&forging&&!plan&&!reduced.matches, liftView=follow&&erection&&!plan, yaw=close?.19:az,pitch=close?.36:el
 const c=Math.cos(yaw),s=Math.sin(yaw),m=Math.sin(pitch),v=Math.cos(pitch),a=x1-x0+20,b=y1-y0+22
 S=zoom*Math.min((W-44)/(Math.abs(c)*a+Math.abs(s)*b),(H-58)/(m*(Math.abs(s)*a+Math.abs(c)*b)+2*v))
 const rigVisible=moving&&!forging&&beat<jobs.length+1
 if(rigVisible&&!pivot)S*=thin?.92:.89
 const tracking=follow&&live&&(!reduced.matches||erection||wheelPose)
 if(cells)S=zoom*Math.min((W-30)/(mode===1?52:36),(H-42)/22)
 if(tracking)S=(wheelPose?Math.min((W-18)/(wheelClose?17:53),(H-(wheelClose?62:plan?128:85))/(wheelClose?21:plan?45:46)):erection?Math.min((W-14)/39,(H-70)/32):forging?Math.min(W/14,H/11):Math.min(W/25,H/26))*zoom
 project=(x,y,z=0)=>{x-=cells?(mode===1?86:58):tracking?poseNow.px:pivot?pivot.x:(x0+x1)/2;y-=cells?(mode===1?17:72):tracking?poseNow.pz:pivot?pivot.y:(y0+y1)/2-3;if(cells)z-=3;else if(tracking)z-=forging?2.85:wheelPose&&!wheelClose?10:8;else if(pivot)z-=pivot.station.h*.45;else if(rigVisible)z-=7;return [W/2+dx+S*(x*c-y*s),H/2+dy+S*((x*s+y*c)*m-z*v)]}
 const data=rows.filter(r=>shown(r.b)),grid=$('grid').checked,dims=$('dims').checked
 const pp=(p,col)=>path(p.map(t=>project(...t)),col)
 for(let i=0;i<2;i++)if(shown(i))pp(box(x0,bays[i].start,x1-x0,bays[i].end-bays[i].start),i?'#ede9dd84':'#d9e9e687')
 if(grid&&dims&&!(tracking&&(erection||wheelPose))){
 for(const [i,j] of [[first,16],[16,Math.min(last,20)],...(last>20?[[20,last]]:[])]){
 const len=(X(j)-X(i))*S*Math.hypot(c,s*m)
 if(len>35)dimension([X(i),y1+5],[X(j),y1+5],(j-i===1?'':(j-i)+' × ')+num(1000*(X(i+1)-X(i))))
 }
 }
 if(grid){
 const bubble=(p,t,main)=>{ring(p,thin?8:10,main?ink:'#98aaab',main?ink:light);text(p,t,main?'white':ink,thin?9:11)}
 for(let i=first;i<=last;i++){
 const x=X(i),active=i===18&&shown(0)||i===15&&shown(1)
 line([x,y0],[x,y1],active?'#728e92':'#b0bfbe',.9,[9,4,2,4])
 if(active||i===first||i===last||i===16&&S>2.5||i===20||S*8*Math.hypot(c,s*m)>(thin?17:22))bubble(project(x,y0-(thin?9:5.5)),i,active)
 }
 Array.from('MLKJHGFEDCB').forEach((t,i)=>{
 let y=i<=5?9*i:45+(i-5)*8;if(y<y0||y>y1)return
 const main=[0,45,85].includes(y)
 line([x0,y],[x1,y],main?'#65878a':'#a4b6b6',main?1.35:1,main?[]:[9,4,2,4])
 if(main||S*8*Math.hypot(s,c*m)>(thin?17:22))bubble(project(x0-(thin?6:4),y),t,main)
 })
 }
 if(!civil&&$('axes').checked){
 if(shown(0)){line([4,20],[35,20],teal,1.6,[13,4,2,4]);line([59,17.21],[115,17.21],teal,1.6,[13,4,2,4])}
 if(shown(1)){line([10,72],[70,72],amber,1.6,[13,4,2,4]);line([62,77],[75,77],amber,1.6,[13,4,2,4])}
 }
 if(civil||moving)paintPads(data)
 const rh=moving&&shown(1)&&!forging
 if(rh){
 const {x,y,geo}=mhftLift.rotary
 sceneParts.push({x:57+x,y:72+y,geo})
 }
 if(moving){
 rails()
 if(!forging&&sceneParts.some(o=>o.geo===mhftLift.well))opening=project(rows[14].x,rows[14].y)
 paintStations(sceneParts,c,s,m,v);crosses(data)
 if(!wheelPose&&!erection&&!forging&&live&&beat%1>=.24&&beat%1<=.84&&!reduced.matches){
 const q=poseNow
 for(let a of [-1,1])line([q.x+a*.22,q.z,q.hook+.4],[q.x+a*.22,q.z,18.9],'#273b44',1.15)
 for(const [x,y,z,a,d] of live.ties){
 const p=[q.x+a*Math.min(2,(live.hi[0]-live.lo[0])*.34),q.z+d*Math.min(1.15,(live.hi[2]-live.lo[2])*.34),q.top+.39]
 line(p,[x+q.dx,z+q.dz,y+q.dy],'#754814',1.2)
 }
 }
 }
 else if(!civil)paintStations(data,c,s,m,v)
 const active=data.find(r=>String(r.i)===selected)
 const refPos=(p,i)=>liftView&&i?[p[0]+(thin?50:92),p[1]+14]:[p[0]+(thin?(i?-7:2):-45),p[1]+(thin?(i?25:-24):16)]
 if(forging){
 for(const point of process.points){
 const [x,y]=project(point.x,point.z,point.h+.3)
 if(x<10||x>W-10||y<12||y>H-22)continue
 const r=Math.max(7,Math.min(15,S*.9)),cold=point.age<4
 if(cells&&continuous&&zoom<1.8){
 ring([x,y],4,'white',cold?'#38505c':'#fa6700')
 text([x,Math.min(y+25,H-32)],point.code,'white',10,point.b?amber:teal)
 }else if(!tracking&&zoom<2.5){
 ring([x,y],r,point.slot?'#98613c':'#c2510a','#ffad321c')
 ring([x,y],point.slot?3:4,'white',cold?'#38505c':'#fa6700')
 }else{
 const p=project(point.x,point.z,point.h+1.6)
 const tx=Math.min(W-73,x+Math.min(108,W*.28)),ty=Math.max(16,Math.min(y-15,p[1]-5))
 text([tx,ty],(continuous?point.code+' · ':'')+point.label,'#fff',10,cold?'#354e5b':'#974202')
 if(point.grip)text([tx,ty+19],point.grip===2?'BOTH GRIPS':'GRIPPED','#fff',10,teal)
 }
 }
 }
 if(rh){
 const x=34.5,y=60
 line([x-9,y],[x+9,y],'#475967',1.2,[9,4,2,4])
 line([x,y-9],[x,y+9],'#475967',1.2,[9,4,2,4])
 const p=project(x,y)
 text(p,thin||S<7?'RHF*':'RHF base · approx.','white',thin?10:11,'#455c66')
 }
 if(erection&&!dims)mobileCranes(true)
 if(!wheelPose&&!erection&&!forging&&live&&poseNow){const p=project(poseNow.x,poseNow.z,20);if(p[0]>35&&p[0]<W-35&&p[1]>12&&p[1]<H-12)text(p,live.crane.code,ink,11,'#ffe09a')}
 const occupied=hits.map(({p,w})=>[...p,w])
 if($('refs').checked)bays.forEach((b,i)=>{
 if(!shown(i))return
 const p=project(X(b.n),b.start)
 occupied.push([...p,22],[...refPos(p,i),thin?36:66])
 })
 if(dims)for(let x=x0;x<=x1;x+=4)occupied.push([...project(x,y1+5),14])
 for(const r of [...data].sort((a,b)=>(b===active)-(a===active))){
 if(wheelPose||erection||cells||tracking||(forging?!process.cues.some(c=>c[0]===r.i):live&&r.i!==live.i&&r!==active))continue
 const id=String(r.i),on=r===active,p=project(r.x,r.y,live?0:r.station.h*.45)
 if(pivot&&zoom>2){if(pivot===r)tag([W/2,20],"#"+r.station.no+"  "+r.name,ink,id);continue}
 const label=civil&&r.i===13?(r===robotI?'13 I':'13 II'):!civil&&on&&!thin?'#'+r.station.no+'  '+r.name:r.station.no
 const width=on&&!thin?label.length*7+12:r.i===13?36:25
 const sign=r.i===6||civil&&r.i===3?-1:[5,9,11,17].includes(r.i)?1:r.b?1:-1
 for(let k=0;k<18;k++){
 const off=sign*(Math.max(21,Math.min(50,r.station.h*S*.6))+24*Math.floor(k/2))*(k%2?-1:1)
 const q=[Math.min(W-width/2-3,Math.max(width/2+3,p[0]+(thin?-off:civil&&r.i===3?-42:0))),p[1]+(thin?(k>5?23:0):off)]
 if(q[1]<12||q[1]>H-22||p[0]<0||p[0]>W||p[1]<0||p[1]>H)continue
 if(occupied.some(([x,y,w])=>Math.abs(x-q[0])<(w+width)/2+3&&Math.abs(y-q[1])<23))continue
 if(data.some(t=>{const [x,y]=project(t.x,t.y,t.station.h*.45);return Math.abs(q[0]-x)<width/2+7&&Math.abs(q[1]-y)<16}))continue
 occupied.push([...q,width])
 path([p,q],null,on?'#b35206':'#537079',1)
 tag(q,label,r.b?amber:teal,r===robotII?'13b':id)
 break
 }
 }
 bays.forEach((b,i)=>{
 if(!shown(i))return
 if(dims&&!(tracking&&(erection||wheelPose))){
 dimension([x1+6,b.start],[x1+6,b.end],num(1000*(b.end-b.start)))
 if(!thin&&S>4&&!active&&m>.64)text(project(x0+15,b.end-3), '5 × '+num(b.step*1000),ink,11,light)
 }
 if($('refs').checked||selected===b.id){
 const p=project(X(b.n),b.start)
 ring(p,9,ink,light);ring(p,4,ink,ink)
 for(let j of [0,1])path([[p[0]-13*j,p[1]-13*(1-j)],[p[0]+13*j,p[1]+13*(1-j)]],null,ink,1.4)
 const q=refPos(p,i)
 tag(q,(thin?'':b.id+'  ')+b.ref,ink,b.id)
 }
 })
 if(erection){
 press($('measureSwitch'),dims);press($('wheelDims'),dims);press($('wheelClose'),wheelClose)
 if(dims)liftMeasures(ctx,(x,z,y=0)=>project(x+57,z+72,y),W,H,S,erection,$('measureMode').value,3,21)
 else $('measureText').textContent=''
 }
 if(wheelPose&&dims)wheelOverlay(wheelPose)
 text([W/2,H-11],'710037124 D    /    '+['WL + AL','WL','AL'][mode]+'    /    mm    ·    Illustrative',ink,11,light)
}
function wheelOverlay(state){
 const pos=(x,z,y=0)=>project(74.5+x,17.21+z,y)
 const P=pos(0,0)
 const label=thin?'17/M · X ≈ −1,500   Y +17,210 mm':'Wheel · Grid 17/M    X ≈ −1,500 mm   /   Y +17,210 mm    ·    Illustrative'
 text([W/2,12],label,ink,thin?10:12,light)
 if(state.picks.length){
 for(const [i,a] of wheelPress.rigs.entries()){
 const [x,y,z]=state.picks[i],O=pos(a.x,a.z),q=pos(x,z)
 if(a.eot){
 const col=a.limit?'#ac330d':a.tone
 path([O,pos(a.x,a.z,18)],null,col,1,[4,3]);ring(O,3,col,light)
 text([W/2-Math.min(W*.24,114),36],a.limit?'EOT · TRAVEL HOLD':'EOT · Y '+(17.21+a.z).toFixed(2)+' m',light,thin?10:12,col)
 continue
 }
 path([O,q],null,a.tone,1.8,[6,3]);path([q,pos(x,z,y)],null,a.tone,1,[3,3])
 ring(O,3,a.tone,light);ring(q,3,a.tone,light)
 text([W/2+(i?1:-1)*Math.min(W*.24,114),36],a.name+' · R ≈ '+a.r.toFixed(2)+' m',light,thin?10:12,a.tone)
 }
 }
 if(state.picks.length&&!thin){
 text([W/2,57],'Mobile from 17/M   X '+(wheelB?'−12.50':'+9.50')+' m   Y +26.21 m   ·   Model jacks 6.76 × 6.74 m',ink,11,light)
 }
 if(state.angle!=null)text([W/2,H-34],'14,050 × 4,780 mm   ·   47,000 kg / plate   ·   preliminary',light,thin?10:12,ink)
 else if(thin&&state.picks.length)text([W/2,H-34],'Model jacks 6.76 × 6.74 m · Unverified',ink,10,light)
 else if(state.j===0||state.j===wheelJobs.length-1){
 const q=pos(1.5,0)
 path([P,q],null,amber,2)
 text([W/2,H-34],'Centre tie approximate · Foot and pit limits unverified',light,thin?10:12,ink)
 }
}
function fit(p=plan){
 cells=false
 if(moving){$('cells').hidden=!forging||!mode;press($('cells'),false)}
 followOff()
 pivot=null;plan=p;az=(cv.clientWidth<.84*cv.clientHeight?Math.PI/2:0)+(p?0:.19);el=p?Math.PI/2:(cv.clientWidth<600?.96:mode?.73:.63);zoom=1;dx=dy=0
 press($('cams').children[0],!plan);press($('cams').children[1],plan);draw()
}
function magnify(z,x=W/2,y=H/2){
 const t=Math.max(.6,Math.min(8,zoom*z))/zoom
 dx=(dx+W/2-x)*t+x-W/2;dy=(dy+H/2-y)*t+y-H/2;zoom*=t;draw()
}
function move(x,y,pan){
 if(follow&&!erection&&!wheelPose)followOff()
 if(pan){dx+=x;dy+=y}
 else {az+=x*.006;el=Math.max(.38,Math.min(Math.PI/2,el-y*.006));plan=false;press($('cams').children[0],true);press($('cams').children[1],false)}
 draw()
}
Array.from($('lines').children).forEach((e,i)=>e.onclick=()=>{rows[12]=robotI;mode=i;const keepFollow=follow,keepCells=cells;if(moving)loadSequence();$('filter').value='';selected=null;register();fit();if(keepFollow)$('trackLift').click();else if(keepCells&&mode)$('cells').click()})
Array.from($('cams').children).forEach((e,i)=>e.onclick=()=>{
 if(i!==3){const keep=(wheelPose||erection)&&i!==2;fit(i===2?plan:i===1);if(keep){follow=true;az=i?0:wheelPose?.53:.22;el=i?Math.PI/2:.48;press($('trackLift'),true);draw()}return}
 fit(false);cells=true;az=.13;el=.42;press($('cams').children[0],false);press(e,true);draw()
})
$('pan').onclick=()=>press($('pan'),$('pan').ariaPressed!=='true')
$('plus').onclick=()=>magnify(1.25);$('minus').onclick=()=>magnify(.8)
$('notes').onclick=()=>document.querySelector('dialog').showModal()
$('close').onclick=()=>document.querySelector('dialog').close()
$('save').onclick=()=>{const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;let g=c.getContext('2d');g.fillStyle=light;g.fillRect(0,0,c.width,c.height);g.drawImage(cv,0,0);let a=document.createElement('a');a.href=c.toDataURL();a.download='Jupiter-'+['Dual','WL','AL'][mode]+(civil?'-foundations.png':'-machines.png');a.click()}
document.querySelectorAll('input[type=checkbox]').forEach(e=>e.onchange=()=>{register();draw()})
const points=new Map()
let moved=0
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);points.set(e.pointerId,e);moved=points.size>1?10:0}
cv.onpointermove=e=>{
 const prev=points.get(e.pointerId);if(!prev)return
 const x=e.clientX-prev.clientX,y=e.clientY-prev.clientY
 points.set(e.pointerId,e);moved+=Math.hypot(x,y)
 if(points.size===2){
 const other=[...points.values()].find(t=>t!==e)
 const dist=t=>Math.hypot(other.clientX-t.clientX,other.clientY-t.clientY)
 magnify(dist(e)/Math.max(1,dist(prev)),(other.offsetX+e.offsetX)/2,(other.offsetY+e.offsetY)/2)
 }else if(moved>3)move(x,y,e.shiftKey||e.buttons===2||$('pan').ariaPressed==='true')
}
cv.oncontextmenu=e=>e.preventDefault()
cv.onpointercancel=e=>points.delete(e.pointerId)
cv.onpointerup=e=>{
 points.delete(e.pointerId)
 if(moved<5){
 const h=hits.find(({p,w})=>Math.abs(e.offsetX-p[0])<w/2+3&&Math.abs(e.offsetY-p[1])<14)
 choose(h?.id??hitMachine(e.offsetX,e.offsetY))
 }
}
cv.onwheel=e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.0015),e.offsetX,e.offsetY)}
cv.onkeydown=e=>{
 const k=e.key
 if(k.startsWith('Arrow'))move((k==='ArrowLeft'?-1:k==='ArrowRight'?1:0)*20,(k==='ArrowUp'?-1:k==='ArrowDown'?1:0)*20,e.shiftKey)
 else if('+-='.includes(k))magnify(k==='-'?.8:1.25)
 else if(k.toLowerCase()==='f')fit()
 else return
 e.preventDefault()
}
if(moving)controls()
register();fit(false)
new ResizeObserver(()=>{if(erection||follow)draw();else fit()}).observe(cv)

})()
