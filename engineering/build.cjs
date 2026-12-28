const fs=require('fs'),path=require('path')
process.chdir(__dirname)
const read=n=>fs.readFileSync(n,'utf8').replace(/^\uFEFF/,'')
const old=read('../index.html'),bundle=JSON.parse(old.split('const bundle=window.bundle=')[1].split('\n')[0])
const shell=old.slice(old.lastIndexOf('const aliases='),old.lastIndexOf('function original()'))+old.slice(old.lastIndexOf('function connect('),old.lastIndexOf('function openPage()'))
const src=read('../src/machine-grid.js')
let raster=src.slice(src.indexOf('const surface='),src.indexOf('function paintPads')).replace('if(z<=depth[i])continue','if(z<=depth[i]||cut&&((z-(center[0]*s+center[1]*c)*v)*m-((y+.5)/ratio-H/2-dy)*v/S+cy*v*v)>limit)continue')
raster=raster.replace('const [cx,cy]=project','const [cx,pixelY]=project').replace('=cy*ratio','=pixelY*ratio').replace('pt[3*n]=',`if(walk){
 const a=x+r.x-center[0],b=z+r.y-center[1],f=-(a*s+b*c)
 pt[3*n]=ratio*(W/2+S*(a*c-b*s)/f)
 pt[3*n+1]=ratio*(H*.57-S*(y-cy)/f)
 pt[3*n+2]=f<.2?-Infinity:1/f
 continue
 }
 pt[3*n]=`).replace('let ax=pt','if(walk&&!Number.isFinite(pt[2]+pt[5]+pt[8]))continue;let ax=pt')
const libs=['foundation-data','catalog','plant','lifts','yard','mhft-lift','wheel-press'].map(x=>read('../src/'+x+'.js').replace('const X=x+3.38*s','const X=x+(a.spread||6.76)*.5*s')
 .replace('x+s*1.72,1.09,Z,3.4','x+s*(a.spread||6.76)*.25,1.09,Z,(a.spread||6.76)*.5+.02')
 .replace('const high=a.wheel','const defaultHeight=a.wheel')
 .replace('const upper=make',`const top=a.length?3.14+Math.sqrt(Math.max(0,a.length**2-(reach+.89)**2)):defaultHeight
 a.unmatched=!!a.length&&(a.length<=reach+.89||top<point[1]+3+(a.wheel?0:smooth(.91,1)*(a.name==='A'?3:10.4)))
 const high=a.high=a.unmatched?defaultHeight:top
 const upper=make`)).join('\n;\n')
const model='const studio=(()=>{\n'+libs+'\n'+read('scene.js').replace('/* RASTER */',()=>raster)+'\n})()'
const code=[model,shell,read('ui.js'),read('data.js'),read('views.js'),read('start.js')].join('\n;\n')
const logo='data:image/jpeg;base64,'+fs.readFileSync('../src/balsons-logo.jpg','base64')
const html=read('shell.html').replace('@@style@@',()=>read('style.css')).replace('@@app@@',()=>read('../src/app-install.template').replace("links.insertAdjacentHTML('afterend'","links.insertAdjacentHTML('beforeend'").replaceAll('Install BALSONS','Install Engineering 360').replace("document.querySelector('#start .links')","document.querySelector('#installSlot')").replaceAll('content="BALSONS"','content="BALSONS 360"')).replace('@@logo@@',logo).replace('@@code@@',()=>('const bundle=window.bundle='+JSON.stringify(bundle).replaceAll('<','\\u003c')+';\nconst qr='+read('qr.json')+';\n'+code).replace(/<\/script/gi,'<\\/script'))
const out='../360/'
fs.mkdirSync(out+'icons',{recursive:true})
const manifest=JSON.parse(read('../manifest.webmanifest'))
Object.assign(manifest,{name:'BALSONS Engineering 360',short_name:'BALSONS 360',description:'Local project records, civil surveys, planning and interactive press studies.',shortcuts:[['3D studio','studio'],['Field records','field'],['Lift centre','lift']].map(([name,id])=>({name,url:'./#'+id}))})
fs.writeFileSync(out+'manifest.webmanifest',JSON.stringify(manifest,null,2))
for(const f of fs.readdirSync('../icons'))fs.copyFileSync('../icons/'+f,out+'icons/'+f)
const worker=read('../src/service-worker.template').replace('balsons-forging-lines-','balsons-360-').replace("const STORE = PREFIX + VERSION","const STORE = PREFIX + VERSION")
const version=require('node:crypto').createHash('sha256').update(html).update(worker).update(JSON.stringify(manifest)).digest('hex').slice(0,20)
fs.writeFileSync(out+'sw.js',worker.replace('@@length@@',Buffer.byteLength(html)).replace('@@version@@',version))
fs.writeFileSync(out+'index.html',html)
console.log(version,Buffer.byteLength(html))
