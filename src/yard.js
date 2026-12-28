'use strict'
// Drawing-local scene. Only the two identified pivots in group 13 are placed.
const yard=(()=>{
const cranes=[
 ['WL01',0,10,28],['WL03',0,57,76],['WL02',0,115,101],
 ['AL01',1,8,33],['AL02',1,85,68]
].map(([code,b,home,pick])=>({code,b,home,pick,z:b?65:22.5,span:b?38:43}))
const height=18
const clamp01=x=>Math.max(0,Math.min(1,x))
function assemble(m,e){
 mesh=[];part=armGroup=0;build({...m,x:0,z:0},false)
 const groups=modules[m.id-1].map(()=>[])
 segments.forEach(([start,group],i)=>{
 const end=segments[i+1]?.[0]??mesh.length/stride
 const dest=group===99?groups[groups.push([])-1]:groups[group]
 for(let k=start*stride;k<end*stride;k++)dest.push(mesh[k])
 })
 const theta=(e.angle+(m.id===1?90:0))*Math.PI/180,c=Math.cos(theta),s=Math.sin(theta)
 // Footprint fit is illustrative. Preserve the vertical stack of the source modules.
 const pieces=[]
 for(const [g,arr] of groups.entries()){
 if(m.id===13&&g===2)continue
 const geo=new Float32Array(arr)
 if(!geo.length)throw Error('Empty component '+m.id+'/'+g)
 const x=e.x/1000+(m.id===13?10*g:0),y=e.y/1000
 let sx=m.id===1?1.18:m.id===2?.95:m.id===3?1.34:Math.min(1,e.w/4.5)
 let sz=m.id===1?.88:Math.min(1,e.h/3.8)
 if(m.id===13){sx=sz=g?-.89:.89}
 const lo=[Infinity,Infinity,Infinity],hi=lo.map(()=>-Infinity)
 for(let j=0;j<geo.length;j+=stride){
 let u=geo[j],v=geo[j+2]
 if(m.id===13)u+=2.35-g*2.1
 geo[j]=x+u*sx*c-v*sz*s;geo[j+2]=y+u*sx*s+v*sz*c
 const nx=geo[j+8],nz=geo[j+10]
 geo[j+8]=(nx*c-nz*s)*Math.sign(sx);geo[j+10]=(nx*s+nz*c)*Math.sign(sz)
 for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],geo[j+k]);hi[k]=Math.max(hi[k],geo[j+k])}
 }
 const mid=lo.map((n,i)=>(n+hi[i])/2)
 const ties=[]
 for(let a of [-1,1])for(let b of [-1,1]){
 let score=Infinity,tie
 for(let j=0;j<geo.length;j+=stride){
 const cost=(geo[j]-mid[0]-a*(hi[0]-lo[0])*.3)**2+(geo[j+2]-mid[2]-b*(hi[2]-lo[2])*.3)**2+(geo[j+1]-hi[1])**2
 if(cost<score){score=cost;tie=[geo[j],geo[j+1],geo[j+2],a,b]}
 }
 ties.push(tie)
 }
 const crane=cranes[e.b?(x<50?3:4):x<45?0:x<92?1:2]
 pieces.push({i:m.id,b:e.b,g,title:modules[m.id-1][g]??(m.id===7?'Guard & console':g===modules[m.id-1].length?'Access ladder':'Console'),stage:m.stage,geo,lo,hi,mid,ties,crane,x:0,y:0})
 }
 mesh=[]
 return pieces
}
const pieces=foundationData.map((e,i)=>assemble(machines[i],e))
const all=jobKeys.flat().flatMap(i=>pieces[i-1])
function pose(job,u,previous,again=false){
 const {mid,lo,hi,crane:b}=job
 const smooth=(a,b)=>{let t=clamp01((u-a)/(b-a));return t*t*(3-2*t)}
 const pickup=b.b?54:37
 const h=hi[1]-lo[1],high=Math.min(height-h-2.7,Math.max(11.4,lo[1]+2))
 const bottom=.22+(high-.22)*smooth(.24,.42)+(lo[1]-high)*smooth(.66,.84)
 const px=mixAt(b.pick,mid[0],smooth(.42,.62)),pz=mixAt(pickup,mid[2],smooth(.45,.66))
 const dx=u>=.84?0:px-mid[0],dz=u>=.84?0:pz-mid[2],dy=u>=.84?0:bottom-lo[1]
 const depart=again?0:smooth(.92,1)
 const x=mixAt(mixAt(previous?.mid[0]??b.home,px,smooth(0,.12)),b.home,depart)
 const z=mixAt(mixAt(previous?.mid[2]??b.z,pz,smooth(0,.12)),b.z,depart)
 const hook=mixAt(height-1.4,bottom+h+1.55,smooth(.12,.24)*(1-smooth(.84,.92)))
 const phase=u<.12?'Approach':u<.24?'Lower hook':u<.42?'Lift':u<.66?'Transfer':u<.84?'Place':u<.92?'Release':again?'Clear':'Return'
 return {x,z,hook,px,pz,dx,dy,dz,bottom,top:bottom+h,phase,pickup}
}
function rig(b,job,q,u,rest){
 mesh=[];part=armGroup=ox=oz=id=0
 const x=q?.x??rest?.mid[0]??b.home,z=q?.z??rest?.mid[2]??b.z,h=height,hook=q?.hook??h-1.4
 for(const a of [-1,1]){
 box(x+a*.94,h,b.z,.52,.85,b.span+.5,gold)
 box(x+a*.94,h+.85,b.z,.35,.1,b.span+.5,steel)
 box(x,h-.18,b.z+a*b.span/2,3.6,.46,.85,base)
 for(let k=-1;k<=1;k++)box(x+k*.79,h+.12,b.z+a*b.span/2,.35,.35,.86,gold)
 cyl(x+.22*a,hook+.4,z,.066,h+.48-hook,dark,0,8)
 }
 for(let j=-15;j<=15;j+=5)box(x,h+.23,b.z+j,1.88,.22,.2,base)
 box(x,h+.94,z,2.84,.65,2.32,teal)
 cyl(x-.88,h+1.64,z,.42,1.76,steel,1,12)
 box(x,hook+.12,z,.85,.63,.55,gold)
 cyl(x,hook,z-.2,.32,.4,base,2,12,.16)
 if(q){
 const {lo,hi,ties}=job
 for(let a of [-1,1])box(b.pick,0,q.pickup+a*(hi[2]-lo[2])*.31,hi[0]-lo[0]+.45,.22,.29,0x845736)
 if(u>=.24&&u<=.84){
 const w=Math.min(2,(hi[0]-lo[0])*.34),d=Math.min(1.15,(hi[2]-lo[2])*.34)
 box(x,q.top+.34,z,2*w+.28,.19,.21,gold)
 for(const a of [-1,1]){
 sling(x,hook,z,x+a*w,q.top+.47,z)
 box(x+a*w,q.top+.32,z,.19,.21,d*2,base)
 }
 for(const [X,Y,Z,a,t] of ties)sling(x+a*w,q.top+.39,z+t*d,X+q.dx,Y+q.dy,Z+q.dz)
 }
 }
 return {x:0,y:0,geo:new Float32Array(mesh)}
}
return {all,cranes,height,pose,rig}
})()

