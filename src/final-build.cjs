const fs=require('fs'),assert=require('assert/strict')
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'')
const originals=fs.readdirSync('Standalone').filter(f=>/^0[1-3].*html$/.test(f)).sort().map(f=>read('Standalone/'+f))
assert.equal(originals.length,3)
const data=s=>s.split('const bundle=window.bundle=')[1].split('\n')[0].trim()
for(const file of originals)assert.ok(data(file)===data(originals[0]))
const bundle=JSON.parse(data(originals[0]))
bundle.pages.layout=read('index.html')
 .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,file)=>'<style>'+read(file)+'</style>')
 .replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>'<script>'+read(file)+'</script>')
 .replace('<div><a href="foundations.html">Foundations ↗</a> <a href="plant.html">Plant ↗</a></div>','<div><a href="Machine-survey.pdf">Survey PDF ↓</a></div>')
for(const key of Object.keys(bundle.pages)){
 bundle.pages[key]=bundle.pages[key].replaceAll(' (Furnaces Removed)','').replaceAll('ANDRITZ RHF100 & HTF100 furnaces are strictly excluded from Balsons scope and omitted from this portal.','The register covers 17 machine groups.').replaceAll('furnace scale','scale').replaceAll(' — zero ANDRITZ furnace interface','')
 assert.ok(!/furnace|\b(LTF|HTF)\d*/i.test(bundle.pages[key].replace(/data:image\/png;base64,[A-Za-z0-9+/=]+/g,"")))
}
bundle.pages.press=read('MHFT-10 Erection Review.html')
bundle.pages.press=bundle.pages.press.replace('The generic split-frame sequence in the 3D views conflicts with this press-specific deck. Disregard its separate bed, upright and crown lifts for #15.', 'The main layout uses the monoblock sequence. The compact Equipment study retains a generic split frame and must not be used for #15 erection.')
const pics=Array.from(bundle.pages.press.matchAll(/<figure><img src="([^"]+)"/g),m=>m[1])
const refs={22:pics[4],26:pics[6],27:pics[7],section:'data:image/png;base64,'+fs.readFileSync('mhft-section.png','base64')}
const src=read('mhft-lift.js')
const motion=src.slice(src.indexOf("const PI"),src.indexOf("const make"))+src.match(/const pitRot=.*/)[0]+'\n'+src.match(/const cranes=.*/)[0]+'\n'+src.slice(src.indexOf("function sample"),src.indexOf("const frame=transform"))+'return attachments.map(([x,y,z],i)=>Math.hypot(x-cranes[i].x,z-cranes[i].z))}'
bundle.pages.cranes=read('crane-study.template').replace('/*motion*/',()=>motion).replace(/@@(\w+)@@/g,(_,k)=>refs[k])
bundle.pages.press=bundle.pages.press.replace('<nav>', '<nav><a style="background:#96500c" href="cranes.html">Two cranes · Floor &amp; well</a>')
bundle.pages.cranes=bundle.pages.cranes.replace('<a href="#floor">','<a href="#handling">Handling foundations</a><a href="#floor">').replace('<section id="well">',()=>read('handling.template')+'<section id="well">')
for(const key of ['layout','foundations'])bundle.pages[key]=bundle.pages[key].replace("'+e.note+'</details>","'+e.note+'</details>'+ (r.i===17?'<a href=cranes.html>KREI-MA · Handling foundations ↗</a>':'')+'")
const grid=read('machine-grid.js')
const raster="const opening=null;"+grid.slice(grid.indexOf('const surface='),grid.indexOf('function paintPads')).replace('if(z<=depth[i])continue','if(z<=depth[i]||outsideOpening(x,y,z,c,s,m,v))continue')
const libs=['foundation-data','catalog','plant','lifts','yard','mhft-lift','wheel-press','lift-measures'].map(n=>'<script>'+read(n+'.js')+'</script>').join('')
bundle.pages.upend=read('upend.template').replace('@@review@@',()=>read('lift-view.js')).replace('@@libs@@',()=>libs).replace('@@raster@@',()=>raster)
const liftLink='<a href="upend.html">3D · Two-crane erection</a>'
bundle.pages.cranes=bundle.pages.cranes.replace('<nav>','<nav>'+liftLink)
bundle.pages.press=bundle.pages.press.replace('<nav>','<nav>'+liftLink)
const reviewLink='<a href="press.html">MHFT-10 · Monoblock erection ↗</a>'
bundle.pages.layout=bundle.pages.layout.replace("if($('jumpLift'))", "if(selected==='15')$('detail').innerHTML+='<div style=\"margin-top:6px\">" + reviewLink + "<br><a href=\"upend.html\">Dedicated lift view ↗</a><br><a href=\"cranes.html\">RHF base &amp; capacity review ↗</a></div>'\n if($('jumpLift'))")
bundle.pages.equipment=bundle.pages.equipment.replace("Register · '+m.oem", "Register · '+(m.id===15?'"+reviewLink+"<br>Split lifts do not apply. ':'')+m.oem")
bundle.pages.evidence=bundle.pages.evidence.replace("const m=MACHINES_17[i]","const m=MACHINES_17[i]").replace("'+evidenceFor(r)+", "'+(i===14?'"+reviewLink+"':'')+evidenceFor(r)+")
const asset=file=>fs.readFileSync('ClientReview/'+file,'base64')
bundle.pages.drawings=read('drawings.template').replace('@@assets@@',()=>JSON.stringify({png:[1,2,3,4,5].map(i=>asset('MHFT-Sheet-'+i+'.png')),pdf:asset('MHFT-10_Dimensioned_3D_Review.pdf'),zip:asset('MHFT-10_Presentation_Images.zip')}))
const drawingLink='<a href="drawings.html">Client drawings ↗</a>'
for(const key of ['press','upend','cranes'])bundle.pages[key]=bundle.pages[key].replace('<nav>','<nav>'+drawingLink)
bundle.pages.layout=bundle.pages.layout.replace('RHF base &amp; capacity review ↗</a>','RHF base &amp; capacity review ↗</a><br>'+drawingLink)
const wlLoads=JSON.parse(read('wheel-loads.json'))
const wlData={loads:wlLoads,photos:JSON.parse(read('wheel-photos.json')),sheets:Object.fromEntries(wlLoads.map(([,id])=>[id,fs.readFileSync('wl'+id+'.png','base64')])),hero:asset('wstage0.png'),pdf:asset('MH-10000_Wheel_Review.pdf')}
bundle.pages.wheel=read('wheel.template').replace('@@data@@',()=>JSON.stringify(wlData))
bundle.pages.layout=bundle.pages.layout.replace("if($('jumpLift'))",`if(selected==='5')$('detail').innerHTML+='<div><a href="wheel.html">MH-10000 · Assembly review ↗</a></div>'
 if($('jumpLift'))`)
