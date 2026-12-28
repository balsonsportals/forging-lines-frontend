const phases=['Civil','Delivery','Mechanical','Hydraulics','Electrical','Commissioning']
const states=['Pending','Delivered','Erection','Alignment','Complete','Blocked']
const colors=['#a2b1b6','#1682d1','#ea9a24','#844fc0','#128657','#d83739']
const chip=(str,col)=>'<span class="pill"><span style="color:'+col+'">●</span> '+esc(str)+'</span>'
const clamp=v=>Math.max(0,Math.min(100,v))
function schedule(){
 const tasks=demo?rows.map((r,i)=>({id:'demo'+i,machine:String(r.i),title:r.name,start:day(today,i*3-32),end:day(today,i*3-18),phase:phases[i%6],status:i===8?'Blocked':'Open',critical:i%4===0?'Yes':'No'})):records.filter(r=>r.type==='Activity')
 const dates=[today,...tasks.flatMap(r=>[r.start,r.end])].sort()
 const from=dates[0],to=dates.at(-1),days=Math.max(1,Math.round((Date.parse(to)-Date.parse(from))/86400000))
 const pos=d=>Math.round((Date.parse(d)-Date.parse(from))/86400000)
 const plan=(r,d)=>clamp(100*(pos(d)-pos(r.start)+1)/(pos(r.end)-pos(r.start)+1))
 function actual(r,d){
 if(d>today)d=today
 if(demo)return clamp(Math.floor(plan(r,day(d,-(+r.machine%4)*2))/5)*5)
 const a=records.filter(u=>u.type==='Progress update'&&u.activity===r.id&&u.date<=d).sort((a,b)=>b.date.localeCompare(a.date))[0]
 return a?clamp(+a.percent):null
 }
 function mean(fn,d= today,subset=tasks){
 const v=subset.map(r=>fn(r,d))
 return v.length&&v.every(n=>n!=null)?Math.round(v.reduce((a,b)=>a+b,0)/v.length):null
 }
 const stage=(id,d,planned=false)=>{
 const group=tasks.filter(r=>+r.machine===id)
 if(!group.length)return -1
 if(!planned&&group.some(r=>r.status==='Blocked'&&r.start<=d))return 5
 const n=mean(planned?plan:actual,d,group)
 return n==null?-1:n===100?4:n>=75?3:n>=35?2:n>0?1:0
 }
 return {tasks,from,to,days,pos,plan,actual,mean,stage}
}
function home(){
 const issues=records.filter(r=>!['Closed','Superseded'].includes(r.status)&&['Site issue','NCR','Punch item','Constraint'].includes(r.type))
 return '<div class="stack"><div class="hero"><div><img class="mobileLogo" style="display:none" src="'+document.querySelector('.brand img').src+'" alt="BALSONS"><small>Jupiter &nbsp; / &nbsp; Project workspace</small><h2>Forging lines<br><em>Engineering 360</em></h2><p>17 machine groups across the wheel and axle lines. Explore the plant or open a machine passport.</p><div class="row">'+A('studio','Explore 3D studio →','primary')+A('tour','Present')+'</div><div id="mobileInstall"></div></div><img src="'+bundle.images[18]+'" alt="Wheel and axle plant"></div><div class="strip"><small>Press studies</small>'+Atext('upend/wlA','MH-10000 · Wheel')+Atext('upend/alA','MHFT-10 · Axle')+'<span class="spacer"></span>'+Atext('lift','Trial crane setup')+Atext('settings','Plans A / B ↗')+'</div><div class="tiles">'+tile('passport','Assets','17','Machine passports')+tile('planning','Schedule',records.filter(r=>r.type==='Activity').length,'Local activities')+tile('field','Site records',records.length,'Stored on this device')+tile('field','Open items',issues.length,'Issues, NCRs & constraints')+'</div><div class="pair"><div class="panel"><h2>Machine access</h2><p>Open the register, field sheets and source material.</p><div class="row">'+machine('homeMachine',lastMachine)+B('pass','Passport →','primary')+'</div></div><div class="panel"><h2>Engineering library</h2><p>Illustrative models only. No lift approval or field verification.</p><div class="row">'+A('equipment/gallery','Gallery')+A('evidence','OEM sources')+A('search','Document control')+'</div></div></div>'+storageNote()+'</div>'
}
function Atext(k,t){return '<a href="#'+k+'">'+t+'</a>'}
function storageNote(){return '<div class="hint">'+(db?'Local records stay in this browser. Export backups before clearing site data. Use non-sensitive data only.':'Storage is unavailable. Local records cannot be saved here.')+'</div>'}
const pct=n=>n===null?'—':Math.round(n)+'%'
function dashboard(){
 const {tasks,from,days,plan,actual,mean,stage}=schedule()
 const path=(fn,n)=>Array.from({length:41},(_,i)=>[i*12,mean(fn,day(from,Math.round(i*days/40)))]).filter(([x,y])=>y!=null&&x<=n).map(([x,y],i)=>(i?'L':'M')+(x+30)+' '+(158-y*1.4)).join(' ')
 const lines=[0,25,50,75,100].map(v=>'<text x="0" y="'+(162-v*1.4)+'" font-size="11">'+v+'</text><path d="M30 '+(158-v*1.4)+'h480" stroke="#cfdadd"/>').join('')
 const lateTasks=tasks.filter(r=>r.end<today&&actual(r,today)!==100)
 return '<div class="stack"><div class="row">'+demoButton()+A('planning','4D timeline')+B('print','Print / PDF')+'</div>'+demoNote()+'<div class="tiles">'+tile('planning','Planned',pct(mean(plan)),today)+tile('planning','Recorded',pct(mean(actual)),'Equal activity weighting')+tile('planning','Past due',lateTasks.length,'Includes missing readings')+tile('field','Local field logs',records.filter(r=>r.type==='Daily progress').length,'Daily reports')+'</div><div class="pair"><div class="panel"><h2>Progress S-curve</h2><p>Planned in teal · recorded in orange</p><svg class="chart" viewBox="0 0 524 190">'+lines+'<path d="'+path(plan,480)+'" fill="none" stroke="#007684" stroke-width="3"/><path d="'+path(actual,480*(Date.parse(today)-Date.parse(from))/86400000/days)+'" fill="none" stroke="#d66b2c" stroke-width="3"/>'+(mean(actual)!=null?'<circle cx="'+(30+480*(Date.parse(today)-Date.parse(from))/86400000/days)+'" cy="'+(158-mean(actual)*1.4)+'" r="4" fill="#d66b2c"/>':'')+'<text x="30" y="182" font-size="12">'+from+'</text><text x="510" y="182" text-anchor="end" font-size="12">'+day(from,days)+'</text></svg></div><div class="panel"><h2>Work by phase</h2>'+table(['Phase','Plan','Actual'],phases.map(p=>{const a=tasks.filter(r=>r.phase===p);return [p,pct(mean(plan,today,a)),pct(mean(actual,today,a))]}))+'</div></div><div class="panel"><h2>Four-week lookahead</h2><p>Includes ongoing work and explicitly marked critical activities.</p>'+taskTable(tasks.filter(r=>r.start<=day(today,28)&&r.end>=today))+'</div><div class="panel"><h2>Local delays & resources</h2>'+reg(records.filter(r=>r.type==='Constraint'||r.status==='Blocked'||r.type==='Daily progress'))+'</div></div>'
}
const demoButton=()=>B('demo',demo?'Return to local data':'Explore sample schedule')
const demoNote=()=>demo?'<div class="warn">DEMO · Invented planning dates and progress. No project status implied.</div>':'<div class="hint">Local activities only. Missing updates appear as —. Add a dated progress update to each activity to calculate an overall actual.</div>'
function taskTable(tasks){
 const {actual,from,days,pos}=schedule()
 return tasks.length?table(['Activity','Start','Finish','Plan / actual','Result',''],tasks.map(r=>[esc(r.title)+(r.critical==='Yes'?' ★':''),esc(r.start),esc(r.end),'<div class="gantt"><i style="left:'+100*pos(r.start)/(days+1)+'%;width:'+100*(pos(r.end)-pos(r.start)+1)/(days+1)+'%"></i><b style="left:'+100*pos(r.start)/(days+1)+'%;width:'+((pos(r.end)-pos(r.start)+1)*(actual(r,today)||0)/(days+1))+'%"></b></div>',pct(actual(r,today)),demo?'Demo':B('edit:'+r.id,'Edit')])):'<p>No activities here yet.</p>'
}
function passport(){
 const r=getRow(arg||lastMachine),meta=studio.meta[r.i-1];lastMachine=r.i
 const qrSVG='<svg class="qr" viewBox="-4 -4 49 49" aria-label="Public passport link" role="img"><path d="'+qr[r.i-1].map((line,j)=>[...line].map((bit,i)=>bit==='1'?'M'+i+' '+j+'h1v1h-1z':'').join('')).join('')+'"/></svg>'
 return '<div class="stack"><div class="row">'+machine('passMachine',r.i)+A('studio/'+r.i,'Inspect in 3D','primary')+A('equipment/'+r.i,'OEM study')+B('new:Inspection','Add inspection')+B('print','Print passport')+'</div><div class="pair"><div class="panel"><small>'+(r.b?'Axle':'Wheel')+' · '+r.no+'</small><h2>'+esc(r.name)+'</h2><p>'+esc(meta.oem)+' · Register attribution</p><img class="photo" src="'+bundle.images[r.no]+'" alt="Register illustration"><p>'+esc(meta.name)+'</p>'+A('evidence/m'+r.no,'Evidence & gaps')+'</div><div class="panel"><div class="row">'+qrSVG+'<div><small>Machine '+r.no+'</small><h3>Scan to open</h3><p>Local entries stay private to this browser.</p></div></div><h3>Grid '+r.n+'/'+r.l+' · '+r.type+'</h3><p>'+esc(r.note)+' '+esc(r.check)+'</p>'+A('sheets/M'+r.no,'Field sheet')+' '+A('civil/'+r.i,'Survey')+' '+(r.i===5||r.i===15?A(r.i===5?'wheel':'press','Assembly dossier'):'')+'</div></div><div class="panel"><h2>Illustrative component register</h2><p>'+esc(studio.parts(r.i).join(' · '))+'</p><p>See original assembly studies for available transport weights. Unconfirmed component loads remain open.</p></div><div class="panel"><h2>Site history & documents</h2>'+reg(records.filter(x=>+x.machine===r.i))+'</div></div>'
}
function civilPage(){
 if(arg)filterId=lastMachine=getRow(arg).i
 const list=current().filter(r=>civil.includes(r.type))
 return '<div class="stack"><div class="row">'+machine('filterMachine',filterId,true)+civil.map(t=>B('new:'+t,'+ '+t)).join('')+'</div><div class="strip">'+Atext('foundations','3D foundations')+Atext('sheets','Field sheets')+B('original','Original survey PDF')+B('print','Print review')+'</div><div class="warn">Drawing-local coordinates in mm. Deviations are measured minus reference. Flag colours use the entered review threshold only.</div><div class="panel"><h2>Deviation map</h2>'+table(['Group','Point','ΔX','ΔY','ΔZ','Threshold',''],list.map(r=>[getRow(r.machine).no,esc(r.point),...delta(r).map(n=>n==null?'—':'<span style="padding:4px;background:'+(r.tolerance?Math.abs(n)>+r.tolerance?'#ffc4b8':'#c5f2e7':'#eee')+'">'+n+'</span>'),esc(r.tolerance||'—'),B('view:'+r.id,'Details')]))+(list.length?'':'<p>Add a survey reading or an anchor point to compare coordinates.</p>')+'</div><div class="panel"><h2>Foundation register</h2>'+table(['Machine','Grid','Offset X / Y','Basis',''],rows.filter(r=>!filterId||r.i===filterId).map(r=>[esc(r.name),r.n+'/'+r.l,r.dx+' / '+r.dy,r.type,A('sheets/M'+r.no,'Sheet')]))+'</div></div>'
}
function field(){
 const typesHere=page==='safety'?safety:page==='quality'?quality:types
 const list=current().filter(r=>typesHere.includes(r.type))
 return '<div class="stack"><div class="row">'+machine('filterMachine',filterId,true)+sel('filterType',[['','All types'],...typesHere],'','Type')+B('create','New record','primary')+B('print','Print / PDF')+'</div>'+storageNote()+'<div class="tiles">'+['Open','Blocked','For review','Closed'].map(s=>tile(page,s,list.filter(r=>r.status===s).length,'Recorded items')).join('')+'</div><div class="panel"><h2>Due within 30 days or overdue</h2>'+reg(list.filter(r=>r.due&&r.due<=day(today,30)&&!['Closed','Superseded'].includes(r.status)))+'</div><div class="panel"><h2>Local register</h2><div id="localList">'+reg(list)+'</div></div></div>'
}
function reports(){
 const list=current()
 return '<div class="stack"><div class="row noprint">'+machine('filterMachine',filterId,true)+B('print','Print / Save PDF','primary')+B('csv','All records CSV')+B('backup','Export backup')+B('import','Merge backup')+'<input hidden type="file" id="restore" accept=".json"></div><div class="warn noprint">Backups include every local record and attachment. Keep them private. To move devices, export and merge the JSON backup. Newer versions of matching records win. Deletions do not transfer.</div><div class="panel"><img width="114" alt="BALSONS" src="'+document.querySelector('.brand img').src+'"><h2>Project review · '+today+'</h2><p>Jupiter · '+(filterId?esc(getRow(filterId).name):'Both lines')+' · Local observations only</p><div class="grid"><div>Records <b>'+list.length+'</b></div><div>Overdue <b>'+list.filter(late).length+'</b></div><div>Blocked <b>'+list.filter(r=>r.status==='Blocked').length+'</b></div></div></div>'+list.map(r=>'<article class="panel"><small>'+esc(r.date)+' / '+getRow(r.machine).no+' / '+esc(r.type)+'</small><h2>'+esc(r.title)+'</h2><p>'+esc([r.owner,r.status,r.area,r.due].filter(Boolean).join(' · '))+'</p><p>'+esc([r.notes,r.output,r.crew&&r.crew+' people',r.equipment,r.delay,r.reference,r.result,r.changes,r.percent&&r.percent+'%'].filter(Boolean).join(' · '))+'</p>'+(civil.includes(r.type)?'ΔX / Y / Z in mm · '+delta(r).map(n=>n??'—').join(' / '):'')+files(r)+'</article>').join('')+'</div>'
}
