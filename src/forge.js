'use strict'
// Parallel example cycles. Positions are local visual paths, not surveyed travel limits.
const forge=(()=>{
 const cues=[
 [[1,'Feed bars'],[1,'Saw blanks'],[2,'Buffer transfer'],[2,'Stack blanks'],
 [4,'Hot stock in'],[4,'Descale'],[6,'Service dies'],[5,'Load press'],
 [5,'Upset blank'],[5,'Pierce centre'],[3,'Lift preform'],[3,'Transfer ring'],
 [7,'Roll ring'],[7,'Expand rim'],[9,'Index tooling'],[8,'Load die'],
 [8,'Dish wheel'],[10,'Transfer to stamp'],[10,'Stamp wheel'],[11,'Scan profile']],
 [[12,'Feed bar'],[12,'Cut to length'],[12,'Separate stock'],[12,'Stage billet'],
 [14,'Hot stock in'],[14,'Descale'],[16,'Transfer to stamp'],[16,'Stamp billet'],
 [13,'Charge billet'],[13,'Align jaws'],[15,'First reduction'],[15,'Index stock'],
 [15,'Draw section'],[15,'Form shoulders'],[13,'Release left grip'],[13,'Place on table'],
 [17,'Receive axle'],[17,'Advance beam'],[17,'Index axle'],[17,'Roll out']]
 ]
 const at=(b,t)=>cues[b][Math.min(19,Math.floor(t))]
 const clamp=x=>Math.max(0,Math.min(1,x))
 const mix=(x,y,u)=>x+(y-x)*u
 // Each periodic window owns a mechanism once per frame, even while two
 // manipulators on the same line serve different pieces. Time is in beats.
 const start=[0,0,0,0,3,6,4,10,14,12,15,15,0,0,1,7,2,10]
 const carriages=[5,9,13,15]
 function frame(t,mode,continuous=false){
 const result={points:[],parts:[],cues:[]}
 for(const b of [0,1]){
 if(mode&&mode!==b+1)continue
 const pitch=continuous?(b?10:5):20
 for(let slot=0;slot<20/pitch;slot++){
 const age=continuous?(t+slot*pitch)%20:t
 const owns=from=>!continuous||(age>=from&&age<from+pitch)
 const {points,parts,cues}=sample(age,b+1,owns)
 const point=points[0]
 point.age=age;point.slot=slot;point.code=(b?'A':'W')+(slot+1)
 result.points.push(point)
 result.cues.push(cues[0])
 result.parts.push(...parts)
 }
 }
 return result
 }
 function sample(t,mode,owns){
 const step=(a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
 const bell=(a,b,c,d)=>step(a,b)*(1-step(c,d))
 const wave=(a,d)=>bell(a,a+d*.42,a+d*.56,a+d)
 const saw=wave(.9,1.05),grip=wave(2.55,1.35)
 const upset=bell(8,8.23,8.59,8.96)*.22+.30*bell(8.23,8.55,8.59,8.96)
 const pierce=.52*bell(9,9.23,9.58,9.95)+.04*bell(9.23,9.52,9.58,9.95)
 const dish=.475*bell(16,16.24,16.58,16.96)+.185*bell(16.24,16.55,16.58,16.96)
 const roll=step(12.18,13.8),tool=bell(14,14.32,14.58,14.96)
 const stroke=[10,11,12,13].reduce((n,a)=>n+.38*bell(a,a+.17,a+.42,a+.68)+.165*bell(a+.17,a+.38,a+.42,a+.68),0)
 const feed=[10,11,12,13].reduce((n,a)=>n+step(a+.66,a+1),0)
 const hot=0xff761a,formed=mode===1?null:axleShape()
 const beamPhase=clamp(t-17)+clamp(t-18),u=beamPhase%1
 const rise=Math.min(1,u*5,(1-u)*5),advance=clamp((u-.2)/.6)
 const stepReturn=v=>clamp((v-.8)*5)
 const points=[],parts=[]
 const enabled=b=>!mode||mode===b+1
 const dynamic=new Set([1,2,3,5,6,7,8,9,10,12,13,15,16,17])
 for(const item of yard.all){
 if(!enabled(item.b)||!owns(start[item.i]))continue
 const i=item.i
 if(!dynamic.has(i)||[5,8,15].includes(i)&&item.g!==3||[2,3,10].includes(i)&&item.g!==1){parts.push(item);continue}
 const original=item.geo,geo=item.forgeGeo??=new Float32Array(original)
 geo.set(original)
 const e=foundationData[i-1],cx=e.x/1000,cz=e.y/1000
 const turn=(k,a,b,x,y,r)=>{
 const C=Math.cos(r),S=Math.sin(r),v=original[k+a]-x,w=original[k+b]-y
 geo[k+a]=x+v*C-w*S;geo[k+b]=y+v*S+w*C
 const nx=original[k+8+a],ny=original[k+8+b]
 geo[k+8+a]=nx*C-ny*S;geo[k+8+b]=nx*S+ny*C
 }
 for(let k=0;k<geo.length;k+=stride){
 const tag=original[k+7],y=original[k+1]
 if(tag===1)geo[k+1]-=i===5?upset+pierce:i===8?dish:stroke
 if(tag===4){
 const spin=step(.68,2.12)*Math.PI*12
 if(i===1)turn(k,2,1,cz+Math.sign(original[k+2]-cz)*1.12*1.18,1.7,spin)
 else turn(k,0,1,cx,2.23,spin)
 geo[k+1]+=.38*(1-saw)-.18*saw
 }
 if(i===2&&item.g===1){geo[k]+=(step(2.65,3.5)-step(4,4.85)-.5)*1.68; if(y<=4.51)geo[k+1]-=.37*(1-grip)}
 
 if(tag===32)geo[k+1]+=.16*Math.sin(24*t)*bell(6,6.2,6.7,7)
 if(tag===11||tag===12){
 const side=tag===11?1:-1
 turn(k,0,2,cx+side*1.44,cz,side*roll*8*Math.PI)
 geo[k]+=side*mix(.22,-.24+.256*roll,bell(12.08,12.21,13.77,13.91))
 }
 if(tag===6||tag===7){let side=tag===6?1:-1;turn(k,1,2,2.25+side*.59,cz,side*roll*10*Math.PI);geo[k+1]+=side*.19*(1-bell(12.06,12.21,13.77,13.92))}
 if(i===9&&tag!==31&&y>.16)geo[k+2]-=1.72*tool
 if(i===10&&item.g===1&&y<3)geo[k+1]-=.18*wave(18,.56)
 if(tag===33){geo[k]=cx;geo[k+1]=0;geo[k+2]=cz}
 if(tag===34)geo[k+1]+=.42-.18*wave(7,.85)
 if(i===13&&tag>=20){geo[k]=cx;geo[k+1]=0;geo[k+2]=cz}
 if(tag===8){geo[k+1]+=.24*rise;geo[k]+=advance*.95*(1-stepReturn(u))}
 }
 parts.push({...item,geo})
 }
 mesh=[];id=ox=oz=part=armGroup=0
 function travel(keys){
 let i=1
 while(i<keys.length-1&&t>keys[i][0])i++
 const a=keys[i-1],b=keys[i],u=t>=4&&t<=4.01?1:step(a[0],b[0])
 return a.slice(1).map((n,k)=>mix(n,b[k+1],u))
 }
 function cart(x,z,y,len,wide){
 box(x,.14,z,len,.22,wide,base)
 box(x,.36,z,.42,Math.max(.02,y-.52),.45,steel)
 box(x,y-.16,z,len,.16,wide,teal)
 for(let a of [-1,1])for(let b of [-1,1])cyl(x+a*len*.34,.16,z+b*wide*.44-.07,.16,.14,dark,2,10)
 }
 function jets(x,z){
 if(t<5||t>6)return
 const reach=bell(5,5.12,5.86,6)
 for(let i=-2;i<=2;i++)for(let k=-1;k<=1;k++)beam(x+i*.4,2.75,x+i*.4+k*.17,2.75-reach*(.85+.12*Math.sin(t*45+i)),z+k*.12,.038,.038,0x55cff3)
 }
 function bar(x,y,z,len,r,angle,col,spin=0,tilt=0){
 const start=mesh.length
 cyl(-len/2,0,0,r,len,col,1,24)
 box(0,r-.005,0,len*.94,.012,.034,0xffca68)
 const c=Math.cos(angle),s=Math.sin(angle)
 for(let j=start;j<mesh.length;j+=stride){
 for(const a of [0,8]){
 const l=mesh[j+a],h=mesh[j+a+1],u=l*Math.cos(tilt)-h*Math.sin(tilt),b=h*Math.cos(tilt)+l*Math.sin(tilt),d=mesh[j+a+2],v=b*Math.sin(spin)+d*Math.cos(spin)
 mesh[j+a]=(a?0:x)+u*c-v*s
 mesh[j+a+1]=(a?0:y)+b*Math.cos(spin)-d*Math.sin(spin)
 mesh[j+a+2]=(a?0:z)+u*s+v*c
 }
 }
 }
// Revolve a section around the wheel axis or the billet centreline.
 // The ordered contour includes the web, flanges and inside bore.
 function lathe(x,y,z,profile,wheel,angle,spin){
 const C=Math.cos(angle),S=Math.sin(angle),N=wheel?44:24
 const vec=(l,r,c,s)=>wheel?[r*c,l,r*s]:[l*C-r*s*S,r*c,l*S+r*s*C]
 const dirs=Array.from({length:N},(_,i)=>[Math.cos(spin+i*2*Math.PI/N),Math.sin(spin+i*2*Math.PI/N)])
 let prev
 for(let j=0;j<profile.length;j++){
 const [l,r,col]=profile[j]
 const ring=dirs.map(([c,s])=>{const p=vec(l,r,c,s);return [x+p[0],y+p[1],z+p[2]]})
 if(prev){
 const dl=l-profile[j-1][0],dr=r-profile[j-1][1],L=Math.hypot(dl,dr)
 if(L>1e-6)for(let k=0;k<N;k++){
 const q=(k+1)%N,[c,s]=dirs[k]
 const n=vec(-dr/L,dl/L,c,s)
 face(prev[k],prev[q],ring[q],ring[k],k===0?0xffba59:col,n)
 }
 }
 prev=ring
 }
 }
 function wheelShape(x,y,z){
 // Interpolate matching cross-section vertices through forming and rolling.
 const squash=step(8.23,8.55),pierced=step(9.23,9.52),dished=step(16.24,16.55)
 const blend=(a,b,c,d,e)=>mix(mix(mix(mix(a,b,squash),c,pierced),d,roll),e,dished)
 const R=blend(.51,.675,.72,.95,.955),B=blend(0,0,.165,.214,.224)
 const H=blend(.78,.48,.44,.337,.34)
 const web=blend(.78,.445,.386,.18,.25),under=blend(0,.012,.018,.06,.143)
 const hub=blend(.78,.48,.44,.345,.34)
 const paint=t<10?0xff8a23:t<16?0xff7316:0xeb5818
 const section=[
 [0,B,paint],[0,.32,paint],[under,Math.min(.46,R*.71),0xd64b13],[under,R*.79,paint],
 [.012,R*.88,0xd64b13],[.012,R-.032,paint],[.045,R,0xff9b29],
 [H-.098,R,paint],[H-.078,R+.026*roll,0xffac38],[H-.035,R+.026*roll,paint],
 [H,R-.02,0xffba43],[H,R*.86,paint],[web,R*.78,0xde4e0b],
 [web,Math.min(.434,R*.749),paint],[hub-.025,.37,0xff9a24],[hub,.335,0xffba47],
 [hub,B+.025,paint],[hub-.026,B,0xff9b2c],[.03,B,0xb7390a],[0,B,0xf55b10]]
 // Integral of the annular frusta, excluding the punched slug.
 const volume=frusta(section)
 const scale=(.199-.012*pierced)/volume
 for(const p of section)p[0]*=scale
 lathe(x,y,z,section,true,0,roll*8*Math.PI)
 return {R,H:H*scale,B,volume:frusta(section)}

 }
 function frusta(section){
 let total=0
 for(let j=1;j<section.length;j++){
 const [u,r]=section[j-1],[v,q]=section[j]
 total+=(v-u)*(r*r+r*q+q*q)/3
 }
 return total
 }
 function axleShape(){
 // Radius reductions occur on the loaded strokes. Preserve the volume
 // of each initial cylindrical slice by lengthening the reduced section.
 const hits=[10,11,12,13].map(a=>step(a+.17,a+.38))
 const profile=[[0,0,hot]]
 let end=0,last=.32
 for(let j=0;j<=32;j++){
 const f=j/32
 const pinch=(mid,range)=>clamp(1.42-Math.abs(f-mid)/range*1.42)
 const reduction=Math.max(...hits.map((p,i)=>p*pinch([.68,.56,.44,.32][i],.205)))
 const neck=Math.min(1,Math.min(f,1-f)/.055)
 const r=.32-.096*reduction-.057*(1-neck)*(f<.5?hits[3]:hits[0])
 if(j)end+=3.5/32*.32**2*3/(last*last+last*r+r*r)
 profile.push([end,r,reduction>.66?0xff831c:0xf15c10])
 last=r
 }
 profile.push([end,0,0xffb83f])
 for(const p of profile)p[0]-=end/2
 return {profile,len:end}
 }
 // Build a beam between two arbitrary points in world space.
 function link(a,b,w,d,col){
 const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
 const h=Math.hypot(dx,dz),L=Math.hypot(h,dy)
 if(L<.001)return
 const C=h?dx/h:1,S=h?dz/h:0
 const start=mesh.length
 box(0,0,0,w,L,d,col)
 for(let j=start;j<mesh.length;j+=stride)for(let off of [0,8]){
 const k=j+off,v=(mesh[k]*dy+mesh[k+1]*h)/L,b=(mesh[k+1]*dy-mesh[k]*h)/L,u=mesh[k+2]
 mesh[k]=(off?0:a[0])+v*C-u*S;mesh[k+1]=(off?0:a[1])+b;mesh[k+2]=(off?0:a[2])+v*S+u*C
 }
 }
 function tools(i,draw){
 const old=mesh;mesh=[];draw()
 parts.push({i,x:0,y:0,geo:new Float32Array(mesh)})
 mesh=old
 }
 function portal(x,y,z,R,H){
 // Illustrative extension of the portal track. A pair of independently
 // retracting fingers grips opposite sides, below the die face.
 const moves=[[6,7.94,65,74.5],[10,12,74.5,87.42],[14,15.95,87.42,97.5],[17,18,97.5,106.5],[18.55,19.24,106.5,106.5]]
 tools(3,()=>{
 const rail=22.58
 if(owns(0)){
 for(const a of [-1,1])box(86,5.94,rail+a*.41,46,.21,.15,blue)
 for(const X of [63.25,79,91.6,108.55]){
 box(X,0,rail+.88,.24,5.94,.3,blue);box(X,5.77,rail+.36,.38,.17,1.78,steel)
 }
 box(87.5,5.57,17.54,.35,.37,10.32,blue)
 }
 for(let j=0;j<4;j++){
 if(!owns(carriages[j]))continue
 const [a,b,left,right]=moves[j===3&&t>18.34?4:j]
 const parked=[67.8,78,92,103][j]
 const approach=j===3?bell(16.65,16.87,19.36,19.59):bell(a-.35,a-.13,b+.12,b+.35)
 const hold=bell(a-.08,a+.08,b-.075,b+.08)
 const inReach=bell(a-.25,a-.06,b+.065,b+.25)
 const X=mix(parked,Math.max(left,Math.min(right,x)),approach)
 const Y=mix(4.56,y+H*.49,inReach)
 const Z=mix(rail-1.42,z,inReach)
 const width=mix(.71,R,inReach)
 const jaw=width+.06+.21*(1-hold)
 if(hold>.02)points.at(-1).grip=hold>.98?1:0
 box(X,6.15,rail,1.29,.28,1.22,base)
 box(X,6.43,rail,.83,.24,.88,gold)
 for(const s of [-1,1]){
 cyl(X+s*.32,Y,rail,.08,6.15-Y,steel)
 cyl(X+s*.32,4.92,rail,.132,1.22,gold)
 }
 const front=Z+width+.24
 box(X,Y-.14,rail,1.04,.3,.51,base)
 box(X,Y-.088,(front+rail)/2,.32,.176,Math.abs(rail-front)+.12,steel)
 box(X,Y-.107,front,2*jaw+.18,.214,.21,gold)
 for(const s of [-1,1]){
 box(X+s*jaw,Y-.075,(Z+front)/2,.118,.15,front-Z+.18,base)
 box(X+s*jaw,Y-.115,Z,.125,.23,.33,steel)
 }
 }
 })
 }
 function manipulator(g,x,y,z,len,angle){
 const right=g===1,dir=right?1:-1
 if(!owns(right?8:5))return
 const A=right?9.7:6,B=right?16:13.94
 const carry=bell(A-.46,A-.08,B+.08,B+.44)
 const squeeze=bell(A-.09,A+.07,B-.075,B+.09)
 if(squeeze>.98)points.at(-1).grip=(points.at(-1).grip||0)+1
 const baseX=right?62:52
 const pivot=[baseX+dir*.347,3.54,72+dir*.445]
 const C=Math.cos(angle),S=Math.sin(angle)
 const X=mix(baseX-dir*.79,x+dir*(len/2-.17),carry)
 const Z=mix(72,z+dir*(len/2-.17)*S,carry)
 const Y=mix(2.12,y,carry)
 const gripX=X+carry*dir*(len/2-.17)*(C-1)
 const endProfile=formed.profile
 const distance=right?len/2-.17:-len/2+.17
 const j=Math.max(1,endProfile.findIndex(p=>p[0]>=distance))
 const [u,r]=endProfile[j-1],[v,q]=endProfile[j]
 const open=mix(.32,mix(r,q,clamp((distance-u)/(v-u||1))),carry)+.21*(1-squeeze)
 const head=[gripX+dir*.49*C,Y,Z+dir*.49*S]
 const elbow=[mix(pivot[0],head[0],.51),Math.max(Y+.63,3.4)+.42*carry,mix(pivot[2],head[2],.51)]
 tools(13,()=>{
 link(pivot,elbow,.35,.41,gold)
 link(elbow,head,.22,.3,steel)
 cyl(elbow[0],elbow[1],elbow[2]-.24,.23,.48,base,2)
 cyl(head[0],Y,head[2]-.22,.24,.44,blue,2)
 for(const s of [-1,1]){
 const jaw=[gripX-s*S*(open+.054),Y,Z+s*C*(open+.054)]
 const hinge=[head[0]-s*S*(open+.054),Y,head[2]+s*C*(open+.054)]
 link(head,hinge,.145,.15,gold)
 link(hinge,jaw,.155,.112,base)
 link([jaw[0]-.11*C,Y,jaw[2]-.11*S],[jaw[0]+.11*C,Y,jaw[2]+.11*S],.27,.114,steel)
 }
 })
 }

 const cold=0x778b96
 if(enabled(0)){
 const [x,z,y]=travel([[0,15.4,21.18,1.54],[1,17.06,21.18,1.54],[1.84,17.06,21.18,1.54],[2.6,29.16,22.5,2.48],[2.95,29.16,22.5,2.79],[3.5,30.84,22.5,2.79],[3.9,30.84,22.5,2.48],[4,30.84,22.5,2.48],[4.01,61.3,18.18,1.22],[5,65,18.18,1.22],[6.1,65,18.18,1.22],[6.3,65,18.18,1.42],[7,71,17.21,2.36],[7.69,74.5,17.21,2.36],[7.84,74.5,17.21,2.26],[10.09,74.5,17.21,2.26],[10.22,74.5,17.21,2.4],[10.35,77.8,17.21,2.32],[10.94,83.8,20.3,2.32],[11.53,87.42,20.3,2.08],[11.9,87.42,17.21,2.08],[14.1,87.42,17.21,2.08],[14.4,87.42,20.3,2.08],[14.97,93.7,20.3,2.26],[15.36,94.5,17.21,2.26],[15.68,97.5,17.21,2.36],[15.85,97.5,17.21,2.26],[17.08,97.5,17.21,2.26],[17.21,97.5,17.21,2.4],[17.55,102,16,2.4],[17.77,106.5,11.93,1.61],[17.92,106.5,11.93,1.49],[18.65,106.5,11.93,1.49],[18.86,106.5,16,1.75],[19.15,106.5,21,1.49],[20,106.5,21,1.49]])
 points.push({b:0,x,z,h:y,label:t<1.84?'BAR':t<4?'CUT BLANK':t<8.3?'HOT BLANK':t<9.4?'PREFORM':t<12?'PIERCED BLANK':t<16.4?'ROLLED RIM':'DISHED WHEEL'})
 const tilt=Math.PI*.5*step(2.24,2.6)
 for(let dz of [0,2.64]){
 if(owns(0))bar(Math.min(x,17.06)-1.61-1.66*step(4,5),1.54,21.18+dz,2.1,.32,0,cold)
 if(t<4){
 const second=dz>0&&t>2.6
 bar(second?29.16:x,second?2.48:y,second?23.3:z+dz*(1-.7*step(2.15,2.6)),1.1,.32,0,cold,0,tilt)
 }
 }
 if(t>1.9&&t<2.6)cart(x,z+1.32*(1-.7*step(2.15,2.6)),y-.32-.23*step(2.24,2.6),1.1,3.5)
 if(t<4)portal(65,1.22,18.18,.51,.78)
 if(t>=4){
 const {R,H,B,volume}=wheelShape(x,y,z)
 portal(x,y,z,R,H)
 if(t<4.73)cart(x,z,y,1.48,1.52)
 if(t>9.14&&t<9.91){
 const down=bell(9.14,9.52,9.59,9.91)
 cyl(x,3.26-.56*down-.42*down,z,.157,.43*down,steel,0,24)
 }
 points.at(-1).shape=[R,H,B];points.at(-1).volume=volume
 jets(65,18.18)
 if(t>6&&t<7)for(let a of [-1,1])beam(74.5+a*1.15,2.9,74.5+a*.15,2.32,17.21,.064,.06,0x68d1de)
 if(t>19.24&&t<19.95)box(106.5+1.64*(step(19.24,19.95)-.5),1.9,21,.034,.035,1.6,0x00edef)
 }
 }
 if(enabled(1)){
 const [x,z,y,angle]=travel([[0,22.1,73,1.55,0],[1,26.5,73,1.55,0],[1.88,26.5,73,1.55,0],[2.9,28,73,1.55,0],[4,32,73,1.55,0],[4.01,43,72.9,1.54,0],[5,47,72.9,1.54,0],[6.09,47,72.9,1.54,0],[6.18,47,72.9,1.83,0],[6.41,50.9,72.9,2.07,0],[6.62,50.9,67,2.25,-.45],[6.8,48.29,62.36,1.95,-.68],[7,48.29,62.36,1.64,-.68],[8,48.29,62.36,1.64,-.68],[8.19,48.29,62.36,1.95,-.68],[8.53,51,66,2.4,0],[8.83,54.5,68.7,2.64,0],[9.23,54.5,72,2.54,0],[10,56.4,72,2.54,0],[14,56.4,72,2.54,0],[14.7,59.6,72.76,2.55,.27],[15.32,63,74.6,1.88,.12],[15.9,64.3,77.5,1.52,0],[16.13,64.3,77.5,1.52,0],[17,67,77.5,1.52,0],[19,67,77.5,1.52,0],[20,70.8,77.5,1.52,0]])
 const len=t<4?1.95:formed.len
 const xx=x+(t>=10&&t<14.7?.48*feed*(1-step(14,14.7)):0)+(t>=17?(.95*(Math.floor(beamPhase)+advance))*(1-step(19,20)):0)
 const yy=y+.15*rise-.053*bell(10.17,10.38,14,14.35)
 points.push({b:1,x:xx,z,h:yy,label:t<1.88?'BAR':t<4?'CUT BILLET':t<10.2?'HOT BILLET':t<13.38?'DRAWN SECTION':'STEPPED AXLE'})
 if(owns(0))bar(Math.min(x,26.5)-2.15-4.4*step(9,10),1.55,73,2.3,.32,0,cold)
 if(t<4)bar(xx,yy,z,len,.32,angle,cold)
 else lathe(xx,yy,z,formed.profile,false,angle,feed*Math.PI/2)
 points.at(-1).length=len;points.at(-1).volume=frusta(formed.profile)
 for(let g=0;g<2;g++)manipulator(g,xx,yy,z,len,angle)
 if(t>2.55&&t<4||t>=4&&t<4.7)cart(xx,z,yy-.32,2.45,.84)
 jets(47,72.9)
 }
 parts.push({geo:new Float32Array(mesh),x:0,y:0})
 mesh=[]
 return {parts,points,cues:points.map(p=>at(p.b,t))}
 }
 return {frame,cues}
})()
