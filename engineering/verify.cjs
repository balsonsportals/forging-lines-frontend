const {chromium}=require('playwright')
const fs=require('fs'),assert=require('node:assert/strict')
const live=process.argv.includes('live'),url=live?'https://balsonsportals.github.io/forging-lines-frontend/360/':require('url').pathToFileURL(__dirname+'/../360/index.html').href
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--disable-background-networking']})
try{
const p=await b.newPage({viewport:{width:1440,height:900}})
p.setDefaultTimeout(18000)
const errors=[]
p.on('pageerror',e=>{console.log('ERROR',e.stack.slice(0,300));errors.push(e.message)})
await p.goto(url,{timeout:90000})
const snap=async n=>{await p.waitForTimeout(180);await p.screenshot({path:require('path').join(require('os').tmpdir(),'balsons-360-'+n+'.png')})}
const goto=async k=>{await p.evaluate(k=>location.hash=k,k);await p.waitForTimeout(330)}
await p.locator('.hero').waitFor()
p.on('dialog',d=>d.accept())
const click=k=>p.locator('[data-act="'+k+'"]').first().click()
const val=(k,v)=>p.locator('#editor [name='+k+']').fill(String(v))
async function save(n){
 await p.locator('#editor button[type=submit]').click()
 await p.waitForFunction(n=>records.length===n,n)
}
for(let n=0;n<2;n++){await p.click('#top .primary');await p.locator('#editor').waitFor();await click('close')}
await goto('civil/5')
await click('new:Survey')
await val('title','Demo station')
await val('observedX',74505)
await save(1)
assert.deepEqual(await p.evaluate(()=>[records[0].machine,delta(records[0])]),['5',[5,null,null]])
console.log('Survey offset passed')
await goto('planning')
await click('new:Activity');await val('title','Demo start');await save(2)
await click('new:Progress update');await val('title','Demo update');await val('percent',64);await save(3)
await goto('dashboard');await snap('chart')
await goto('search');await click('new:Drawing');await val('title','Demo revision');await p.locator('input[name=attachment]').setInputFiles({name:'demo.txt',mimeType:'text/plain',buffer:Buffer.from('crux123')});await save(4)
await p.fill('#query','crux123');assert.ok((await p.innerText('#results')).includes('Demo revision'))
await goto('reports')
const download=p.waitForEvent('download')
await click('backup');const file=await (await download).path()
await p.evaluate(async()=>write([...records],true))
await p.setInputFiles('#restore',file)
await p.waitForFunction(()=>records.length===4)
if(live)await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,null,{timeout:120000})
await p.reload({timeout:120000});await p.waitForFunction(()=>records.length===4)
console.log('Activity, progress, doc search, backup + restore passed')
await goto('studio/15')
for(let k of ['measure','explode','cut'])await p.check('#'+k)
await p.locator('#model').click({position:{x:210,y:150}});await p.locator('#model').click({position:{x:350,y:150}});assert.ok((await p.innerText('#annotations')).includes('3D'))
await click('move:Walk');await click('move:ArrowUp');await click('move:Fit')
await goto('lift')
for(let i of ['5','15']){
 await p.selectOption('#liftMachine',i)
 await p.selectOption('#variant','A')
 const baseline=await p.innerText('#annotations')
 for(let plan of ['A','B','C']){
 await p.selectOption('#variant',plan)
 if(plan==='C'){await p.fill('#coord00','8');await p.locator('#coord00').blur()
 for(const [s,v] of [['#coord01','8.7'],['#rig01','8.1'],['#rig00','5']]){await p.fill(s,v);await p.locator(s).blur()}
 assert.match(await p.innerText('#annotations'),/trial cannot match/)
 await p.fill('#rig00','31');await p.locator('#rig00').blur()}
 for(let n of [0,60,100]){await p.locator('#pose').evaluate((el,n)=>{el.value=n;el.dispatchEvent(new Event('input'))},n)
 const s=await p.innerText('#annotations');assert.ok(s.length&&!s.includes('NaN'),s)}
 await click('play');await p.waitForTimeout(470);await click('play')
 if(plan==='B')await snap('lift'+i)
 }
 await p.selectOption('#variant','A');await p.locator('#pose').evaluate(el=>{el.value=32;el.dispatchEvent(new Event('input'))});assert.equal(await p.innerText('#annotations'),baseline)
}
await p.selectOption('#variant','C')
await click('saveRoute');await save(5)
assert.equal(await p.inputValue('#coord00'),'8')
assert.equal(await p.inputValue('#rig00'),'31')
assert.equal(await p.inputValue('#variant'),'C')
console.log('Studio measurement, section, both lifts A B C, trial coordinates, playback and save study passed')
for(let i=1;i<=17;i++){
 await goto('passport/'+i);assert.equal(await p.inputValue('#passMachine'),String(i))
 await goto('equipment/'+i)
 const img=p.frameLocator('iframe').locator('#detail #photo img')
 await img.waitFor({state:'attached'})
 assert.ok(await img.evaluate(async(el,i)=>{await el.decode();return el.naturalWidth>0&&el.src===window.parent.bundle.images[String(i).padStart(2,'0')]},i))
}
console.log('17 QR passports and machine details opened')
for(const w of [1440,390]){
 await p.setViewportSize({width:w,height:w>400?900:844})
 for(const k of ['wlA','wlB','alA','alB']){
 await goto('upend/'+k)
 await p.frameLocator('iframe').locator('#steps button:nth-child(2)').click()
 assert.equal(await p.evaluate(()=>document.querySelector('iframe').contentWindow.currentLift()),k)
 await p.locator('a[href^="#lift/"]').click()
 await p.locator('#variant').waitFor()
 assert.equal(await p.inputValue('#liftMachine'),k.startsWith('wl')?'5':'15')
 assert.equal(await p.inputValue('#variant'),'C')
 }}
console.log('4 embedded lifts at two widths passed')
assert.deepEqual(errors,[])
}finally{await b.close()}
})().catch(e=>{console.log(e.stack.slice(0,350));process.exitCode=1})
