const openDB=()=>new Promise((resolve,reject)=>{
 const q=indexedDB.open('balsons-360-local',1)
 q.onupgradeneeded=()=>q.result.createObjectStore('records',{keyPath:'id'})
 q.onsuccess=()=>{db=q.result;resolve()};q.onerror=()=>reject(q.error)
})
async function load(){
 records=await new Promise((resolve,reject)=>{
 const req=db.transaction('records').objectStore('records').getAll()
 req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)
 })
 records.sort((a,b)=>b.modified.localeCompare(a.modified))
}
async function write(list,remove=false){
 if(!db)throw Error('Browser storage unavailable')
 await new Promise((resolve,reject)=>{
 const tx=db.transaction('records','readwrite'),store=tx.objectStore('records')
 for(const r of list)if(remove)store.delete(r.id);else store.put(r)
 tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error||Error('Could not save'))
 })
 await load()
}
const fileData=f=>new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(f)})
const input=(name,title,value='',type='text',attributes='')=>'<label>'+esc(title)+'<input name="'+name+'" type="'+type+'" value="'+esc(value)+'" '+attributes+'></label>'
const selectField=(name,title,values,v)=>'<label>'+title+'<select name="'+name+'">'+opts(values,v)+'</select></label>'
const extraFields=(r,t)=>{
 const N=(k,l,attr='')=>input(k,l,r[k],'number','step="any" '+attr)
 const T=(k,l)=>input(k,l,r[k])
 let s=''
 if(civil.includes(t)){
 const m=getRow(r.machine)
 s=T('point','Point / anchor ID')+N('tolerance','Review threshold · mm','min="0"')
 for(const [k,title,def] of [['X','X',m.x],['Y','Y',m.y],['Z','Elevation','']]){
 s+=input('design'+k,'Reference '+title+' · mm',r['design'+k]??(t==='Survey'?def:''),'number','step="any"')+N('observed'+k,'Measured '+title+' · mm')}
 s+='<span class="muted wide">X/Y use drawing-local axes. Survey defaults are model centres. Confirm the benchmark and reference before entering measurements.</span>'
 }
 if(t==='Activity')s=input('start','Planned start',r.start||today,'date','required')+input('end','Planned finish',r.end||day(today,7),'date','required')+selectField('phase','Phase',phases,r.phase)+selectField('critical','Critical activity',['No','Yes'],r.critical)
 if(t==='Progress update')s=selectField('activity','Linked activity',records.filter(a=>a.type==='Activity'&&a.machine===r.machine).map(a=>[a.id,a.title]),r.activity)+N('percent','Cumulative actual %','min="0" max="100" required')+'<span class="wide muted">Create an activity for the selected machine first. Use one cumulative reading per date.</span>'
 if(t==='Daily progress')s=N('crew','People on shift','min="0"')+T('equipment','Equipment deployed')+T('output','Work completed')+T('delay','Delays / constraints')
 if(docTypes.includes(t))s=T('reference','Document number')+T('revision','Revision')+T('source','Issuer / provenance')+T('changes','Revision changes')
 if(t==='Load chart')s+=T('model','Crane & configuration')+N('radius','Listed radius · m','min="0" required')+N('boom','Listed boom · m','min="0" required')+N('rating','Chart entry · t','min="0" required')+'<span class="wide warn">One source row per entry. No interpolation, approval or safe working load calculation.</span>'
 if(quality.includes(t)||safety.includes(t))s+=T('reference','Reference / certificate')+T('result','Inspection findings')+'<div class="wide">'+['Document checked','Site observation recorded','Follow-up assigned'].map((t,i)=>'<label class="check"><input name="tick'+i+'" type="checkbox" '+(r['tick'+i]?'checked':'')+'>'+t+'</label>').join('')+'</div>'
 return s
}
function edit(id,type='Daily progress',mid=['field','civil','quality','safety'].includes(page)?filterId||lastMachine:lastMachine){
 const r=pick(id)||{type,machine:String(mid),date:today,status:'Open'}
 const nm=String(r.machine)
 showModal('<form class="stack" id="editor"><div class="row"><h2>'+(id?'Edit record':'New record')+'</h2><span class="spacer"></span>'+closeButton+'</div><div class="fields">'+selectField('machine','Machine',machines,nm)+selectField('type','Record type',types,r.type)+input('title','Title',r.title,'text','required maxlength="130"')+input('date','Record date',r.date,'date','required')+selectField('status','Status',statuses,r.status)+input('owner','Responsible person',r.owner)+input('due','Due / expiry date',r.due,'date')+input('area','Area or grid reference',r.area)+'</div><div class="fields" id="extra"></div><label>Notes / searchable transcript<textarea name="notes">'+esc(r.notes)+'</textarea></label><div class="fields">'+input('photo','Take a site photo','','file','accept="image/jpeg,image/png,image/webp" capture="environment"')+input('attachment','Attach PDF, image or text','','file','accept="application/pdf,image/jpeg,image/png,image/webp,text/plain"')+'</div><div class="row">'+B('audio','Record voice note')+'<span id="audioState"></span></div><details><summary>Signature · acknowledgement only</summary><canvas width="900" height="170" id="sig"></canvas>'+B('clearSig','Clear signature')+'</details><div class="muted">This browser only. Existing attachments stay unless replaced. Use non-sensitive review data. No formal sign-off.</div><div id="formError" role="alert"></div><div class="row">'+(id?B('remove:'+id,'Delete'):'')+'<span class="spacer"></span><button class="primary" type="submit">Save record</button></div></form>')
 const form=$('editor'),f=form.elements
 function extra(){const k=f.type.value
 $('extra').innerHTML=extraFields(k===r.type&&f.machine.value===nm?r:{machine:f.machine.value},k)
 const a=f.namedItem('activity');if(a)a.required=true}
 f.type.onchange=f.machine.onchange=extra;extra()
 let signature=r.signature,recording=r.recording,dirty=false,draw=false
 const sig=$('sig'),pen=sig.getContext('2d')
 if(signature){let im=new Image();im.onload=()=>pen.drawImage(im,0,0);im.src=signature}
 sig.onpointerdown=e=>{draw=true;dirty=true;sig.setPointerCapture(e.pointerId);pen.beginPath();pen.lineWidth=3;pen.moveTo(e.offsetX*900/sig.clientWidth,e.offsetY*170/sig.clientHeight)}
 sig.onpointermove=e=>{if(draw){pen.lineTo(e.offsetX*900/sig.clientWidth,e.offsetY*170/sig.clientHeight);pen.stroke()}}
 sig.onpointerup=sig.onpointercancel=()=>draw=false
 actions.clearSig=()=>{pen.clearRect(0,0,900,170);signature=null;dirty=false}
 actions.audio=async(_,b)=>{
 if(voice?.state==='recording'){stopAudio();return}
 try{
 stream=await navigator.mediaDevices.getUserMedia({audio:true})
 if(!modal.open||!form.isConnected)return stopAudio()
 voice=new MediaRecorder(stream);let blobs=[]
 voice.ondataavailable=e=>blobs.push(e.data)
 voice.onstop=async()=>{recording=await fileData(new Blob(blobs,{type:blobs[0]?.type||'audio/webm'}));b.textContent='Record again';if(form.isConnected){$('audioState').textContent='Voice note attached';form.querySelector('[type=submit]').disabled=false}}
 voice.start();b.textContent='Stop recording';$('audioState').textContent='Recording locally';form.querySelector('[type=submit]').disabled=true
 }catch{stopAudio();$('audioState').textContent='Microphone unavailable or permission denied'}
 }
 form.onsubmit=async e=>{
 e.preventDefault()
 try{
 const fields=Object.fromEntries([...new FormData(form)].filter(([,v])=>typeof v==='string'))
 if(id&&records.some(a=>a.activity===id)&&(fields.type!=='Activity'||fields.machine!==r.machine))throw Error('This activity has linked progress. Keep its machine and record type or remove the updates first.')
 if(fields.end&&fields.start>fields.end)throw Error('Finish must follow start.')
 if(fields.type==='Progress update'&&!fields.activity)throw Error('Create an activity first.')
 const submit=form.querySelector('button[type=submit]')
 if(submit.disabled)return
 submit.disabled=true
 const item={id:id||crypto.randomUUID(),modified:new Date().toISOString(),...fields,signature:dirty?sig.toDataURL():signature,recording}
 for(const k of ['photo','attachment']){
 const file=f[k].files[0]
 if(file&&file.size>25*1024*1024)throw Error('Use attachments under 25 MB each.')
 if(file&&!/^(application\/pdf|image\/(jpeg|png|webp)|text\/plain)$/.test(file.type))throw Error('Unsupported attachment.')
 item[k]=file?await fileData(file):r[k];item[k+'Name']=file?.name||r[k+'Name']
 if(k==='attachment')item.text=file?(file.type==='text/plain'?(await file.text()).slice(0,100000):''):r.text
 }
 await write([item]);demo=false;lastMachine=+fields.machine;modal.close();if(page==='field'&&arg==='new')history.replaceState(null,'','#field')
 render();toast('Saved on this device')
 }catch(err){form.querySelector('button[type=submit]').disabled=false;form.querySelector('#formError').textContent=err.message}
 }
}
function delta(r){
 return ['X','Y','Z'].map(k=>r['observed'+k]!==''&&r['observed'+k]!=null&&r['design'+k]!==''&&r['design'+k]!=null?+(+r['observed'+k]-r['design'+k]).toFixed(3):null)
}
function late(r){return r.due&&r.due<today&&!['Closed','Superseded'].includes(r.status)}
function reg(list){
 return list.length?table(['Machine','Record','Date','Status','Owner','Due / expiry',''],list.map(r=>[getRow(r.machine).no,'<strong>'+esc(r.title)+'</strong><br>'+esc(r.type),esc(r.date),'<span class="pill">'+esc(r.status)+'</span>',esc(r.owner),late(r)?'<span class="warn">'+esc(r.due)+'</span>':esc(r.due),B('view:'+r.id,'Open')])):'<div class="hint">No matching local records.</div>'
}
function files(r){
 return ['photo','attachment','signature','recording'].map(k=>{
 const src=r[k];if(!src)return ''
 if(/^data:image\/(png|jpeg|webp);base64,/.test(src))return '<img class="photo" alt="'+k+'" src="'+esc(src)+'">'
 if(/^data:audio\//.test(src))return '<audio controls style="max-width:100%" src="'+esc(src)+'"></audio>'
 if(/^data:(application\/pdf|text\/plain);base64,/.test(src))return '<a class="file" href="'+esc(src)+'" download="'+esc(r[k+'Name'])+'">Download '+esc(r[k+'Name'])+'</a>'
 return ''
 }).join('')
}
const common={
 close:()=>modal.close(),edit:id=>edit(id),new:t=>edit(null,t||'Daily progress'),print:()=>print(),
 async remove(id){
 if(records.some(r=>r.activity===id))return $('formError').textContent='Remove linked progress updates first.'
 if(confirm('Delete this local record and its attachments?')){await write([{id}],true);modal.close();render()}
 },
 view(id){const r=pick(id);if(!r)return
 showModal('<div class="row"><h2>'+esc(r.title)+'</h2><span class="spacer"></span>'+B('edit:'+id,'Edit')+closeButton+'</div>'+table(['Field','Value'],Object.entries(r).filter(([k,v])=>v&&!['photo','attachment','signature','recording','id','text'].includes(k)).map(([k,v])=>[esc(k),esc(k==='activity'?pick(v)?.title:v)]))+files(r))},
 backup(){download('Engineering360-'+today+'.json',new Blob([JSON.stringify({format:'balsons360-1',records})],{type:'application/json'}))},
 csv(){const keys=[...new Set(records.flatMap(r=>Object.keys(r)))].filter(k=>!['recording','signature','photo','attachment','text'].includes(k))
 const field=s=>'"'+String(s??'').replace(/^[=+@\-\t\r]/,"'$&").replaceAll('"','""')+'"'
 download('Register-'+today+'.csv',new Blob(['\uFEFF'+[keys,...records.map(r=>keys.map(k=>r[k]))].map(r=>r.map(field).join(',')).join('\r\n')],{type:'text/csv'}))},
 import:()=>$('restore').click()
}
async function restore(file){
 try{const a=JSON.parse(await file.text())
 if(a.format!=='balsons360-1'||!Array.isArray(a.records)||a.records.some(r=>!r||!Object.values(r).every(v=>v==null||typeof v==='string')||!/^([a-f0-9-]{36})$/.test(r.id)||!types.includes(r.type)||!rows[+r.machine-1]||typeof r.modified!=='string'||typeof r.title!=='string'||!/^\d{4}-\d\d-\d\d$/.test(r.date)||!statuses.includes(r.status)||r.type==='Activity'&&(!Number.isFinite(Date.parse(r.start))||!Number.isFinite(Date.parse(r.end))||r.start>r.end)))throw Error('Invalid backup')
 const validDay=s=>/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&day(s,0)===s
 const seen=new Set()
 for(const r of a.records){
 if(seen.has(r.id)||!validDay(r.date)||!Number.isFinite(Date.parse(r.modified))||r.due&&!validDay(r.due)||r.type==='Activity'&&(!validDay(r.start)||!validDay(r.end)))throw Error('Invalid dates or duplicate IDs in backup')
 seen.add(r.id)
 }
 const changes=a.records.filter(r=>!pick(r.id)||r.modified>pick(r.id).modified)
 const merged=new Map([...records,...changes].map(r=>[r.id,r]))
 for(const r of merged.values())if(r.type==='Progress update'){
 const task=merged.get(r.activity)
 if(!task||task.type!=='Activity'||task.machine!==r.machine||!r.percent?.trim()||!(+r.percent>=0&&+r.percent<=100))throw Error('Backup contains an invalid progress update. Check its activity, machine and percentage.')
 }
 if(confirm('Merge '+changes.length+' new or newer records? Matching older copies will be replaced.')){await write(changes);render();toast('Backup merged')}
 }catch(e){toast(e.message)}
}
