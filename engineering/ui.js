const $=id=>document.getElementById(id),out=$('content'),modal=$('modal'),slot=$('installSlot'),rows=studio.rows
const groups={
 'Project':[['home','Overview','M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z'],['dashboard','Dashboard','M4 20V9M12 20V4M20 20V12'],['planning','4D planning','M3 4v16h18M6 7h8M10 11h10M7 15h6'],['passport','Passports','M3 4h18v16H3z M7 8h3v3H7z M14 9h4 M7 15h11']],
 'Engineering':[['studio','3D studio','M12 2l9 5v10l-9 5-9-5V7z M3 7l9 5 9-5 M12 12v10'],['layout','Erection & forging','M3 12h18M12 3v18M4 4l16 16M4 20L20 4'],['lift','Crane centre','M4 21V3h3v18M1 7h22l-8-4H6M18 7v9q4 4 0 5'],['upend','3D lift','M4 5h16M12 5v7l6 5-6 5-6-5 6-5'],['civil','Civil survey','M12 2v20M2 12h20M19 12a7 7 0 1 1-14 0 7 7 0 0 1 14 0']],
 'Site':[['field','Field records','M6 5H3v17h18V5h-3 M8 2h8v5H8zM7 14l3 3 7-7'],['quality','Quality','M3 12l6 6L21 6'],['safety','Safety','M12 2l9 4v7q-1 5-9 9-8-4-9-9V6zM8 12l3 3 5-6'],['search','Documents','M3 3h8l3 4h8v13H3z'],['reports','Reports & data','M5 2h10l5 5v15H5zM8 11h9M8 15h7'],['tour','Presentation','M2 4h20v13H2z M12 17v5M8 22h8M10 8l5 3-5 3z']]}
