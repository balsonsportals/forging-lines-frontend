// Timeline positions are normalized animation beats, not engineering coordinates or durations.
const pressParts=['Bed & bolster','Left upright','Right upright','Ram assembly','Crown']
const modules=[
 ['Saw A','Saw B'],['Buffer frame','Gripper carriage'],['Portal frame','Twin carriages'],['Wash enclosure'],
 pressParts,['Reservoir skid','Distribution skid'],['Roller base','Roll stand','Upper crossbeam'],pressParts,
 ['Die cart'],['Marking frame','Stamp head'],['Inspection nest','Scanner bridge'],['Bar saw'],
 ['Manipulator 1','Manipulator 2','Manipulator 3'],['Wash enclosure'],[...pressParts,'Hydraulic unit'],['Axle marker'],['Transfer table']
]
const jobKeys=[[],[5,7,8,15],[1,4,9,12,14,17],[2,3,6,13],[10,11,16]]
function jobsAt(k,l=line){
 return jobKeys[k-1].filter(i=>!l||machines[i-1].lineId===l).flatMap(i=>modules[i-1].map((title,g)=>{
 const m=machines[i-1],x=i===13?armCenters[g]:m.x
 const code=m.lineId===1?(x<-8?'WL01':x>14?'WL02':'WL03'):(x>2?'AL02':'AL01')
 return {id:i,g,title,code,m,x}
 }))
}
const liftLists=[0,1,2].map(l=>[1,2,3,4,5].map(k=>jobsAt(k,l)))
function cue(){
 const k=stage(),list=liftLists[line][k-1],n=list.length
 if(mode||!n||time>=500)return null
 const cursor=(time/100-k+1)*n,index=Math.min(n-1,Math.max(0,Math.floor(cursor+1e-8)))
 const u=reduce.matches||!craneLayer?1:clamp(cursor-index)
 const phase=u<.16?'Approach':u<.29?'Lower hook':u<.47?'Lift':u<.7?'Transfer':u<.86?'Place':u<.91?'Release':'Clear'
 return {...list[index],index,n,u,phase,list}
}
function statusOf(m,g,c){
 if(mode||m.stage<stage()||!c||focusId)return 1
 const pos=c.list.findIndex(j=>j.id===m.id&&j.g===(g===99?modules[m.id-1].length-1:g))
 if(g===99&&pos===c.index)return c.u>=.86?1:-1
 return Math.sign(c.index-pos)
}
function splitParts(m,start){
 const pieces=[]
 for(let i=0;i<segments.length;i++){
 const [from,g]=segments[i],end=segments[i+1]?.[0]??mesh.length/stride
 if(end<=from)continue
 const item=pieces[g]??={m,g,ranges:[],min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]}
 item.ranges.push([from,end-from])
 for(let j=from*stride;j<end*stride;j+=stride){
 let x=mesh[j],z=mesh[j+2]
 if(m.id===15){
 const dx=x-m.x,dz=z-m.z
 x=m.x+.64279*dx+.76604*dz;z=m.z-.76604*dx+.64279*dz
 }
 if(m.id===13){
 x=armCenters[g]+(g===2?-1:1)*(x-m.x+2.35-2.1*g)
 if(g===2)z=2*m.z-z
 }
 const v=[x,mesh[j+1],z]
 for(let a=0;a<3;a++){item.min[a]=Math.min(item.min[a],v[a]);item.max[a]=Math.max(item.max[a],v[a])}
 // Sample actual transformed surface vertices for the drawn tether endpoints.
 if(!mode&&m.stage===stage()&&j%(stride*3)===0)(item.surface??=[]).push(v)
 }
 }
 return pieces.filter(Boolean)
}
const railH=15
const mixAt=(from,to,t)=>from+(to-from)*t
function pose(c,item){
 const {min,max}=item,u=c.u,b=bridges.find(b=>b.code===c.code)
 const dstX=(min[0]+max[0])/2,dstZ=(min[2]+max[2])/2
 const side=b.line===1?-1:1
 const srcZ=side*16.5,srcX=({WL01:-15,WL03:3.5,WL02:20,AL01:-8,AL02:11})[b.code]
 const f=(a,b)=>smooth((u-a)/(b-a))
 const height=max[1]-min[1],base=.24
 const rise=Math.max(min[1]+1.6,c.g===3?7.9:c.g===4?8.05:c.id===9?9.4:c.id===6?2.7:c.id===15&&c.g===5?10:3.1)
 const peak=Math.min(railH-2.8-height,rise)
 const bottom=base+(peak-base)*f(.29,.47)+(min[1]-peak)*f(.7,.86)
 const px=mixAt(srcX,dstX,f(.47,.61)),pz=mixAt(srcZ,dstZ,f(.57,.7))
 const x=mixAt(mixAt(b.x,px,f(0,.16)),b.x,f(.91,1))
 const z=mixAt(mixAt(side*10,pz,f(0,.16)),side*10,f(.91,1))
 const top=bottom+height
 const hook=mixAt(railH-1.25,top+1.21,f(.16,.29)*(1-f(.86,.91)))
 if(!item.ties&&item.surface?.length){
 item.ties=[-1,1].flatMap(a=>[-1,1].map(d=>{
 const X=dstX+a*(max[0]-min[0])*.32,Z=dstZ+d*(max[2]-min[2])*.28
 let best=Infinity,tie
 for(const v of item.surface){
 const cost=(X-v[0])**2+(Z-v[2])**2+.54*(max[1]-v[1])**2
 if(cost<best){best=cost;tie=v}
 }
 return [a,d,tie]
 }))
 }
 return {x,z,px,pz,top,hook,dx:px-dstX,dy:bottom-min[1],dz:pz-dstZ,dstX,dstZ,srcZ,srcX,min,max,ties:item.ties||[]}
}
function drawRunway(l){
 if(!craneLayer)return
 const s=l===1?-1:1
 ox=oz=0;id=0;part=0
 box(0,-.19,s*16.5,53,.19,6.94,0xa6b0af)
 for(let x=-25;x<=25;x+=2)box(x,.005,s*13.42,1.22,.02,.075,gold)
 for(let z of [s*1.12,s*19.78]){
 for(let x of [-25.9,-13.2,0,13.2,25.9]){
 box(x,0,z,.24,railH-.4,.29,base)
 box(x,0,z,.67,.31,.67,steel)
 for(let d of [-1,1])if(Math.abs(x+d)<26)beam(x,railH-1.6,x+d*1.25,railH-.32,z,.105,.11,base)
 }
 box(0,railH-.39,z,52.5,.26,.27,base)
 box(0,railH-.13,z,52.5,.11,.15,steel)
 }
}
function sling(x,y,z,X,Y,Z){
 const start=mesh.length,dx=X-x,dz=Z-z,L=Math.hypot(dx,dz)||1
 beam(0,y,L,Y,0,.057,.057,0x6e4822)
 for(let j=start;j<mesh.length;j+=stride){
 const a=mesh[j],b=mesh[j+2]
 mesh[j]=x+(a*dx-b*dz)/L;mesh[j+2]=z+(a*dz+b*dx)/L
 }
}
function drawBridge(b,q){
 const s=b.line===1?-1:1,x=q?.x??b.x,z=q?.z??s*10,h=railH,w=b.code==='WL03'?.97:.65
 for(let a of [-1,1]){
 box(x+a*w,h,s*10.45,.39,.63,18.96,gold)
 box(x+a*w,h+.63,s*10.45,.29,.09,18.96,steel)
 box(x+a*w,h+.06,s*10.45,.42,.085,18.96,0xac5b13)
 box(x,h-.05,s*(10.45+a*9.33),2*w+.87,.39,.52,base)
 }
 for(let i=2;i<20;i+=3)box(x,h+.27,s*i,w*2,.18,.17,base)
 box(x,h+.72,z,2*w+.52,.41,1.72,q?teal:base)
 cyl(x-.58,h+1.14,z,.31,1.16,steel,1,12)
 const hook=q?.hook??h-1.25
 for(let a of [-1,1])cyl(x+.14*a,hook+.25,z,.032,h+.48-hook,dark,0,6)
 box(x,hook+.12,z,.49,.48,.34,gold)
 cyl(x,hook,z-.11,.18,.22,base,2,12,.09)
 if(!q)return
 const {min,max,srcX,srcZ,top}=q
 const width=max[0]-min[0],depth=max[2]-min[2]
 for(let a of [-1,1]){
 box(srcX,.025,srcZ+a*depth*.33,width+.18,.215,.24,0x815b35)
 box(srcX,.014,srcZ+a*(depth*.5+.13),width+.37,.016,.068,gold)
 }
 if(liveCue.u>=.29&&liveCue.u<=.86){
 const dx=Math.min(width*.36,1.65),dz=Math.min(depth*.3,.85)
 box(x,top+.23,z,dx*2+.19,.14,.16,0xe89923)
 for(let a of [-1,1]){
 sling(x,hook,z,x+a*dx,top+.31,z)
 box(x+a*dx,top+.19,z,.12,.12,dz*2,base)
 for(const [side,d,v] of q.ties)if(side===a)sling(x+a*dx,top+.24,z+d*dz,v[0]+q.dx,v[1]+q.dy,v[2]+q.dz)
 }
 }
}
let liveCue=null,loadPose=null,craneVertices=0
function updateRig(){
 liveCue=cue()
 const moving=liveCue&&batches.find(b=>b.m.id===liveCue.id&&b.g===liveCue.g)
 loadPose=moving&&!focusId?pose(liveCue,moving):null
 craneVertices=0
 if(!craneLayer||focusId)return
 mesh=[];ox=oz=0;id=0;part=0
 for(const b of bridges)if(linesShown().includes(b.line))drawBridge(b,b.code===liveCue?.code?loadPose:null)
 craneVertices=mesh.length/stride
 gl.bufferSubData(gl.ARRAY_BUFFER,vertices*stride*4,new Float32Array(mesh))
 mesh=[]
}

