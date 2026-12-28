// Frame, well and two symbolic carriers shared by the axle layout and lift detail.
const mhftLift=(()=>{
const PI=Math.PI,cos=Math.cos,sin=Math.sin,sea='#006e69',rust='#a14b0c'
let t=0
const lim=x=>Math.min(1,Math.max(0,x))
function smooth(a,b){const f=lim((t-a)/(b-a));return f*f*(3-2*f)}
const make=fn=>{mesh=[];ox=oz=id=part=armGroup=0;fn();const geo=new Float32Array(mesh);mesh=[];return geo}
function transform(geo,fn){
 const out=new Float32Array(geo)
 for(let j=0;j<geo.length;j+=stride)for(const off of [0,8]){
 const k=j+off,p=fn(geo[k],geo[k+1],geo[k+2],off)
 out[k]=p[0];out[k+1]=p[1];out[k+2]=p[2]
 }
 return out
}
function rotated(x,z,r,y=0){const c=cos(r),s=sin(r);return (a,b,d,n)=>[a*c-d*s+(n?0:x),b+(n?0:y),a*s+d*c+(n?0:z)]}
function link(a,b,w,d,color){
 const [x,y,z]=a,X=b[0]-x,Y=b[1]-y,Z=b[2]-z,L=Math.hypot(X,Y,Z),h=Math.hypot(X,Z),c=h?X/h:1,s=h?Z/h:0
 if(L<.001)return
 const start=mesh.length;box(0,0,0,w,L,d,color)
 for(let j=start;j<mesh.length;j+=stride)for(const k of [j,j+8]){
 const u=mesh[k],v=mesh[k+1],r=mesh[k+2],q=(u*Y+v*h)/L
 mesh[k]=q*c-r*s+(j===k?x:0);mesh[k+1]=(v*Y-u*h)/L+(j===k?y:0);mesh[k+2]=q*s+r*c+(j===k?z:0)
 }
}
const body=make(()=>{
 const shell=0x536882
 box(0,0,0,4.55,1.84,2.5,shell);box(0,1.84,0,4.55,.22,2.5,base)
 box(0,8.08,0,4.55,2.08,2.5,shell);box(0,10.16,0,4.57,.13,2.53,steel)
 for(let a of [-1,1]){
 box(a*1.8,1.8,0,.95,6.31,2.5,shell)
 box(a*1.36,2.07,0,.13,5.99,2.5,steel)
 box(a*2.18,0,0,.8,.38,2.53,base)
 for(let z of [-.99,.99]){
 beam(a*2.44,.24,a*2.12,1.38,z,.19,.32,shell)
 cyl(a*1.86,10.29,z,.11,.12,dark,0,8)
 box(a*1.27,3.4,z,.08,4.5,.13,dark)
 }
 for(let j=0;j<4;j++)box(a*2.28,3+j*1.27,0,.06,.63,1.1,base)
 cyl(a*1.13,5.72,1.05,.09,2.36,steel)
 box(a*1.19,5.41,1.05,.26,.34,.29,base)
 for(const y of [1.63,2.35,7.95,8.46,9.82])cyl(a*1.86,y,1.24,.065,.07,steel,2,8)
 }
 cyl(0,7.21,0,.71,.87,steel);cyl(0,10.29,0,.76,.16,base)
 box(0,5.65,0,2.45,1.64,2.04,0xe9aa29);box(0,5.51,0,2.32,.16,1.97,dark)
 for(let x of [-1.16,1.16])box(x,5.64,0,.16,1.66,2.1,steel)
})
const pitRot=-41*PI/180
const well=transform(make(()=>{
 box(0,-3.2,0,6,.2,4.3,0x29434e)
 for(let a of [-1,1]){
 box(a*2.95,-3,0,.18,3,4.25,0x738e96)
 box(0,-3,a*2.04,5.86,3,.18,0x91a4a6)
 box(a*2.34,-3,0,1.1,1.28,3.95,0x586e78)
 box(a*2.95,0,0,.24,.05,4.35,gold)
 box(0,0,a*2.04,5.95,.05,.23,gold)
 }
}),rotated(0,0,pitRot))
const cranes=[{x:-5.98,z:4.90,yaw:-38*PI/180,col:0xe89e20,tone:rust,name:'A',rating:350},{x:8.38,z:-3.37,yaw:0,col:0x128d86,tone:sea,name:'B',rating:200}]
const fill=make(()=>{
 for(const x of [-5,5]){
 box(x,-.2,0,3,.2,3,0xd8b77a)
 for(let k=-1.4;k<1.45;k+=.2)box(x+k,0,0,.025,.005,3,0x99753d)
 }
})
function setup(b){
 cranes[0].x=b?-8.48:-5.98
 cranes[1].x=b?10.88:8.38
 for(const a of cranes)carrier(a)
}
setup(false)
function carrier(a){
 const {col}=a,x=0,z=0
 a.plates=[];a.local=rotated(a.x,a.z,a.yaw);a.base=transform(make(()=>{
 box(x,.76,z,2.65,.61,8.7,dark);box(x,1.37,z,2.76,.29,8.85,col)
 for(let s of [-1,1]){
 for(let k of a.rating===350?[-3.65,-2.45,-1.25,-.05,1.15,2.35]:[-3.48,-2.27,-1.06,1.2,2.41]){
 cyl(x+s*1.36-.23,.63,z+k,.56,.46,0x172e37,1,18)
 cyl(x+s*1.61-.045,.63,z+k,.34,.09,steel,1,14)
 cyl(x+s*1.67-.04,.63,z+k,.16,.08,base,1,12)
 }
 for(let q of [-1,1]){
 const X=x+3.38*s,Z=z+q*3.37
 a.plates.push(a.local(X,0,Z))
 // Symbolic plan size only. Supplied thickness in metres.
 if(!a.wheel){box(X,0,Z,1.44,.05,1.44,0x476d8c)
 box(X,.05,Z,1.16,.08,1.16,0x273e50)
 for(let side of [-1,1]){
 box(X+.68*side,.05,Z,.055,.005,1.4,0x88caef)
 box(X,.05,Z+.68*side,1.4,.005,.055,0x88caef)
 }
 }if(a.wheel)box(X,0,Z,1,.13,1,0x546876)
 cyl(X,.13,Z,.37,.15,dark)
 cyl(X,.28,Z,.12,1,steel);cyl(X,.87,Z,.22,.84,col)
 box(x+s*1.72,1.09,Z,3.4,.32,.37,base)
 box(x+s*.98,1.02,Z,1.96,.49,.5,col)
 for(let k of [2.25,2.65,3.05])box(x+s*k,1.1,Z,.16,.32,.39,gold)
 }
 }
 box(x,1.4,z+3.52,2.65,1.35,1.7,col)
 box(x,1.89,z+4.39,2.43,.71,.06,0x294a5c)
 box(x,1.88,z+3.52,2.68,.75,1.34,0x34586c)
 box(x,2.75,z+3.52,2.74,.09,1.82,white)
 for(let d of [-1,1])box(x+d*.94,1.14,z+4.38,.48,.18,.08,white)
 cyl(x,1.65,z,1.32,.29,base,0,28)
 }),a.local)
}
function crane(a,point){
 const {x,z,col}=a,ang=Math.atan2(point[2]-z,point[0]-x),reach=Math.hypot(point[0]-x,point[2]-z)
 a.angle=ang;a.r=reach
 const high=a.wheel?Math.max(20,point[1]+4):17.5+(a.name==='A'?1.4:0)+smooth(.04,.56)*1.1
 const upper=make(()=>{
 box(0,1.96,0,3.6,.58,2.54,col)
 for(let j=0;j<(a.rating===350?5:3);j++)box(-1.85,2.06+j*.34,0,1.04,.32,2.82,j===3?col:base)
 box(.81,2.45,1,1.6,1.64,1.04,col);box(.85,3.01,1,1.6,.9,1.08,0x284858);box(.81,4.07,1,1.72,.095,1.14,white)
 cyl(-.89,3.14,-.87,.51,1.68,base,2)
 const at=f=>[-.89+(reach+.89)*f,3.14+(high-3.14)*f,0]
 for(let j=0;j<4;j++){
 const u=j*.25,w=(a.rating===350?1.22:1.01)-.174*j
 link(at(u),at(u+.25),w,w,j===0?col:j===1?0x647984:j===2?0x8ea2ac:0xb9c6cc)
 link(at(u+.226),at(u+.25),w+.14,w+.11,dark)
 }
 for(let s of [-1,1]){
 const b=at(.38);b[2]=s*.42
 link([1.39,2.53,s*.42],b,.17,.18,steel)
 link([1.39,2.53,s*.42],[(1.39+b[0])*.5,(2.53+b[1])*.5,s*.42],.29,.3,col)
 }
 cyl(reach,high,-.47,.39,.94,col,2)
 const hook=a.hold?high-1.4:point[1]+1.55+(a.wheel?0:smooth(.91,1)*(a.name==='A'?3:10.4))
 for(let d of [-.14,.14])link([reach,high,d],[reach,hook,d],.054,.055,dark)
 box(reach,hook-.18,0,.42,.58,.47,col)
 cyl(reach,hook-.22,-.18,.19,.36,base,2)
 if(!a.hold&&(a.wheel||t<=.91))link([reach,hook-.24,0],[reach,point[1],0],.078,.078,0x6b4c26)
 })
 return transform(upper,rotated(x,z,ang))
}

function sample(progress,showCranes=true){
 t=progress
 const rise=smooth(.12,.56),tilt=(1-rise)*PI/2,turn=-PI/2+(pitRot+PI/2)*smooth(.37,.72)
 const Y=1.36*sin(tilt)+2.6*smooth(0,.17)+.6*sin(tilt*2)-4.32*smooth(.75,.91)
 const Z=-5.8*(1-smooth(.56,.75))
 const point=(x,y,z,n=0)=>{
 const u=y*cos(tilt)+z*sin(tilt),q=z*cos(tilt)-y*sin(tilt)+(n?0:5.1*sin(tilt))
 return [x*cos(turn)-q*sin(turn),u+(n?0:Y),x*sin(turn)+q*cos(turn)+(n?0:Z)]
 }
 const attachments=[point(-1.85,10.28,1.17),point(2.32,1.87,1.33)]

 const frame=transform(body,point)
 const equipment=showCranes?cranes.flatMap((a,i)=>[a.base,crane(a,attachments[i])]):[]
 const stage=t<.12?0:t<.56?1:t<.75?2:t<.91?3:4
 return {frame,equipment,attachments,stage,deg:Math.round(90*rise)}
}
const seat=sample(1,false).frame
// 858052 plan symbol scaled from press to rotary centre, transverse tie from 710037124 D.
const rotary={x:-22.5,y:-12,r:8.3,geo:make(()=>{
 cyl(0,-.53,0,8.3,.55,0x929fa1,0,64)
 cyl(0,.02,0,7.85,.04,0xcbd0ca,0,64)
 cyl(0,.06,0,4.3,.025,0xa7b4b3,0,48)
 for(let i=0;i<24;i++){
 const a=i*PI/12
 for(let k=0;k<11;k++)cyl((4.3+k*.35)*cos(a),.085,(4.3+k*.35)*sin(a),.05,.014,0x687d80,0,5)
 }
})}
return {setup,carrier,crane,fill,rotary,well,cranes,pitRot,rotated,transform,make,sample,seat}
})()
