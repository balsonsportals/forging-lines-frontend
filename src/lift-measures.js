/* Schematic annotations in local press coordinates. Project to the current camera on each draw. */
function liftMeasures(ctx,project,W,H,S,state,mode,top,bottom,arcs=true){
 const small=W<600,ink='#153944',blue='#235375',gold='#8b4908',white='#ffffff',cs=mhftLift.cranes
 const pen=(a,b,color,width=1.3,dash=[])=>{
  ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.setLineDash(dash);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();ctx.setLineDash([])
 }
 const dot=(a,color,r=3)=>{ctx.beginPath();ctx.arc(...a,r,0,Math.PI*2);ctx.fillStyle=white;ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=1.8;ctx.stroke()}
 const used=[],labels=[]
 const finish=()=>{for(const render of labels)render();ctx.restore()}
 function label(p,s,col,force=false,size=small?10:12){
  ctx.font='600 '+size+'px "Segoe UI",Arial';ctx.textAlign='center';ctx.textBaseline='middle'
  const w=ctx.measureText(s).width+12,h=size+8
  let [x,y]=p
  if(!force){
   if(x<0||x>W||y<top||y>H-bottom)return
   x=Math.max(w/2+2,Math.min(x,W-w/2-2))
   const off=[0,-23,23,-46,46].find(o=>y+o>top+10&&y+o<H-bottom-10&&!used.some(([a,b,d])=>Math.abs(y+o-b)<22&&Math.abs(x-a)<(w+d)/2+3))
   if(off===undefined)return
   if(off)pen(p,[x,y+off],col,1)
   y+=off
  }
  used.push([x,y,w]);labels.push(()=>{ctx.font='600 '+size+'px "Segoe UI",Arial';ctx.fillStyle=col;ctx.beginPath();ctx.roundRect(x-w/2,y-h/2,w,h,4);ctx.fill();ctx.fillStyle=white;ctx.fillText(s,x,y)})
 }
 function dim(a,b,s,col,shift=0){
  const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)
  if(l<2)return
  const u=-dy/l,v=dx/l,t=p=>[p[0]+shift*u,p[1]+shift*v],m=t(a),n=t(b)
  if(shift){pen(a,m,col,1,[3,2]);pen(b,n,col,1,[3,2])}
  pen(m,n,'#ffffffcf',3.8);pen(m,n,col,1.5)
  for(const [x,y] of [m,n])pen([x-u*4,y-v*4],[x+u*4,y+v*4],col,2)
  if(s&&l>(small?23:34))label([(m[0]+n[0])/2,(m[1]+n[1])/2],s,col)
 }
 const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2]
 const fmt=x=>Math.round(x*1000).toLocaleString('en-US')
 const detail=mode==='grid'&&cs[0].x < -7?'15/G mm   A −7,480 / +31,900   B +11,880 / +23,630':mode==='grid'?(small?'15/G mm   A −4,980 / +31,900   B +9,380 / +23,630':'Grid 15/G   ·   X / Y mm      A  −4,980 / +31,900      B  +9,380 / +23,630      Press  +1,000 / +27,000'):
 mode==='ties'?(small?'15/G mm · X −4,000 / +1,000 / +6,000 · Y +27,000':'Grid 15/G   ·   X mm     Fill I −4,000     Press +1,000     Fill II +6,000     /     Y +27,000'):
 mode==='spread'?(small?'Jacks  6,760 × 6,740 mm   ·   A 38°   B 0°':'Jack centres   ·   6,760 across × 6,740 mm along   ·   A 38° / B 0° from +Y'):
 mode==='plates'?(small?'1,440 × 1,440 × 50 mm  ·  Fill 3,000 × 3,000':'8 plates   ·   1,440 × 1,440 × 50 mm    /    Proposed fill I & II   ·   3,000 × 3,000 mm each'):
 (small?'Model radius · m':'Horizontal working radius   /   model')
 ctx.save();ctx.lineCap='round'
 const rad=cs.map(a=>a.name+' · '+a.rating+' t   R '+a.r.toFixed(2)+' m')
 const gap=Math.min(W*.253,129)
 if(arcs)for(let i=0;i<2;i++)label([W/2+(i?gap:-gap),top+12],rad[i],cs[i].tone,true,small?10:13)
 if(mode!=='radius'&&mode!=='plates')label([W/2,top+(arcs?37:12)],detail,ink,true,Math.min(small?10:12,(W-20)/(detail.length*.57)))
 top+= (arcs?26:0)+(mode==='radius'?0:25)
 const status=document.getElementById('measureText')
 if(status)status.textContent=(arcs?rad.join(' · ')+'   ':'')+detail
 if(S<4){finish();return}
 const P=([x,y,z])=>project(x,z,y)
 if(mode==='ties'){
  const origin=project(0,0)
  for(const k of [-1,1]){
   const x=5*k,q=project(x,0)
   const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>project(x+1.5*i,1.5*j))
   corners.forEach((p,i)=>pen(p,corners[(i+1)%4],gold,1.8,[4,3]))
   dim(origin,q,'5,000',gold,k*(small?32:44))
   dot(q,gold);label([q[0],q[1]-13],k<0?'Fill I':'Fill II',gold)
  }
  dot(origin,ink);label([origin[0],origin[1]-13],'Press',ink)
  const D=project(0,-3),N=project(-1,-3)
  pen(N,D,ink,1.6,[4,2]);pen(origin,D,ink,1.6,[4,2]);dot(N,ink)
  label([N[0],N[1]-32],'15/D   +1,000 / +3,000',ink)
  finish();return
 }
 if(mode==='plates'){
  for(let k of [-1,1]){
   const x=k*5
   const q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>project(x+1.5*i,j*1.5))
   q.forEach((a,i)=>pen(a,q[(i+1)%4],gold,2,[4,2]))
   const b=project(x,1.5),a=project(x,3.8)
   pen(a,b,gold);label(a,k<0?'Fill I':'Fill II',gold)
  }
 }
 for(const [i,a] of cs.entries()){
  const col=a.tone,O=project(a.x,a.z),end=P(state.attachments[i]),foot=project(state.attachments[i][0],state.attachments[i][2])
  const pads=a.plates.map(P)
  if(mode==='radius'&&!arcs){label(O,a.name+' · '+a.rating+' t',col);continue}
  if(mode==='radius'&&arcs){
   pen(foot,end,col,1.35,[4,4]);dim(O,foot,null,col);dot(foot,col,4)
   const m=mid(O,foot)
   label([m[0],m[1]-13],a.name+'  '+a.r.toFixed(2)+' m',col)
  }else if(mode==='grid'){
   const x=project(-1,a.z),y=project(a.x,-3)
   dim(O,x,fmt(Math.abs(a.x+1)),col,i?38:33)
   dim(O,y,i?null:fmt(Math.abs(a.z+3)),col,i?-36:-35)
   if(i){const p=[O[0]+(small?44:64),O[1]+20];pen(y,p,col,1);label(p,'D · −370',col)}
   label(x,'15',ink);if(!i)label(y,'D',ink)
  }else if(mode==='spread'){
   const sign=(pads[2][0]-pads[0][0])*(pads[1][1]-pads[0][1])-(pads[2][1]-pads[0][1])*(pads[1][0]-pads[0][0])>0?1:-1
   const d=sign*(small?13:24)
   dim(pads[1],pads[3],'6,760',col,d)
   dim(pads[0],pads[2],null,col)
   dim(pads[0],pads[1],i?null:'6,740',col,i?0:d)
   dim(pads[2],pads[3],i?'6,740':null,col,i?-d:0)
   pads.forEach(q=>dot(q,col))
  }else if(mode==='plates'){
   a.plates.forEach(([x,,z],j)=>{
    const q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>project(x+.72*(u*Math.cos(a.yaw)-v*Math.sin(a.yaw)),z+.72*(u*Math.sin(a.yaw)+v*Math.cos(a.yaw))))
    q.forEach((p,k)=>pen(p,q[(k+1)%4],blue,2))
    const p=pads[j],t=[p[0]+(p[0]<O[0]?-17:17),p[1]+(p[1]<O[1]?-14:14)]
    pen(p,t,blue);label(t,a.name+(j+1),blue)
   })
  }
  dot(O,col,4)
  if(mode!=='radius')label([O[0],O[1]-14],a.name,col)
 }
 finish()
}
