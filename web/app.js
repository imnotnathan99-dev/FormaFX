const el=id=>document.getElementById(id)
const paths={
 home:'M3 10L12 3L21 10V21H15V14H9V21H3Z',
 spark:'M10 3Q11 12 19 13Q11 14 10 22Q9 14 1 13Q9 12 10 3ZM19 2V8M16 5H22',
 plus:'M4 12H20M12 4V20',
 folder:'M2 19V5H9L12 8H21V11H6L2 19H19L22 11',
 play:'M6 4L20 12L6 20Z',pause:'M8 5V19M16 5V19',
 undo:'M9 4L3 10L9 16M4 10H14Q21 10 21 20',
 export:'M4 15V21H20V15M12 16V3M6 9L12 3L18 9',
 trash:'M4 6H20M9 6V3H15V6M6 6L7 21H17L18 6M10 10V17M14 10V17',
 grid:'M3 3H21V21H3ZM12 3V21M3 12H21',close:'M5 5L19 19M5 19L19 5'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('[data-i]').forEach(o=>o.innerHTML=icon(o.dataset.i)+o.innerHTML)
let layers=[],index=0,historyFX=[],ms=0,playing=true,last=0,drag=null,timer
const active=()=>layers[index]
function save(){
 try{localStorage.setItem('lastFX',JSON.stringify(layers))}catch{notice('Export JSON to keep your work')}
}
function remember(){
 historyFX.push([JSON.stringify(layers),index])
 if(historyFX.length>50)historyFX.shift()
 el('undo').disabled=false
}
function back(){
 let [data,i]=historyFX.pop()
 layers=JSON.parse(data);index=i;refresh()
}
function start(a, resume=false){
 a=validate(a)
 if(!resume&&!el("resume").hidden&&!confirm("Replace the autosaved project? Export JSON first to keep a copy."))return
 layers=a;historyFX=[];index=ms=0
 el("resume").hidden=false;el('panel').close();el('home').hidden=true;el('editor').hidden=false
 refresh();setPlaying(true)
 el('editor').querySelector('aside').scrollTop=0
}
function restore(){
 try{start(JSON.parse(localStorage.getItem('lastFX')),true)}catch{notice('Cannot read saved project')}
}
function homePage(){
 el('editor').hidden=true;el('home').hidden=false
 try{el('resume').hidden=!localStorage.getItem('lastFX')}catch{}
}
function add(){
 if(layers.length>=8)return notice('Maximum 8 layers')
 remember();index=layers.length;layers.push(layer(index%6));refresh()
}
function removeLayer(){
 if(layers.length<2)return
 remember();layers.splice(index,1);index=Math.max(0,index-1);refresh()
}
function btn(parent,label,fn){
 let o=document.createElement('button')
 o.textContent=label;o.onclick=fn;el(parent).append(o);return o
}
kinds.forEach((name,i)=>{
 let o=btn('presets',name,()=>{remember();Object.assign(active(),{type:name,color:colors[i]});refresh()})
 let c=document.createElement('canvas');c.width=c.height=112;paint(c,[layer(i)],.13);o.prepend(c)
})
for(let color of colors.concat('#ffffff')){
 let o=btn('palette','',()=>{remember();active().color=color;refresh()})
 o.style.background=color;o.title=color
}
for(let [k,[min,max]] of Object.entries(ranges)){
 let label=document.createElement('label')
 label.innerHTML=k+'<input type="range" min="'+min+'" max="'+max+'" id="'+k+'"><output></output>'
 el('controls').append(label)
 const o=el(k)
 o.onpointerdown=remember
 o.onkeydown=e=>{if(!e.repeat)remember()}
 o.oninput=()=>{active()[k]=+o.value;readouts();save()}
}
el('tint').oninput=e=>{remember();active().color=e.target.value;refresh()}
function readouts(){
 for(let k in ranges){
  el(k).value=active()[k];el(k).nextElementSibling.value=active()[k]
 }
}
function refresh(){
 el('undo').disabled=!historyFX.length;el('trash').disabled=layers.length===1
 el('stack').replaceChildren()
 layers.forEach((l,i)=>{
  let o=btn('stack',(i+1)+'  '+l.type,()=>{index=i;refresh()})
  o.style.color=l.color
  if(index===i){o.className='selected';el('stack').scrollLeft=o.offsetLeft-el('stack').offsetLeft-10}
 })
 for(let o of el('presets').children)o.classList.toggle('selected',o.textContent===active().type)
 for(let o of el('palette').querySelectorAll('button'))o.classList.toggle('selected',o.title===active().color)
 el('tint').value=active().color
 readouts();save()
}
const preview=el('preview')
preview.onpointerdown=e=>{
 remember();preview.setPointerCapture(e.pointerId)
 drag=[e.clientX,e.clientY,active().x,active().y]
}
preview.onpointermove=e=>{
 if(!drag)return
 const move=(a,b,v)=>Math.min(50,Math.max(-50,Math.round(v+100*(a-b)/preview.clientWidth)))
 active().x=move(e.clientX,drag[0],drag[2]);active().y=move(e.clientY,drag[1],drag[3]);readouts()
}
preview.onlostpointercapture=()=>{drag=null;save()}
function setPlaying(on){
 playing=on;el('play').innerHTML=icon(on?'pause':'play');el('play').ariaLabel=on?'Pause':'Play'
}
function toggle(){setPlaying(!playing)}
el('clock').oninput=e=>{setPlaying(false);ms=+e.target.value}
function frame(t){
 requestAnimationFrame(frame)
 if(t-last<32)return
 if(!el('editor').hidden&&!el('panel').open){
  if(playing)ms=(ms+Math.min(100,t-last))%2000
  el('clock').value=ms;el('stamp').value=(ms/1000).toFixed(2)+'s'
  paint(preview,layers,ms/2000)
 }
 last=t
}
homePage();requestAnimationFrame(frame)
function notice(msg){
 let o=el('panel').open?el('message'):el('toast')
 o.textContent=msg;o.hidden=false;clearTimeout(timer);timer=setTimeout(()=>o.hidden=true,4000)
}
function panel(title,html){
 el('heading').textContent=title;el('body').innerHTML=html+'<p id="message" role="status" hidden></p>'
 el('panel').showModal()
}
function importer(){
 panel('Open project','<p>Open a Forma FX JSON file or paste layers from an MCP client. Opening replaces your autosaved project.</p><input type="file" id="file" accept=".json,application/json"><textarea id="json" rows="5" placeholder="Paste JSON"></textarea><button class="primary" onclick="parseProject()">Open</button>')
 el('file').onchange=async e=>{
  let f=e.target.files[0]
  if(!f)return
  if(f.size>65536)return notice('Project too large')
  el('json').value=await f.text();parseProject()
 }
}
function parseProject(){
 try{let data=JSON.parse(el('json').value);start(data.layers||data)}catch(e){notice('Check JSON. '+e.message.slice(0,70))}
}
function guide(){
 panel('MCP studio','<p>Connect the included mcp_server.py to your desktop AI client. Ask it to run create_vfx, then open the returned layers here.</p><p>Try “Make an icy cyan slash with a smaller violet lightning core. Return the project and a PNG.”</p><button class="primary" onclick="importer()">Import AI project</button><button onclick="start([Object.assign(layer(),{color:colors[1]}),Object.assign(layer(2),{size:46})])">Open sample effect</button>')
}
function download(name,data){
 let url=typeof data==='string'?'data:text/plain;base64,'+btoa(data):data.toDataURL()
 if(window.Android)return Android.write(name,url.split(',')[1])
 let a=document.createElement('a');a.download=name;a.href=url;a.click()
}
function exportsMenu(){
 panel('Export effect','<button class="primary" onclick="download(\'FormaFX.png\',render(layers,false,ms/2000))">Transparent PNG · 1024 × 1024</button><button onclick="download(\'FormaFX.json\',JSON.stringify({layers},null,2))">Editable project · JSON</button><h3>Roblox Studio</h3><p>1. Save the 4 × 4 flipbook and upload it as an image in Studio.</p><button onclick="download(\'Flipbook.png\',render(layers,true))">Save 16-frame PNG</button><p>2. Enter the image asset ID. Run the downloaded script in Studio’s Command Bar to place the effect at (0, 5, 0).</p><input type="text" inputmode="numeric" id="asset" placeholder="Image asset ID"><button onclick="scriptFile()">Save Roblox script · Luau</button>')
}
function scriptFile(){
 try{download('FormaFX.luau',roblox(el('asset').value.trim()))}catch(e){notice(e.message)}
}