bundle.pages.drawings=bundle.pages.drawings.replace('<nav>','<nav><a href="wheel.html">Wheel · MH-10000 ↗</a>')
const studies=[0,11,12,13],samples=JSON.parse(read('wheel-samples.json'))
bundle.pages.settings=read('settings.template').replace('@@data@@',()=>JSON.stringify({images:studies.map(i=>asset('wstage'+i+'.png')),r:studies.map(i=>samples[i][2].map(r=>r.toFixed(2))),pdf:asset('Crane_Setup_Alternatives.pdf')}))
for(const key of ['upend','cranes','drawings','press'])bundle.pages[key]=bundle.pages[key].replace('<nav>','<nav><a href="settings.html">Plan A / B ↗</a>')
const machines=require('./foundation-data.js')
const opts=['Wheel','Axle'].map((line,b)=>'<optgroup label="'+line+' line">'+machines.filter(m=>m.b===b).map(m=>'<option value="'+m.no+'">'+m.no+' · '+m.name.replaceAll('&','&amp;')+'</option>').join('')+'</optgroup>').join('')
let s=originals[0]
s=s.slice(0,s.indexOf('</head>'))+read('final-home.template').replace('__OPTIONS__',opts)+s.slice(s.indexOf('<script>\n\'use strict\''))
s=s.replace("const home='layout'","const home='home'").replace(data(originals[0]),()=>JSON.stringify(bundle).replaceAll('<','\\u003c'))
s=s.replace("const aliases=",`const start=document.getElementById('start'),station=document.getElementById('station')
document.getElementById('plantImage').src=bundle.images[18]
document.getElementById('downloadReport').onclick=original
for(const box of document.querySelectorAll('.cards a>div'))box.insertAdjacentHTML('beforeend','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6h12v12"/></svg>')
function shortcuts(){
 const n=station.value
 document.getElementById('model').href='#equipment/'+Number(n)
 document.getElementById('sheet').href='#sheets/M'+n
 document.getElementById('source').href='#evidence/m'+n
}
station.onchange=shortcuts;shortcuts()
const aliases=`)
.replace(' let f=frames[key]',` start.hidden=key!=='home'
 if(!start.hidden)return
 let f=frames[key]`)
