// V00 sheet positions in a 1400-wide reference view and compressed scene positions.
// Values remain literal strings. They do not set lifting parameters.
const bridges=[
 {line:1,code:'WL01',value:'30/15',sheetX:160,x:-19},
 {line:1,code:'WL03',value:'80/20',sheetX:641,x:13.25},
 {line:1,code:'WL02',value:'30/15',sheetX:1119,x:24.2},
 {line:2,code:'AL01',value:'30/10',sheetX:309,x:-12.6},
 {line:2,code:'AL02',value:'30/10',sheetX:1125,x:23.9}
]
let craneLayer=true,armGroup=0
const armCenters=[-15,-5,5]
// Schematic coordinates in model space. No construction scale.
const stations=[
[-22,0,3,4],[-16,0,4,6],[-1,0,4,6],[-11,0,3,5],[-6,0,2,10],[-4,-3.9,4,3],
[3.85,0,2,4],[10,0,2,8],[10,4,3,2],[16,0,5,5],[21,0,5,4],
[-21,.7,3,4],[-5,0,4,5],[-10,-1.8,3,5],[0,0,2,9],[9,-1.45,5,5],[17,1.55,3,2]]
const machines=MACHINES_17.map((m,i)=>{
 const [x,z,stage,h]=stations[i],line=i<11?1:2
 return {...m,id:i+1,lineId:line,x,z:z+(line===1?-7:7),stage,h}
})
const dark=0x253741,base=0x435762,blue=0x235576,teal=0x087b79,steel=0x9cabb1,white=0xe3e6e3,gold=0xf4a824
let mesh=[],ox,oz,id,part=0
const stride=13
let assemblyTier=0,component=0,segments=[]
function moduleStart(group){component=group;segments.push([mesh.length/stride,group])}
// Per-vertex material, normal, station and mechanism. Dimensions are illustrative.
function face(a,b,c,d,color,n,n2=n){
 const r=(color>>16)/255,g=(color>>8&255)/255,k=(color&255)/255
 const metal=color===steel?1:color===base?.55:color===dark?.35:.08
 function push(v,u){mesh.push(v[0]+ox,v[1],v[2]+oz,r,g,k,id,part,u[0],u[1],u[2],metal,(part===1?1:part>=20?1:assemblyTier)+4*armGroup)}
 push(a,n);push(b,n2);push(c,n2)
 if(d!==c){push(a,n);push(c,n2);push(d,n)}
}
function box(x,y,z,w,h,d,c){
 assemblyTier=y<.7?0:y<3?1:2
 const X=x+w/2,Y=y+h,Z=z+d/2
 x-=w/2;z-=d/2
 const a=[x,y,z],b=[X,y,z],e=[X,y,Z],f=[x,y,Z],A=[x,Y,z],B=[X,Y,z],E=[X,Y,Z],F=[x,Y,Z]
 face(A,B,E,F,c,[0,1,0]);face(a,b,B,A,c,[0,0,-1]);face(b,e,E,B,c,[1,0,0]);face(e,f,F,E,c,[0,0,1]);face(f,a,A,F,c,[-1,0,0]);face(a,b,e,f,c,[0,-1,0])
}
function cyl(x,y,z,r,h,c,axis=0,n=16,inner=0,top=r){
 assemblyTier=y<.7?0:y<3?1:2
 function vec(t,u,v){return axis===1?[t,u,v]:axis===2?[u,v,t]:[u,t,v]}
 function normal(i){let a=i*Math.PI*2/n;return vec(0,Math.cos(a),Math.sin(a))}
 function p(i,t,R=r){let a=normal(i),b=vec(t,0,0);return [x+b[0]+R*a[0],y+b[1]+R*a[1],z+b[2]+R*a[2]]}
 for(let i=0;i<n;i++){
 face(p(i,0),p(i+1,0),p(i+1,h,top),p(i,h,top),c,normal(i),normal(i+1))
 if(inner)face(p(i,0,inner),p(i+1,0,inner),p(i+1,h,inner),p(i,h,inner),c,normal(i+n/2),normal(i+1+n/2))
 for(let t of [0,h]){
 let R=t?top:r,center=p(i,t,inner)
 face(p(i,t,R),p(i+1,t,R),inner?p(i+1,t,inner):center,center,c,vec(t?1:-1,0,0))
 }
 }
}
function beam(x,y,X,Y,z,w,d,color){
 const start=mesh.length,dx=X-x,dy=Y-y,L=Math.hypot(dx,dy)
 box(0,0,z,w,L,d,color)
 for(let i=start;i<mesh.length;i+=stride){
 let u=mesh[i]-ox,v=mesh[i+1],nx=mesh[i+8],ny=mesh[i+9]
 mesh[i]=ox+x+(u*dy+v*dx)/L;mesh[i+1]=y+(v*dy-u*dx)/L
 mesh[i+8]=(nx*dy+ny*dx)/L;mesh[i+9]=(ny*dy-nx*dx)/L
 }
}
function guard(x,y,z,w){
 for(let i=-2;i<=2;i++)box(x+w*i/4,y,z,.055,.82,.055,gold)
 for(let j of [.4,.8])box(x,y+j,z,w,.055,.055,gold)
}
function table(x,z,w){
 for(let s of [-1,1]){
 box(x,.82,z+s*.86,w,.31,.16,blue)
 for(let i=-1;i<=1;i++)box(x+i*(w/2-.22),0,z+s*.86,.22,.9,.2,dark)
 }
 for(let i=.24;i<w;i+=.48)cyl(x-w/2+i,1.06,z-.83,.16,1.66,steel,2,8)
}
function consoleBox(x,z){
 box(x,0,z,.65,.18,.6,dark);box(x,.18,z,.36,1,.32,steel);box(x,1.15,z,.92,.74,.34,white)
 box(x,1.3,z+.18,.68,.46,.02,dark);box(x,1.34,z+.2,.43,.26,.02,teal);box(x+.31,1.19,z+.18,.1,.08,.04,gold)
 for(let k=0;k<3;k++)box(x-.14,1.38+.07*k,z+.218,.22+.05*k,.025,.02,white)
 for(let k=0;k<4;k++)box(x-.3+k*.12,1.19,z+.18,.08,.07,.04,base)
 cyl(x+.32,1.49,z+.2,.063,.034,0xbf4120,2,8)
}
function digits(label,y,z){
 const strokes=['abcdef','bc','abged','abgcd','fgbc','afgcd','afgecd','abc','abcdefg','abcdfg']
 for(let j=0;j<label.length;j++){
 let x=(j-(label.length-1)*.5)*.292
 for(let s of strokes[label[j]]){
 if('adg'.includes(s))box(x,y+({a:.14,g:0,d:-.14})[s],z,.188,.033,.02,white)
 else box(x+('bc'.includes(s)?.094:-.094),y+('bf'.includes(s)?.01:-.13),z,.033,.138,.02,white)
 }
 }
}
function press(h){
 box(0,0,0,4.4,.65,3.8,dark);box(0,.65,0,4,1,3.3,blue)
 box(0,1.65,0,3.7,.24,3.1,steel);if(id===15)box(0,1.89,0,1.09,.37,1.39,base);else cyl(0,1.9,0,1.05,.36,dark,0,32,id===8?.28:0)
 for(let s of [-1,1]){
 moduleStart(s<0?1:2)
 // Schematic feed windows between the bed and upper housing.
 const shell=id===15?white:blue
 box(s*1.65,3.46,0,.83,h-5.86,3.25,shell)
 if(id===15)box(s*1.65,1.87,-s*1.29,.83,1.59,.65,shell)
 else for(let side of [-1,1])box(s*1.65,1.87,side*1.42,.83,1.59,.41,shell)
 box(s*1.65,.61,0,.84,1.26,3.27,blue)
 for(let y=1.96;y<h-3.6;y+=.66)box(s*1.98,y,1.635,.09,.08,.06,base)
 for(let z of [-1.32,1.32])box(s*2.09,.62,z,.075,h-3.9,.085,base)
 moduleStart(4)
 for(let i=0;i<(id===8?1:3);i++)cyl(s*1.42,h-.98,i*.58-.6,.2,id===15?1.31:.83,id===15?blue:base)
 moduleStart(s<0?1:2)
 if(id!==15)for(let i=0;i<4;i++)box(s*2.11,2.16+i*.14,.2,.11,.06,.92,steel)
 for(let z of [-1.46,1.46]){
 if(id===15&&z*s>0)continue
 moduleStart(s<0?1:2);cyl(s*1.38,1.8,z,.14,h-4,steel)
 moduleStart(4);cyl(s*1.59,h-.95,z,.23,.32,dark,0,8)
 }
 moduleStart(s<0?1:2)
 box(s*1.86,1.3,1.64,.12,2.25,.08,teal)
 box(s*2.2,0,0,.63,.45,3.6,base)
 }
 moduleStart(4)
 box(0,h-3.55,0,4.45,2.56,3.75,white)
 box(0,h-1.1,0,4.6,.15,3.9,steel)
 box(0,h-2.6,1.88,2.1,.51,.045,blue)
 // Raised capacity-family identification on the front fascia, without adding ratings.
 digits(id===5?'10000':id===8?'5000':'10',h-2.34,1.91)
 for(let a of [-1,1]){
 moduleStart(4)
 box(a*2.24,h-3.48,0,.08,2.4,.1,steel)
 for(let z of [-1.4,1.4])box(a*2.24,h-3.45,z,.07,2.38,.09,steel)
 for(let z of id===8?[-1]:[-1,0,1])cyl(a*1.43,h-.33,z*.58,.225,.08,steel,0,8)
 if(id!==8)cyl(a*1.45,h-.17,-.6,.08,1.2,base,2,8)
 moduleStart(a<0?1:2)
 if(id!==15)box(a*1.13,1.86,-1.18,.11,h-5.4,.09,gold)
 moduleStart(0)
 for(let j=0;j<4;j++)box(a*1.79,.08,2.05+j*.09,.86,.11,.047,steel)
 }
 moduleStart(4)
 box(0,h-3.57,0,4.53,.16,3.84,base)
 moduleStart(0)
 box(0,1.52,1.69,2.3,.09,.13,steel)
 for(let i=-3;i<=3;i++)box(i*.29,1.879,0,.055,.021,3.1,dark)
 if(id!==15)cyl(0,2.23,0,1.02,.03,steel,0,32,.85)
 moduleStart(4)
 for(let z of [-1,1])cyl(0,h-3.83,z*.55,.27,.32,base)
 for(let y of [h-3.45,h-1.23])for(let x=-2;x<=2;x+=.5)box(x,y,1.882,.073,.085,.044,base)
 moduleStart(2)
 if(id===5||id===8){
 for(let s of [-1,1]){
 box(2.15,1.78,s*1.21,.16,h-5.42,.12,steel)
 box(2.18,h-3.38,s*.79,.13,.12,.96,steel)
 }
 for(let y=2;y<h-3.8;y+=.55)box(2.17,y,.89,.12,.056,.85,dark)
 if(id===5){
 moduleStart(4)
 box(2.32,h-3.8,-.23,.66,.2,3.1,base)
 for(let z of [-1.7,-.74,.24,1.22])box(2.61,h-3.62,z,.052,.91,.055,gold)
 for(let y of [h-3.21,h-2.74])box(2.61,y,-.23,.055,.05,3.05,gold)
 }else{
 for(let z of [-.52,.52])cyl(2.16,1.9,z,.16,2.55,steel)
 for(let side of [-1,1])box(side*1.07,1.58,1.74,.12,.13,.82,steel)
 }
 }
 if(id===15){
 box(2.44,1,0,.65,2.88,1.65,white)
 box(2.44,3,.84,.44,.53,.04,base)
 moduleStart(5)
 box(1.54,0,-2.74,3,.84,1.65,blue)
 for(let x of [.55,1.54,2.53]){
 cyl(x,.84,-2.7,.43,1.59,blue);cyl(x,2.43,-2.7,.2,.29,steel)
 }
 box(1.52,2.69,-2.7,2.16,.12,.12,dark)
 moduleStart(0)
 box(0,1.88,0,1.58,.19,1.84,steel)
 for(let s of [-1,1])box(s*.81,1.89,0,.16,.18,1.72,gold)
 }
 moduleStart(4)
 cyl(0,h-1,0,.84,.7,steel);cyl(0,h-.3,0,.94,.12,base)
 for(let z of [-1.86,1.86])guard(0,h-.96,z,4.46)
 moduleStart(99)
 for(let x of [-2.42,-2.05])box(x,0,1.8,.06,h,.06,gold)
 for(let y=.25;y<h;y+=.38)box(-2.23,y,1.8,.42,.055,.055,gold)
 moduleStart(4)
 cyl(0,4.35,0,.78,h-7.78,base)
 moduleStart(3)
 part=1;for(let k=-5;k<=5;k++)box(k*.2,3.62,1.31,.085,.1,.055,dark);box(0,3.54,0,2.43,.72,2.6,id===15?steel:gold);if(id===15)box(0,3.53,1.31,2.42,.22,.065,gold);if(id===15)box(0,3.26,0,1.12,.28,1.49,dark);else cyl(0,3.26,0,.89,.28,dark,0,32,id===8?.25:0);if(id===8)cyl(0,3.05,0,.22,.49,steel);cyl(0,4.2,0,.63,1.65,steel);part=0
 moduleStart(99);consoleBox(2,2.38)
}
function robot(x,index){
 cyl(x,.18,-.52,.51,1.34,base);cyl(x,1.52,-.52,.55,.18,gold)
 cyl(x,1.7,-.52,.38,.26,dark)
 beam(x,1.85,x+.26,3.54,-.5,.4,.55,gold)
 beam(x-.24,1.8,x+.02,3.44,-.11,.13,.12,steel)
 cyl(x+.26,3.54,-.86,.34,.74,base,2)
 part=20+index
 for(let z of [-.75,-.22])beam(x+.26,3.54,x+1.24,3.17,z,.27,.18,gold)
 beam(x+.26,3.74,x+1.28,3.38,-.49,.095,.09,steel)
 cyl(x+1.24,3.17,-.92,.24,1.37,dark,2)
 part=23+index
 for(let a of [-1,1]){
 cyl(x+1.24+a*.14,2.13,.31,.074,1.03,steel)
 box(x+1.24,1.65,.32+a*.245,.18,.47,.1,gold);box(x+1.24,1.57,.32+a*.18,.19,.1,.21,base)
 }
 box(x+1.24,2.07,.31,.44,.19,.82,base)
 part=0
}
function build(m,animate=mode){
 segments=[];moduleStart(0)
 ox=m.x;oz=m.z;id=m.id
 const w=id===17?12:id===13?7:id===12?6:4.5
 if(id!==13)box(0,0,0,w,.16,3.8,base)
 switch(id){
 case 5:case 8:case 15:press(m.h);break
 case 12:
 table(0,1.05,7.7)
 box(0,.16,-.7,2.84,2.97,1.52,blue)
 box(0,3.13,-.71,2.32,.32,1.22,base)
 for(let a of [-1,1]){
 box(a*1.36,.17,0,.21,3.18,.54,steel)
 box(a*1.13,1.27,1,.27,.57,.65,base)
 }
 cyl(0,2.55,.16,1.01,.59,gold,2,36)
 part=4;cyl(0,2.23,.77,.73,.11,steel,2,36)
 for(let j=0;j<8;j++)cyl(.55*Math.cos(j*.7854),2.23+.55*Math.sin(j*.7854),.88,.054,.04,base,2,8)
 cyl(0,2.23,.88,.2,.15,dark,2);part=0
 box(0,2.34,.84,1.83,.49,.21,gold)
 consoleBox(2.13,.1);break
 case 1:
 for(let x of [-1.12,1.12]){
 moduleStart(x<0?0:1)
 box(x,.16,0,2,.99,3,white);box(x,2.03,0,2,1.06,3,white);for(let a of [-1,1])box(x+a*.77,1.15,0,.46,.88,3,white);box(x,3.09,.42,1.89,.23,1.15,steel);box(x,3.32,.36,1.48,.22,1.07,blue);box(x,2.03,.85,1.95,1.19,1.46,blue)
 box(x,2.03,1.6,1.57,.52,.1,dark);part=4;cyl(x,1.7,1.65,.61,.1,steel,2,32)
 for(let j=0;j<10;j++){let a=j*.62832;cyl(x+.47*Math.cos(a),1.7+.47*Math.sin(a),1.75,.045,.04,dark,2,6)}
 cyl(x,1.7,1.75,.18,.11,base,2);part=0
 for(let j=0;j<4;j++)box(x,2.55+j*.11,1.60,1.21,.055,.07,base)
 box(x,3.09,-.55,1.8,.11,1.66,blue)
 box(x,1.94,1.8,1.66,.79,.24,gold);table(x,2.56,1.95);table(x,-2.51,1.95)
 }consoleBox(2.3,2);break
 case 13:
 ;[-3,-.9,1.2].forEach((x,i)=>{
 moduleStart(i);armGroup=i+1
 box(x+.65,0,0,2.06,.18,2.46,base)
 for(let a of [-1,1])box(x+.65,.16,a*.82,1.96,.26,.23,steel)
 box(x,.18,-.56,.94,.36,1.36,blue)
 robot(x,i)
 for(let a of [-1,1])box(x+1.24+.52*a,.2,.31,.18,1.36,.59,base)
 if(i===0)consoleBox(x,.99)
 })
 armGroup=0;break
 case 2:case 3:
 table(0,0,w)
 for(let s of [-1,1]){
 for(let a of [-1,1])box(a*(w/2-.15),.16,s*1.33,.24,4.92,.24,id===2?white:blue)
 box(0,5,s*1.33,w+.2,.46,.38,id===2?white:blue);box(0,5.45,s*1.33,w,.1,.29,steel)
 }
 moduleStart(1)
 for(let x of id===2?[0]:[-.96,.96]){
 box(x,5,0,.92,.67,3,base);cyl(x,4.48,0,.31,.58,steel)
 cyl(x,3.19,0,.17,1.32,gold)
 box(x,3,0,.89,.24,.61,base)
 for(let a of [-1,1]){
 beam(x+.33*a,3,x+.51*a,2.55,0,.14,.23,gold)
 beam(x+.51*a,2.55,x+.27*a,2.27,0,.14,.23,dark)
 }
 }
 moduleStart(0)
 if(id===2){
 for(let i=-2;i<=2;i++)for(let z of [-.39,.39])cyl(i*.74,1.22,z,.33,.71,dark)
 for(let x=-2;x<=2;x+=.25)box(x,.21,1.77,.03,1.7,.03,base)
 for(let y of [.22,1.08,1.9])box(0,y,1.77,4.22,.05,.05,gold)
 }else{
 guard(0,5.5,1.44,4.54)
 for(let a of [-1,1]){
 let x=a*1.52
 cyl(x,.18,2,.42,.68,blue)
 beam(x,.84,x-.35*a,1.74,2,.32,.36,gold)
 beam(x-.35*a,1.74,x-.9*a,1.39,2,.23,.31,gold)
 cyl(x-.35*a,1.74,1.79,.21,.42,base,2)
 for(let j of [-1,1])box(x-.9*a,1.15,2+j*.16,.16,.32,.07,dark)
 }
 }
 consoleBox(w/2-.16,2.66);break
 case 4:case 14:
 box(0,.16,-1.06,3.45,3.68,.78,blue)
 box(0,3.16,0,3.72,.97,3.03,white)
 box(0,3.02,0,3.61,.14,2.95,base)
 for(let s of [-1,1]){
 box(s*1.55,.16,0,.53,3.06,2.95,white)
 for(let y=1;y<3;y+=.46)box(s*1.55,y,1.5,.08,.08,.05,base)
 cyl(s*1.55,4.13,0,.23,.19,steel)
 }
 cyl(0,4.13,0,.41,.58,steel);cyl(0,4.69,0,.44,.08,dark,0,20,.34)
 table(0,1.51,2.54);box(0,.16,1.56,2.61,.53,1.99,blue)
 for(let i=-2;i<=2;i++){
 cyl(i*.48,2.75,1.08,.094,.33,steel)
 if(animate&&activeIds().includes(id)){
 part=5
 for(let j=-2;j<=2;j++)beam(i*.48,2.75,i*.48+j*.088,1.79,1.13+.04*j,.026,.026,0x67dbfa)
 part=0
 }
 }
 if(id===14){
 for(let x of [-3.08,-2.36]){
 box(x,.17,.76,.27,1.04,1.35,blue)
 for(let a of [-1,1])box(x,1.21,.76+a*.39,.19,.53,.16,gold)
 }
 cyl(-3.4,1.26,.76,.22,1.52,steel,1)
 }else{
 for(let i=0;i<5;i++)box(1.93,.25+i*.32,1.81-i*.36,.66,.14,.41,steel)
 for(let z of [.2,1.75])box(2.24,.28,z,.07,2,.07,gold)
 }
 consoleBox(-1.86,2.05);break
 case 6:
 for(let a of [-1,1]){
 moduleStart(a<0?0:1)
 const x=a*1.09
 cyl(x,.16,-.4,.79,2.19,a<0?blue:steel,0,24)
 for(let y of [.35,2.22])cyl(x,y,-.4,.82,.11,base)
 cyl(x,2.35,-.4,.46,.16,steel)
 cyl(x,2.51,-.4,.08,.46,base)
 cyl(x,2.83,-.4,.08,1.54,steel,2)
 cyl(x,.17,1.13,.32,1.37,dark)
 cyl(x,.5,1.13,.33,.11,teal)
 part=32;cyl(x,1.47,1.13,.12,1.38,steel);part=0
 for(let j=-1;j<=1;j++)cyl(x+.28*j,.68,1.49,.065,.31,gold,2,8)
 box(x,.83,1.45,1.63,.14,.19,base)
 }
 for(let i=-3;i<=3;i++)box(i*.093,.26,1,.049,1.76,1,steel)
 consoleBox(2,1.76);break
 case 7:
 cyl(0,.16,0,2.13,.59,blue,0,40)
 cyl(0,.75,0,1.96,.16,steel,0,40,.82)
 cyl(0,.91,0,1.42,.22,base,0,40,.54)
 cyl(0,1.13,0,.32,.41,dark)
 moduleStart(1)
 for(let a of [-1,1]){
 box(a*1.82,.24,0,.78,2.52,2.33,blue)
 box(a*1.82,2.76,0,.9,.31,2.43,steel)
 cyl(a*1.8,3.07,0,.28,.46,base)
 for(let z of [-.9,.9])cyl(a*1.81,3.07,z,.13,.13,dark)
 part=a>0?11:12
 cyl(a*1.44,1.39,0,.48,1.26,steel,0,32)
 cyl(a*1.44,2.65,0,.38,.15,base)
 box(a*1.44,2.8,0,.52,.025,.08,steel)
 part=0
 box(0,2.25+a*.59,-1.53,2.32,.61,.92,base)
 part=a>0?6:7
 cyl(-1.01,2.25+a*.59,0,.42,2.02,steel,1,28)
 cyl(-1.14,2.25+a*.59,0,.29,.17,base,1)
 cyl(1.01,2.25+a*.59,0,.29,.17,base,1)
 box(0,2.25+a*.59,.418,1.75,.043,.015,base)
 part=0
 for(let z of [-1.3,1.3])cyl(a*1.22,.55,z,.18,1.55,steel)
 }
 box(0,.18,-1.65,2.79,2.9,.48,blue)
 moduleStart(2)
 box(0,3.2,-1.16,2.99,.6,1.59,white)
 moduleStart(99);guard(0,.28,-1.98,4.32);consoleBox(1.91,2.14);break
 case 9:
 for(let a of [-1,1]){part=31;box(a*1.34,.16,0,.14,.16,3.8,steel);part=0;for(let z of [-1,1])cyl(a*1.34-.24,.52,z,.34,.48,dark,1)}
 for(let s of [-1,1])for(let z of [-1,1])box(s*1.71,.45,z,.18,1.32,.18,base)
 box(0,.74,0,3.78,.58,2.95,blue)
 for(let x of [-.89,.89]){
 for(let s of [-1,1])box(x+.72*s,1.32,0,.11,.14,2.92,gold)
 for(let z=-1.19;z<1.3;z+=.32)cyl(x-.68,1.37,z,.09,1.36,steel,1,8)
 cyl(x,1.46,0,.67,.31,base,0,24,.29)
 cyl(x,1.77,0,.62,.14,steel,0,24,.36)
 }
 box(1.89,1,-.79,.32,1.11,.41,white);break
 case 10:
 box(0,.15,0,3.1,1.03,2.74,blue)
 for(let a of [-1,1]){
 box(a*1.31,1.18,-.56,.47,2.52,1.53,blue)
 box(a*1.37,1.18,.75,.15,.26,1.67,steel)
 }
 cyl(0,1.18,.43,.97,.31,steel,0,28,.37)
 moduleStart(1)
 box(0,3,0,3.19,1.22,2.38,white)
 cyl(0,4.22,0,.51,.69,base)
 cyl(0,2.36,.41,.44,.66,steel)
 box(0,2.04,.41,1.54,.32,1.13,gold)
 for(let j=-3;j<=3;j++)box(j*.16,1.94,.72,.13,.12,.29,dark)
 moduleStart(0)
 for(let x of [-1.22,1.22])cyl(x,1.2,.24,.11,1.82,steel)
 guard(0,0,1.98,3.3);consoleBox(1.91,1.4);break
 case 16:
 box(0,.16,-.72,1.81,3.76,1.38,blue)
 box(0,2.7,.15,1.24,1.66,1.05,white)
 box(0,1.93,.46,.55,.82,.56,steel)
 part=34;cyl(0,1.72,.46,.15,.25,base);part=0
 for(let a of [-1,1]){
 box(a*1.41,.17,.4,.65,.76,1.91,base)
 for(let z of [.09,.84])cyl(a*1.41-.38,1.08,z,.24,.75,steel,1)
 box(a*1.99,.17,-.41,.09,2.45,2,gold)
 }
 part=33;cyl(-2.14,1.48,.46,.29,4.28,steel,1,24);part=0
 consoleBox(1.99,1.58);break
 case 11:
 box(0,.16,0,3.95,.81,3,blue)
 for(let a of [-1,1]){
 box(a*1.54,.97,-.41,.47,2.88,.94,base)
 box(a*1.21,1.75,-.27,.44,.34,.67,steel)
 box(a*.98,1.81,-.27,.04,.17,.32,teal)
 }
 for(let a of [-1,1]){box(a*1.68,1.03,.96,.09,1.25,1.5,gold);box(a*1.68,1.09,.96,.11,1.12,1.34,base)}
 moduleStart(1)
 box(0,3.34,-.26,3.82,.8,1.6,white)
 cyl(0,2.75,0,.24,.59,base);cyl(0,2.68,0,.16,.07,teal)
 moduleStart(0)
 cyl(0,.98,0,1.18,.25,base,0,32);cyl(0,1.23,0,.91,.26,steel,0,32,.43)
 consoleBox(1.74,1.8);break
 case 17:
 table(0,.7,12);table(0,-1.31,12)
 part=8
 for(let z of [.5,.9])box(0,.8,z,10.5,.42,.12,gold)
 part=0
 for(let x of [-5,-2.5,0,2.5,5]){
 box(x,.18,0,.24,.45,3.69,base)
 cyl(x,.61,1.74,.36,.54,blue,2)
 cyl(x,.61,2.28,.23,.09,steel,2)
 }
 guard(0,0,-2.26,12);break
 }
}
function hall(line,stage){
 ox=0;oz=line===1?-7:7;id=0
 box(0,-.55,0,53,.52,12,0x829198)
 for(let s of [-1,1]){
 box(0,-.21,s*5.98,53,.14,.05,steel)
 for(let i=-24;i<=24;i+=4)box(i,-.5,s*5.99,.06,.46,.05,dark)
 }
 for(let i=-6;i<=6;i++)for(let j=-1;j<=1;j++)box(i*4,-.04,j*3.94,3.96,.04,3.91,0xd0d3cf)
 box(0,.007,5.25,52,.012,.71,line===1?teal:0xc57e16)
 for(let x=-24;x<=24;x+=2){
 box(x,.025,5.25,.68,.01,.07,white)
 for(let s of [-1,1])box(x+.22,.026,5.25+s*.086,.14,.01,.076,white)
 }
 for(let m of machines.filter(m=>m.lineId===line)){
 let z=m.z-oz,w=m.id===17?12:m.id===13?7:4.45
 if(m.id===13){
 for(let x of armCenters)cyl(x,0,0,1.66,.027,0x77858c,0,32)
 continue
 }
 const start=mesh.length
 part=10
 box(m.x,0,z,w,.025,3.68,0x697880)
 if(m.heavy){
 box(m.x,.025,z,w-.3,.018,3.38,dark)
 box(m.x,.043,z,w-1,.012,2.7,0x344650)
 for(let a of [-1,1])box(m.x,.057,z+1.59*a,w,.012,.085,gold)
 }
 part=0
 for(let s of [-1,1])for(let a of [-1,1])box(m.x+s*(w/2-.15),.02,z+a*1.6,.21,.1,.21,dark)
 if(m.id===15){
 for(let i=start;i<mesh.length;i+=stride){
 const x=mesh[i],z=mesh[i+2]-oz
 mesh[i]=.643*x+.766*z;mesh[i+2]=oz-.766*x+.643*z
 }
 }
 }
 if(stage>=3&&line===1){
 for(let a of [-1,1])box(10+a*1.34,.009,3.6,.15,.054,4.8,steel)
 }
 if(stage>=4&&line===1){
 for(let s of [-1,1])box(2,.045,s*1.82,16,.065,.095,steel)
 }
 if(stage>=4){
 for(let i=0;i<3;i++)box(0,1+i*.25,-4.79,40,.14,.15,[teal,steel,gold][i])
 for(let x=-20;x<=20;x+=5)box(x,0,-4.79,.14,1.58,.21,dark)
 }
 drawRunway(line)
}
function stock(m){
 part=3
 switch(m.id){
 case 12:cyl(-2.56,1.52,1.04,.3,5.12,steel,1,24);break
 case 1:for(let x of [-1.12,1.12])cyl(x,1.54,1.68,.305,1.33,steel,2,24);break
 case 4:case 14:cyl(-.94,1.61,1.14,.38,1.88,0xff8123,1,24);break
 case 15:cyl(-1.24,2.54,0,.28,2.48,0xff8123,1,32);break
 case 13:for(let i=0;i<3;i++){
 armGroup=i+1;part=26+i;cyl([-1.76,.34,2.44][i]-.69,1.78,.31,.2,1.38,0xff8123,1,24)
 }armGroup=0;break
 case 17:
 cyl(-1.57,1.48,.7,.24,3.14,0xc17644,1,24)
 for(let s of [-1,1])cyl(s*1.07-.22,1.48,.7,.31,.44,0xc17644,1,24)
 break
 case 5:cyl(0,2.26,0,.63,.58,0xff8123,0,40);break
 case 7:cyl(0,2.08,0,.79,.34,0xff8123,0,40,.29);break
 case 8:
 cyl(0,2.26,0,.96,.22,0xff8123,0,40,.27)
 cyl(0,2.48,0,.93,.13,0xff8123,0,40,.8)
 cyl(0,2.48,0,.46,.15,0xff8123,0,32,.24)
 }
 part=0
}

