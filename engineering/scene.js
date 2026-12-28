return (()=>{
const moving=true,opening=null,civil=false,selected=null,padHits=[]
let cv,ctx,W,H,S,project,playing=false,cut=false,limit=5,cy=2,walk=false,eye=0
/* RASTER */
const {make,transform,rotated}=mhftLift
const pads=foundationData.flatMap(r=>(r.i===13?[52,62]:[r.x/1000]).map(px=>({i:r.i,x:px,y:r.y/1000,geo:transform(make(()=>box(0,-.6,0,r.w,.62,r.h,0x91a8af)),rotated(0,0,r.angle*Math.PI/180))})))
const frames=make(()=>{for(const z of [0,45,85]){box(63,18,z,120,.38,.3,0x506d7d);for(let x=8;x<125;x+=16)box(x,0,z,.27,18,.27,0x7d94a1)}})
const base=yard.all.filter(o=>![5,15].includes(o.i))
wheelPress.assembled.forEach((geo,g)=>base.push({geo,g,i:5,x:74.5,y:17.21}))
base.push({i:15,g:0,x:57,y:72,geo:mhftLift.seat})
let options={},angle=.36,elev=.68,zoom=1,dx=0,dy=0,points=[],center,cs,observer,cb,walkPos=[74,33],heading=0
const shade=new WeakMap()
function color(geo,col){
 if(!col)return geo
 if(!shade.has(geo))shade.set(geo,{})
 const dict=shade.get(geo)
 if(!dict[col]){
 const copy=geo.slice(),num=parseInt(col.slice(1),16)
 for(let j=0;j<copy.length;j+=stride){copy[j+3]=(num>>16)/255;copy[j+4]=((num>>8)&255)/255;copy[j+5]=(num&255)/255}
 dict[col]=copy
 }
 return dict[col]
}
function draw(){
 if(!cv?.isConnected)return
 const o=options,l=o.lift,sel=foundationData[o.id-1]
 W=cv.clientWidth;H=cv.clientHeight
 if(!W||!H)return
 const r=Math.min(2,devicePixelRatio)
 if(cv.width!==Math.round(W*r)||cv.height!==Math.round(H*r)){cv.width=W*r;cv.height=H*r}
 ctx.setTransform(r,0,0,r,0,0);ctx.clearRect(0,0,W,H)
 cut=!!o.cut;limit=Number(o.level);walk=!!o.walk
 const focus=o.focus||o.explode
 let [x,z]=center=l||focus?[sel.x/1000,sel.y/1000]:[66,o.line===1?21:o.line===2?65:41]
 if(walk){[x,z]=walkPos;center=walkPos}
 cy=walk?1.65:l?Math.max(9,...(o.plan==="C"?o.trial.map(t=>t[0]*.4):[])):focus?5:2
 const a=walk?heading:angle,e=walk?0:elev,c=Math.cos(a),s=Math.sin(a),m=Math.sin(e),v=Math.cos(e)
 cs=[c,s,m,v]
 const breadth=l?43:focus?(sel.i===13?35:26):137,span=l?41:focus?25:o.line?56:99
 S=walk?Math.min(W,H)*.87:zoom*Math.min((W-24)/(breadth*Math.abs(c)+span*Math.abs(s)),(H-40)/(m*(breadth*Math.abs(s)+span*Math.abs(c))+v*(l?Math.max(27,cy*2.65):focus?25:19)))
 project=(X,Z,Y=0)=>{let u=X-x,q=Z-z,F=u*s+q*c
 if(walk)return [W/2+S*(u*c-q*s)/(-F),H*.57-S*(Y-cy)/(-F)]
 return [W/2+dx+S*(u*c-q*s),H/2+dy+S*(m*F-v*(Y-cy))]}
 function line(ps,stroke='#9eb8c2',fill=null,w=1,dash=[]){
 if(walk)return
 ctx.beginPath();ps.forEach(([x,z,y],j)=>{const p=project(x,z,y);j?ctx.lineTo(...p):ctx.moveTo(...p)})
 ctx.setLineDash(dash);ctx.strokeStyle=stroke;ctx.lineWidth=w
 if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}ctx.stroke();ctx.setLineDash([])
 }
 const sq=(x,z,w,h)=>[[x-w,z-h],[x+w,z-h],[x+w,z+h],[x-w,z+h],[x-w,z-h]]
 if(!walk){
 line(sq(65,42.5,64,42.5),'#9db8bd','#e2eceb')
 if(o.grid!==false){for(let i=8;i<=21;i++){const k=8*(i-8)+4*Math.max(0,Math.min(i-16,4));line([[k,0],[k,85]],'#a3b9be',null,.8,[5,4])}
 for(const k of [0,9,18,27,36,45,53,61,69,77,85])line([[0,k],[129,k]],'#9db7be',null,.9,[5,4])
 for(const k of [17.21,72])line([[0,k],[129,k]],'#0b8194',null,1.5,[14,4,2,4])}
 }else{ctx.fillStyle='#d8e4e4';ctx.fillRect(0,H*.57,W,H)}
 const allowed=i=>(!o.line||foundationData[i-1].b===o.line-1)&&(!o.isolate||i===o.id)
 let data=o.pads===false?[]:pads.filter(p=>allowed(p.i)),readings=[]
 if(o.structure)data.push({x:0,y:0,geo:frames})
 if(o.machines!==false)for(const obj of base){
 if(!allowed(obj.i)||l&&obj.i===o.id||o.off?.includes(obj.i))continue
 const alt=o.explode&&o.id===obj.i?obj.g*(obj.i===5?.32:1.25):0
 data.push({...obj,alt,geo:color(obj.geo,o.colors?.[obj.i])})
 }
 if(l){
 const wheel=sel.i===5,mod=wheel?wheelPress:mhftLift
 const rigs=wheel?mod.rigs.slice(1):mod.cranes
 const trial=o.plan==='C'
 for(const [j,b] of rigs.entries()){
 b.z=wheel?9:j?-3.37:4.90
 b.length=trial?o.trial[j][0]:0
 b.spread=trial?o.trial[j][1]:6.76
 }
 mod.setup(o.plan==='B')
 for(const [j,b] of rigs.entries())if(trial){[b.x,b.z]=o.coords[j];mhftLift.carrier(b)}
 const f=wheel?mod.frame(o.step+o.time*.999):mod.sample(o.time)
 const add=geo=>data.push({i:sel.i,x,y:z,geo})
 if(wheel)f.items.forEach(add);else [mod.well,mod.fill,f.frame].forEach(add)
 f.equipment.forEach(add)
 const active=!wheel||f.picks.length>0
 if(wheel)readings.push(active?(mod.rigs[0].limit?'HOLD · EOT travel exceeded':'WL03 · Y '+(17.21+mod.rigs[0].z).toFixed(2)+' m'):'No crane pick in this pose')
 if(active)for(const [j,b] of rigs.entries()){
 const span=b.spread/2+1.05,X=x+b.x,Z=z+b.z,foot=sq(0,0,span,5.23).map(([u,q])=>{let [i,,k]=b.local(u,0,q);return [x+i,z+k]})
 line(foot,b.tone,b.tone+'30',2)
 const hit=pads.filter(p=>p.i!==sel.i&&Math.abs(p.x-X)<Math.abs(Math.cos(b.yaw))*span+Math.abs(Math.sin(b.yaw))*5.23+foundationData[p.i-1].w/2&&Math.abs(p.y-Z)<Math.abs(Math.sin(b.yaw))*span+Math.abs(Math.cos(b.yaw))*5.23+foundationData[p.i-1].h/2)
 for(const p of hit)line(sq(p.x,p.y,foundationData[p.i-1].w/2,foundationData[p.i-1].h/2),'#bc3e24','#e64b3640',2)
 if(o.zone)line(Array.from({length:65},(_,i)=>[X+o.zone*Math.cos(i*Math.PI/32),Z+o.zone*Math.sin(i*Math.PI/32)]),'#c84624',null,1.6,[6,4])
 const point=(wheel?f.picks:f.attachments)[wheel?1:j]
 line([[X,Z],[x+point[0],z+point[2]]],b.tone,null,2,[4,3])
 const boom=Math.hypot(b.r+.89,b.high-3.14)
 readings.push((wheel?'100 t':b.rating+' t')+' · R '+b.r.toFixed(2)+' m · boom ≈ '+boom.toFixed(1)+' m · '+Math.round(Math.atan2(b.high-3.14,b.r+.89)*180/Math.PI)+'°'+(b.unmatched?' · trial cannot match pose, showing default':'')+(hit.length?' · check pad '+hit.map(p=>p.i).join(', '):''))
 }
 if(o.route)line(o.route,'#0065ca',null,3,[6,3])
 }
 const markers=(o.markers||[]).filter(p=>allowed(p[3])&&!o.off?.includes(p[3]))
 if(markers.length)for(const p of markers)line(sq(p[0],p[1],2,2),'#c54226',null,3)
 if(o.opacity!=null)ctx.globalAlpha=o.opacity
 paintStations(data,c,s,m,v);ctx.globalAlpha=1
 const label=(p,str,col)=>{
 const [u,q]=project(...p)
 if(!Number.isFinite(u)||u<10||u>W-10||q<10||q>H-10)return
 ctx.font='600 11px Segoe UI';ctx.textAlign='center';const w=ctx.measureText(str).width+10
 ctx.fillStyle=col;ctx.fillRect(u-w/2,q-10,w,19);ctx.fillStyle='white';ctx.fillText(str,u,q+3)
 }
 if(!walk&&!l&&!focus&&o.labels!==false&&(o.pads!==false||o.machines!==false))for(const p of foundationData)if(allowed(p.i)&&!o.off?.includes(p.i))label([p.x/1000,p.y/1000,5],p.no,p.i===o.id?'#a44120':'#124454')
 if(markers.length&&!walk)for(const p of markers)label([p[0],p[1],8],'! '+p[2],'#ae381d')
 if(o.measure&&points.length&&!walk){
 const [a,b]=points;line(points,'#b23b1e',null,2);label(a,'A','#963819')
 if(b){label(b,'B','#963819');const ds=a.map((n,i)=>b[i]-n)
 readings.push('3D ≈ '+Math.hypot(...ds).toFixed(2)+' m · ΔX '+ds[0].toFixed(2)+' · ΔY '+ds[1].toFixed(2)+' · ΔZ '+ds[2].toFixed(2)+' m')}
 else readings.push('Select point B')
 }
 cb.info(readings)
}
function mount(canvas,opt,callbacks){
 observer?.disconnect();cv=canvas;ctx=cv.getContext('2d');options=opt;cb=callbacks
 points=[];angle=.36;elev=.68;dx=dy=0;zoom=1;walkPos=[74,33];heading=0
 let press=null
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);press=[e.offsetX,e.offsetY,angle,elev,dx,dy,heading]}
 cv.onpointermove=e=>{
 if(!press)return
 const X=e.offsetX-press[0],Y=e.offsetY-press[1]
 if(walk)heading=press[6]+X*.01
 else if(e.shiftKey){dx=press[4]+X;dy=press[5]+Y}
 else {angle=press[2]+X*.008;elev=Math.max(.05,Math.min(Math.PI/2,press[3]+Y*.008))}
 draw()
 }
 cv.onpointercancel=()=>press=null
 cv.onpointerup=e=>{
 const p=press;press=null
 if(!p||walk||Math.hypot(e.offsetX-p[0],e.offsetY-p[1])>5)return
 const index=Math.floor(e.offsetY*ratio)*surface.width+Math.floor(e.offsetX*ratio)
 if(opt.measure||opt.track){
 const [c,s,m,v]=cs,u=(e.offsetX-W/2-dx)/S,h=(e.offsetY-H/2-dy)/S
 const d=Number.isFinite(depth[index])&&!opt.track?depth[index]-v*(center[0]*s+center[1]*c)-cy*m:(h-cy*v)*v/m-cy*m
 const q=h*m+d*v,pt=[center[0]+u*c+q*s,center[1]-u*s+q*c,cy-h*v+d*m]
 if(opt.track){opt.route.push(pt);cb.route(opt.route)}
 else{if(points.length===2)points=[];points.push(pt)}
 draw()
 }else if(ids[index])cb.pick(ids[index])
 }
 cv.onwheel=e=>{e.preventDefault();move(e.deltaY<0?'+':'−')}
 cv.onkeydown=e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','f'].includes(e.key)){e.preventDefault();move(e.key)}}
 observer=new ResizeObserver(draw);observer.observe(cv);draw()
}
function move(key){
 if(key==='Fit'||key==='f'){dx=dy=0;zoom=1;angle=.36;elev=.68;options.walk=false}
 if(key==='Plan'){angle=0;elev=Math.PI/2;options.walk=false}
 if(key==='Side'){angle=0;elev=.08;options.walk=false}
 if(key==='+'||key==='−'||key==='-')zoom=Math.min(7,Math.max(.3,zoom*(key==='+'?1.2:1/1.2)))
 if(key==='Walk'){options.walk=!options.walk;const r=foundationData[options.id-1];walkPos=[r.x/1000,r.y/1000+13];heading=0}
 if(key.startsWith('Arrow')){
 const a=key==='ArrowLeft'?-1:key==='ArrowRight'?1:0,b=key==='ArrowUp'?1:key==='ArrowDown'?-1:0
 if(options.walk){heading+=.18*a;walkPos[0]-=Math.sin(heading)*b;walkPos[1]-=Math.cos(heading)*b}
 else{angle+=a*.13;elev=Math.min(Math.PI/2,Math.max(.05,elev+b*.1))}
 }
 draw()
}
return {mount,move,draw,dispose(){observer?.disconnect();cv=null},rows:foundationData,meta:MACHINES_17,stages:wheelPress.stages.map(s=>s.label),parts:i=>i===5?wheelPress.stages.map(s=>s.label):i===15?['Monoblock with slide fitted']:base.filter(p=>p.i===i).map(p=>p.title)}


})()