.replace('function jump(){if(anchor)f.contentDocument.getElementById(anchor)?.scrollIntoView()}',`function jump(){
 const doc=f.contentDocument
 if(key==='layout'&&/^wl5-[0-9]+$/.test(argument)){
 doc.getElementById('wheelLift').click()
 const sel=doc.getElementById('wheelPhase')
 sel.selectedIndex=Math.min(sel.options.length-1,Number(argument.slice(4)))
 sel.dispatchEvent(new Event('change'))
 }
 if(key==='layout'&&/^(wl|al)[AB]$/.test(argument)){
 const wheel=argument.startsWith('wl')
 doc.getElementById(wheel?'wheelLift':'mainLift').click()
 const slider=doc.getElementById('beat')
 slider.value=Math.floor(Number(slider.value))+(wheel?1.32:.36)
 slider.dispatchEvent(new Event('input'))
 doc.getElementById('plan'+argument[2]).click()
 }
 if(key==='upend'&&/^(wl|al)[AB]$/.test(argument))f.contentWindow.openLift(argument)
 const ref=anchor||(key==='cranes'&&argument)||(key==='evidence'&&/^m\\d\\d$/.test(argument)?argument:'')
 if(ref)doc.getElementById(ref)?.scrollIntoView()
 if(key==='equipment'&&argument==='gallery'&&!doc.querySelector('dialog[open]'))doc.getElementById('gallery')?.click()
 }`)
.replace("f.onload=()=>{connect(f);jump()}","f.onload=()=>{connect(f);if(!f.inert)jump()}")
.replace(' }else jump()',` }else{
 if(key==='equipment'&&!argument)f.contentDocument.querySelector('dialog[open]')?.close()
 jump()
 }`)
.replace('document.title=title+', "document.title=(key==='home'?'Wheel & axle forging lines':title)+")
s=s.replace("const aliases={","const aliases={'settings.html':'settings','wheel.html':'wheel','drawings.html':'drawings','upend.html':'upend','cranes.html':'cranes','press.html':'press',")
 .replace('<a href="#evidence">Sources</a></nav>','<a href="#evidence">Sources</a><a href="#wheel">MH-10000</a><a href="#press">MHFT-10</a><a href="#cranes">Lift study</a><a href="#upend">3D lift</a><a href="#drawings">Drawings</a><a href="#settings">Plans A/B</a></nav>')
 .replace('<div class="cards">','<a href="#settings" style="display:block;background:#006861;color:white;white-space:normal;margin-bottom:10px;border-radius:8px">Compare crane setups · Plan A / B for both presses →</a><div style="margin-bottom:12px;background:#144b75;color:white;border-radius:9px;display:flex;flex-wrap:wrap;justify-content:space-between"><a href="#wheel" style="white-space:normal">WHEEL &nbsp; / &nbsp; 05 &nbsp; MH-10000 · 80 t EOT + 100 t mobile →</a><a href="#layout/wl5-1">26 steps in 3D →</a></div><div style="margin:0 0 16px;background:#153b44;color:white;border-radius:9px"><a href="#press" style="display:flex;gap:12px;flex-wrap:wrap;align-items:center;white-space:normal"><span style="color:#86e2d3">AXLE &nbsp; / &nbsp; 15</span><span>MHFT-10 · Monoblock erection</span><span style="margin-left:auto">Review 13 slides →</span></a><a href="#drawings" style="display:block;background:#006960;color:white;white-space:normal">Client drawings · 350 t + 200 t · Five dimensioned sheets →</a><a href="#upend" style="display:block;background:#fbe8c6;color:#603709;white-space:normal;border-radius:0 0 8px 8px">3D Lift · Both presses · Plans A and B →</a></div><div class="cards">')
 .replace('</style>\n</head>', '</style>\n</head>')
 .replace('</head>','<style>@media(max-width:1390px){header small{display:none}nav{display:grid;grid-template-columns:repeat(6,1fr);text-align:center;flex:1}nav a{font-size:12px;padding:10px 0}}@media(max-width:1150px){header small{display:none}header{gap:8px}nav a{padding-inline:3px}}@media(max-width:650px){nav a{font-size:10px;padding:9px 0;min-width:0;white-space:normal}nav{gap:0}header{gap:0}}</style></head>')
assert.ok(s.includes('window.bundle=')&&s.includes('function jump()'))

fs.writeFileSync('../index.html',s)
console.log(Buffer.byteLength(s))