const names={...Object.fromEntries(Object.values(groups).flat().map(([a,b])=>[a,b])),equipment:'Machine library',press:'MHFT-10 review',wheel:'MH-10000 review',sheets:'Field sheets',evidence:'Source register',cranes:'Axle lift study',settings:'Compare A / B',drawings:'Axle drawings',foundations:'Foundations'}
$('menu').innerHTML=Object.entries(groups).map(([k,g])=>'<small>'+k+'</small>'+g.map(([id,title,path])=>'<a href="#'+id+'"><svg viewBox="0 0 24 24"><path d="'+path+'"/></svg>'+title+'</a>').join('')).join('')
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const A=(k,t,cls='')=>'<a class="btn '+cls+'" href="#'+k+'">'+esc(t)+'</a>'
const B=(k,t,cls='')=>'<button type="button" data-act="'+k+'" class="'+cls+'">'+esc(t)+'</button>'
const opts=(list,val)=>list.map((o,i)=>{let [v,t]=Array.isArray(o)?o:[o,o];return '<option value="'+esc(v)+'" '+(String(v)===String(val)?'selected':'')+'>'+esc(t)+'</option>'}).join('')
const sel=(id,values,value,label=id)=>'<select aria-label="'+label+'" id="'+id+'">'+opts(values,value)+'</select>'
const machines=rows.map(r=>[r.i,r.no+' · '+r.name])
const getRow=id=>rows[Number(id)-1]||rows[4]
const machine=(id,v,all=false)=>sel(id,all?[[0,'All machines'],...machines]:machines,v,'Machine')
const table=(headers,body)=>'<div class="scroll"><table><thead><tr>'+headers.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+body.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const tile=(k,h,v,p)=>'<a class="tile" href="#'+k+'"><small>'+esc(h)+'</small><b>'+esc(v)+'</b><p>'+esc(p)+'</p></a>'
let page='',arg='',lastMachine=5,dispose=()=>{},messageTimer,records=[],db,frame,actions={},demo=false,filterId=0
function toast(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(messageTimer);messageTimer=setTimeout(()=>$('toast').hidden=true,4200)}
function go(k){if(location.hash==='#'+k)render();else location.hash=k}
function original(){download('Machine-survey.pdf',new Blob([Uint8Array.from(atob(bundle.pdf),c=>c.charCodeAt(0))],{type:'application/pdf'}))}
function route(path){if(path==='Machine-survey.pdf')return original()
 const [file,key]=path.split(/[?#]/);if(aliases[file])go(aliases[file]+(key?'/'+key.replace('machine=',''):''))}
function fallback(){bundle.pages.equipment=bundle.pages.equipment.replace("location.search.includes('fallback')","true");render()}
function embedded(){
 out.className='embed'
 const extra={sheets:B('original','Survey PDF')+B('printFrame','Print entries'),equipment:A('equipment/gallery','Gallery')+A('passport/'+lastMachine,'Passport'),layout:A('studio','Measure & cut')+A('upend','Lift views'),upend:A('lift/'+(arg.startsWith('wl')?'wl':'al')+'C','Trial setup C')+A('settings','Compare plans'),foundations:A('civil','Survey register')}[page]
 out.innerHTML=(extra?'<div class="row">'+extra+'</div>':'')+'<iframe title="'+names[page]+'"></iframe>'
 frame=out.querySelector('iframe')
 const f=frame
 actions.original=original;actions.printFrame=()=>f.contentWindow.print()
 f.onload=()=>{
 if(!f.isConnected)return
 connect(f);const doc=f.contentDocument
 if(page==='upend'&&f.contentWindow.openLift){
 if(/^(wl|al)[AB]$/.test(arg))f.contentWindow.openLift(arg)
 const syncLift=()=>{
 const key=f.contentWindow.currentLift()
 out.querySelector('a[href^="#lift/"]').href='#lift/'+key.slice(0,2)+'C'
 lastMachine=key.startsWith('wl')?5:15
 history.replaceState(null,'','#upend/'+key)
 }
 syncLift()
 for(const id of ['wheel','axle','first','second'])doc.getElementById(id).addEventListener('click',syncLift)
 }
 if(page==='layout'&&/^(wl|al)[AB]$/.test(arg)){
 const wheel=arg.startsWith('wl')
 doc.getElementById(wheel?'wheelLift':'mainLift').click()
 const slider=doc.getElementById('beat')
 slider.value=Math.floor(+slider.value)+(wheel?1.32:.36);slider.dispatchEvent(new Event('input'))
 doc.getElementById('plan'+arg[2]).click()
 }
 if(page==='layout'&&/^wl5-\d+$/.test(arg)){doc.getElementById('wheelLift').click();const s=doc.getElementById('wheelPhase');s.selectedIndex=+arg.slice(4);s.dispatchEvent(new Event('change'))}
 if(page==='equipment'&&arg==='gallery')doc.getElementById('gallery')?.click()
 if(arg)doc.getElementById(arg)?.scrollIntoView()
 }
 f.srcdoc=bundle.pages[page].replaceAll('__MACHINE__',String(+arg>=1&&+arg<=17?Math.floor(+arg):0))
}
const download=(name,blob)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
const localDay=(d=new Date())=>new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)
const today=localDay(),day=(s,n)=>new Date(Date.parse(s)+86400000*n).toISOString().slice(0,10)
const current=()=>records.filter(r=>!filterId||+r.machine===filterId)
const pick=id=>records.find(r=>r.id===id)
const safety=['Permit','Job safety analysis','Safety observation','Toolbox meeting','Lifting certificate','Equipment inspection']
const quality=['Inspection','NCR','Punch item','Material certificate','Commissioning','Handover']
const docTypes=['Drawing','Manual','Method statement','Lift study','Inspection plan','RFI','Approval record','Handover dossier','Load chart']
const civil=['Survey','Anchor bolt','Alignment','Grouting']
const types=['Daily progress','Photo','Site issue','Constraint','Activity','Progress update',...civil,...quality,...safety,...docTypes]
const statuses=['Open','In progress','Blocked','For review','Closed','Superseded']
function showModal(markup){modal.innerHTML=markup;if(!modal.open)modal.showModal()}
const closeButton=B('close','Close ×')
let voice=null,stream=null
function stopAudio(){if(voice?.state==='recording')voice.stop();stream?.getTracks().forEach(t=>t.stop());stream=null}
modal.onclose=()=>{
 stopAudio()
 if(location.hash==='#field/new'){history.replaceState(null,'','#field');arg=''}
}
$('top').querySelector('a[href="#field/new"]').addEventListener('click',e=>{
 e.preventDefault()
 edit(null,'Daily progress',['civil','field','quality','safety','reports'].includes(page)?filterId||lastMachine:lastMachine)
})
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b)return
 const [k,v]=b.dataset.act.split(':')
 const task=actions[k]||common[k]
 if(task)Promise.resolve(task(v,b)).catch(err=>toast(err.message))
})
function menu(open){$('rail').classList.toggle('open',open);$('toggle').setAttribute('aria-expanded',open)}
$('toggle').onclick=()=>menu(!$('rail').classList.contains('open'))
$('menu').onclick=()=>menu(false)
document.addEventListener('keydown',e=>{if(e.key==='Escape'){menu(false);if(page==='tour')go('home')}})
