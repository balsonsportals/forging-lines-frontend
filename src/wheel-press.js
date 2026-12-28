// Wheel press, local metres. Only the plate outline and identified grid ties are drawing-derived.
const wheelPress=(()=>{
const {make,transform,rotated,carrier,crane}=mhftLift
const blue=0x1866ae,edge=0x0c4077,light=0x5998c9,grey=0x84969e,black=0x213b4d,chrome=0xd0e1e5,amber=0xf1a32a
// Requested equipment classes. All coordinates describe the illustration only.
const bridge={name:'EOT',tone:'#894500',rating:80,eot:true}
const mobile={name:'Mobile',tone:'#006a61',rating:100,col:0x108d83,z:9,wheel:true,yaw:0}
const rigs=[bridge,mobile]
function setup(b){mobile.x=b?-11:11;carrier(mobile)}
setup(false)
function overhead([x,h,z]){
 const lo=1-17.21,hi=44-17.21,mid=(hi+lo)/2,H=18
 const trolley=Math.max(lo+.85,Math.min(hi-.85,z))
 Object.assign(bridge,{x,z:trolley,limit:Math.abs(trolley-z)>.001||h+1.55>H-.25})
 return make(()=>{
 for(const d of [-1,1]){
 const end=mid+d*21.5
 box(0,H-.2,end,38,.28,.26,black)
 for(const u of [-18,0,18])box(u,0,end,.17,H-.2,.17,grey)
 box(x,H+.08,end,3.6,.46,.76,edge)
 box(x+d*.87,H+.47,mid,.62,.86,43,amber)
 for(const y of [H+.45,H+1.29])box(x+d*.87,y,mid,.78,.09,43,0xffc455)
 for(let i=0;i<20;i++)box(x+d*1.2,H+.53,lo+.7+i*2.16,.06,.75,.09,0xbe721c)
 }
 box(x,H+1.38,trolley,2.94,.26,1.6,black)
 box(x,H+1.64,trolley,2.17,.68,1.24,amber)
 const hook=bridge.limit?H-1.3:h+1.2
 for(const d of [-1,1])cyl(x+d*.17,hook,trolley,.038,H+1.38-hook,black,0,8)
 box(x,hook-.25,trolley,.65,.55,.39,bridge.limit?0xb33b20:amber)
 if(!bridge.limit)cyl(x,h,z,.06,hook-h,black,0,8)
 })
}
const both=fn=>{for(const d of [-1,1])fn(d)}
const stages=[],add=(label,slides,geo,kind='',arg=0)=>stages.push({label,slides,geo:make(geo),kind,arg})
const floor=make(()=>{
 box(0,-.18,0,5.6,.18,6.5,0x92a7af)
 both(k=>{box(k*2.7,0,0,.06,.02,6.5,amber);box(0,0,k*3.2,5.4,.02,.06,amber)})
})
add('Press feet','2–3',()=>both(k=>{
 box(k*1.94,0,0,1.22,.24,5.6,edge)
 for(const s of [-1,1]){box(k*1.94,.24,s*1.96,1.12,.26,1.45,blue)
 for(const d of [-1,1])cyl(k*2.39,.49,s*1.96+d*.54,.085,.18,chrome,0,8)}
}),'feet')
const plateOrder=[5,6,7,8,4,3,2,1]
for(const [i,n] of plateOrder.entries()){
 const z=(n>4?-1:1)*(1.61+(i%4)*.24)
 add('Frame plate '+n,i===0?'4–7':i<4?'8–9':'12–14',()=>{
 const color=i%2?0x266db6:blue
 box(0,0,0,4.78,.65,.218,color);box(0,11.38,0,4.78,2.67,.218,color)
 both(k=>{
 box(k*1.93,.65,0,.92,10.73,.218,color)
 for(let h of [1.15,3.15,7.1,10.8,12.95])cyl(k*1.93,h,-.116,.077,.232,black,2,10)
 box(k*2.36,0,0,.04,14.05,.226,light)
 })
 },'plate',z)
 if(i===3||i===7)add(i===3?'Pack 1 · spacers':'Pack 2 · tie rods',i===3?'10–11':'15',()=>both(k=>{
 const side=i===3?-1:1
 for(let h of [1.55,3.45,10.4,12.72])cyl(k*1.93,h,side*2.48,.15,.11,chrome,2,8)
 for(let h of [2,12.2]){
 if(i===3)cyl(k*1.92,h,-1.5,.18,3,edge,2,16)
 else cyl(k*1.92,h,-2.65,.055,5.3,chrome,2,12)
 }
 }))
}
add('Bed / table','16–18',()=>{
 box(0,.05,0,2.84,1.05,5.8,blue);box(0,1.1,0,2.86,.13,5.8,chrome)
 for(let i=-2;i<=2;i++)box(i*.51,.15,2.89,.16,.75,.06,edge)
},'insert',2.39)
add('Level and grout','19–20',()=>both(k=>box(k*1.94,.01,0,1.33,.11,5.7,0xbbb9a9)))
add('Clamping plate','21–23',()=>{box(0,1.23,0,2.7,.39,6,grey);box(0,1.62,0,2.78,.07,6,chrome)},'insert',2.84)
add('Extension bridge','21–23',()=>{both(k=>{box(k*1.08,1.45,5,.28,.24,4,edge);box(k*1.08,-1.15,6.5,.24,2.6,.26,grey)})
 for(let i=0;i<6;i++)box(0,1.39,3.25+i*.67,2.25,.11,.18,blue)})
add('Moving bolster','24–25',()=>{box(0,1.69,0,2.6,.48,4.05,blue);box(0,2.17,0,2.56,.1,4,grey)
 for(let i=-4;i<=4;i++)box(0,2.27,i*.42,2.52,.025,.043,black)},'roll')
add('Temporary rails','26',()=>both(k=>{
 box(-4,3.48,k*.96,11,.26,.28,amber)
 for(let i=0;i<4;i++)box(-9+i*1.88,0,k*.96,.22,3.48,.22,grey)
 for(let i=0;i<21;i++)cyl(-9.2+i*.51,3.85,k*.96-.17,.105,.34,black,2,10)
}),'rail')
add('Cylinder on rollers','27–30',()=>{},'tube')
add('Cylinder transfer','31',()=>{},'transfer')
add('Cylinder and four ties','32',()=>{
 cyl(0,8.1,0,1.42,3.27,blue,0,36);cyl(0,7.98,0,1.47,.2,edge,0,36)
 cyl(0,6.43,0,.94,1.55,chrome,0,32);cyl(0,11.37,0,1.46,.38,grey,0,36)
 both(k=>both(d=>cyl(k*1.05,8.21,d*1.13,.086,3.86,chrome)))
 for(let i=0;i<18;i++)cyl(1.31*Math.sin(i*.349),11.74,1.31*Math.cos(i*.349),.063,.115,black,0,6)
},'cylinder')
for(const d of [-1,1])add('Stiffener '+(d<0?'1':'2'),'33–34',()=>{
 box(d*2.42,9.25,0,.24,2.75,4.48,blue)
 for(let j=-2;j<=2;j++)box(d*2.55,9.3,j*.88,.08,2.63,.07,edge)
},'stiff',d)
add('Slide and guides','35–37',()=>{
 box(0,5.1,0,2.86,1.33,2.79,blue);box(0,5,0,2.85,.1,2.76,chrome)
 both(k=>both(d=>box(k*1.33,5.04,d*1.45,.24,1.44,.17,grey)))
},'slide')
add('Rails out · four supports','38–39',()=>both(k=>both(d=>cyl(k*.95,3.45,d*.96,.125,1.55,amber))),'support')
add('Frame services','40–42',()=>both(k=>{
 for(let i=0;i<4;i++)cyl(k*(1.72+i*.14),2.1,2.58,.046,11.8,i%2?chrome:black)
 for(let h of [3.2,7,10.1,13])box(k*1.94,h,2.57,.82,.13,.24,edge)
 cyl(k*2.6,5.1,2.4,.22,3.6,blue);box(k*2.47,4.9,2.33,.59,.15,.5,grey)
}))
add('Elevated oil tank','43–44',()=>{
 box(0,14.55,0,6.47,1.05,4.86,blue);box(0,15.6,0,6.5,.13,4.9,edge)
 for(let i=-2;i<=2;i++)cyl(i,15.73,0,.28,.24,grey)
 both(k=>box(k*3.12,14.61,0,.11,.93,4.9,light))
},'tank')
const rail=stages.findIndex(a=>a.kind==='rail'),support=stages.findIndex(a=>a.kind==='support')
function frame(t){
 const j=Math.min(stages.length-1,Math.floor(t)),u=Math.min(1,t-j),s=stages[j]
 const ease=(a,b)=>{const r=Math.max(0,Math.min(1,(u-a)/(b-a)));return r*r*(3-2*r)}
 let items=[floor],picks=[],angle=null
 for(let i=0;i<=j;i++){
 const a=stages[i],d=a.arg,active=i===j,move=active?1-ease(.05,.91):0
 let geo=a.geo,x=0,y=0,z=0
 if(a.kind==='plate'){
 const sign=Math.sign(d),theta=active?Math.PI/2*(1-ease(.06,.54)):0
 const h=active?.5+1.6*(ease(0,.3)-ease(.78,.96)): .5
 const q=d+(active?sign*2.7*(1-ease(.52,.8)):0)
 const tr=(X,Y,Z,n)=>[X,Y*Math.cos(theta)-sign*Z*Math.sin(theta)+(n?0:h),Z*Math.cos(theta)+sign*Y*Math.sin(theta)+(n?0:q)]
 geo=transform(geo,tr)
 if(active){angle=Math.round(90-theta*180/Math.PI);picks=[tr(-1.6,14.05,0),tr(1.6,1.1,0)]
}
 }
 if(a.kind==='rail'){if(j>support)continue;if(j===support)x=-12*ease(0,.55)}
 if(a.kind==='feet')y=2*move
 if(a.kind==='insert'||a.kind==='roll'){z=(a.kind==='roll'?4:7)*move;y=.5*move;if(active&&a.kind==='insert')picks=[[-1.2,d+y,z],[1.2,d+y,z]]}
 if(a.kind==='tube'||a.kind==='transfer'){
 if(!active)continue
 geo=stages.find(b=>b.kind==='cylinder').geo;x=-7*(a.kind==='tube'?1:move);y=-2.47
 }
 if(a.kind==='cylinder'&&active){y=-2.47*move;picks=[[-1,11.8+y,0],[1,11.8+y,0]]}
 if(a.kind==='stiff'&&active){x=d*3*move;y=2*move;picks=[[-.05+x+d*2.42,12+y,-1.7],[.05+x+d*2.42,12+y,1.7]]}
 if(a.kind==='slide'&&active){x=-7*(1-ease(.05,.52));y=-1.04*(1-ease(.52,.93));if(u>=.52)picks=[[-1.25,6.45+y,0],[1.25,6.45+y,0]]}
 if(a.kind==='tank')y=3*move
 if(["insert","roll"].includes(a.kind)||a.label==="Extension bridge")y+=1.15
 if(geo.length)items.push(x||y||z?transform(geo,rotated(x,z,0,y)):geo)
 }
 // Keep the mobile pick on its own side when mirroring the floor study.
 if(picks.length&&mobile.x<0&&s.kind!=='plate')picks.reverse()
 if(s.kind==='plate'&&picks.length&&mobile.x<0)for(const p of picks)p[0]*=-1
 const equipment=[]
 if(picks.length){
 equipment.push(overhead(picks[0]))
 mobile.hold=bridge.limit
 equipment.push(mobile.base,crane(mobile,picks[1]))
 }
 return {items,equipment,picks,angle,j,s}
}
return {setup,frame,stages,rigs,assembled:frame(stages.length).items}
})()
