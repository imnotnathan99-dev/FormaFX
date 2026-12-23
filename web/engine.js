// Forma FX — GPL-3.0-only, Copyright 2026 @imnotnathan99
const kinds=['Slash','Plasma','Storm','Nova','Sigil','Embers']
const colors=['#eb45ff','#23ddff','#886aff','#ff9538','#50ffbc','#ff4942']
const tau=Math.PI*2, {sin,cos}=Math
function layer(type=0){
 return {type:kinds[type],color:colors[type],size:80,rotation:0,density:55,glow:65,speed:1,x:0,y:0}
}
function validate(a){
 if(!Array.isArray(a)||!a.length||a.length>8)throw Error('Use 1–8 layers')
 return a.map(o=>{
  if(!kinds.includes(o.type))throw Error('Unknown effect')
  let l=layer(kinds.indexOf(o.type))
  if(o.color!==undefined){
   if(typeof o.color!=='string'||!/^#[a-f0-9]{6}$/i.test(o.color))throw Error('Invalid color')
   l.color=o.color
  }
  for(let [key,[min,max]] of Object.entries(ranges)){
   if(o[key]===undefined)continue
   if(!Number.isInteger(o[key])||o[key]<min||o[key]>max)throw Error('Invalid '+key)
   l[key]=o[key]
  }
  return l
 })
}
const ranges={size:[10,140],rotation:[-180,180],density:[5,100],glow:[0,100],speed:[1,4],x:[-50,50],y:[-50,50]}
function paint(c,layers,time){
 const d=c.width,g=c.getContext('2d')
 g.clearRect(0,0,d,d)
 for(const l of layers){
  g.save()
  g.translate(d*(.5+l.x/100),d*(.5+l.y/100))
  const s=d*l.size/50000
  g.scale(s,s)
  g.rotate(l.rotation*tau/360)
  g.globalCompositeOperation='lighter'
  const a=time*tau*l.speed, n=l.density, ink=l.color, b=l.glow/100
  let seed=4354
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function glow(x,y,r,power){
   const grad=g.createRadialGradient(x,y,0,x,y,r)
   grad.addColorStop(0,ink);grad.addColorStop(.32,ink+'65');grad.addColorStop(1,ink+'00')
   g.fillStyle=grad;g.globalAlpha=Math.min(1,power*b);g.fillRect(x-r,y-r,r*2,r*2);g.globalAlpha=1
  }
  function neon(w=2,fill=false){
   g.shadowColor=ink
   g.shadowBlur=18*b*s
   g.strokeStyle=g.fillStyle=ink;g.lineWidth=w*2
   if(fill)g.fill()
   g.stroke()
   g.shadowBlur=5*b*s;g.lineWidth=w*.7;g.strokeStyle='#fff';g.stroke()
   g.shadowBlur=0
  }
  function ring(r,start=0,len=tau,w=1){
   g.beginPath();g.arc(0,0,r,start,start+len);neon(w)
  }
  if(l.type==='Slash'){
   g.rotate(a)
   for(let i=0;i<3;i++){
    g.rotate(tau/3)
    g.beginPath();g.moveTo(-192,62)
    g.bezierCurveTo(-251,-144,-40,-257,125,-149)
    g.quadraticCurveTo(12,-199,-48,-144)
    g.lineTo(-20,-169);g.quadraticCurveTo(-185,-133,-192,62)
    neon(2,true);ring(208,-3.2,1.3,1);glow(-110,-135,95,1)
   }
  }else if(l.type==='Plasma'){
   glow(0,0,230,1.25)
   for(let j=0;j<6;j++){
    g.beginPath()
    for(let i=0;i<=180;i++){
     let u=i*tau/180,r=118+22*sin(3*u+a+j)+12*sin(8*u-a+j*.4)+9*sin(15*u+a+j)
     g.lineTo(r*cos(u),r*sin(u))
    }
    neon(1.4)
   }
   glow(0,0,79,2);ring(25+4*sin(a),0,tau,4)
  }else if(l.type==='Storm'){
   glow(0,0,160,1.5)
   for(let j=0;j<3+Math.floor(n/14);j++){
    g.rotate(tau/(3+Math.floor(n/14)))
    g.beginPath();g.moveTo(0,0)
    for(let i=1;i<23;i++){
     let y=sin(i*.21+a)*i*2+(rand()-.5)*46+sin(i*27+a*3)*14
     g.lineTo(i*9,y)
     if(i%7===0){g.lineTo(i*9+13,y-26);g.lineTo(i*9+39,y-34);g.moveTo(i*9,y)}
    }
    neon(1.5)
   }
  }else if(l.type==='Nova'){
   let p=(time*l.speed)%1
   glow(0,0,210,1.5)
   for(let j=0;j<3;j++){
    let f=(p+j/3)%1
    g.globalAlpha=sin(f*Math.PI);ring(18+201*f,0,tau,5*(1-f))
   }
   g.globalAlpha=1
   for(let j=0;j<n;j++){
    g.rotate(rand()*tau);let r=40+rand()*120
    g.beginPath();g.moveTo(r,0);g.lineTo(12,rand()*5);g.lineTo(7,-2);neon(.7,true)
   }
  }else if(l.type==='Sigil'){
   g.rotate(a);ring(180);ring(160);ring(113);ring(60)
   for(let j=0;j<12;j++){
    g.rotate(tau/12);ring(191,0,.39,3)
    g.beginPath();g.moveTo(154,0);g.lineTo(-77,133);g.lineTo(-77,-133);g.closePath()
    if(j%2===0)neon(1)
    g.beginPath();g.arc(170,0,4,0,tau);neon(1,true)
   }
   glow(0,0,145,1)
  }else{
   for(let j=0;j<18;j++){
    let f=(rand()+time*l.speed)%1
    glow((rand()-.5)*150*(1-f)+sin(f*8)*18,145-f*284,90*(1-f)+15,1-f)
   }
  }
  for(let i=0;i<n*2;i++){
   const u=rand()*tau,f=(rand()+time*l.speed)%1,r=30+f*207
   let x=cos(u+a)*r,y=sin(u+a)*r
   if(l.type==='Embers'){x=(rand()-.5)*260+22*sin(f*7+u);y=181-f*374}
   let h=rand()**3*4+.4
   g.globalAlpha=sin(f*Math.PI);g.fillStyle=i%3?ink:'#ffffff'
   g.save();g.translate(x,y);g.rotate(l.type==='Embers'?1.6:u+a)
   g.beginPath();g.ellipse(0,0,h*(l.type==='Nova'?5:1.35),h*.57,0,0,tau);g.fill();g.restore()
   if(h>3.6)glow(x,y,16,sin(f*Math.PI))
  }
  g.restore()
 }
}
function render(layers,sheet=false,time=0){
 const c=document.createElement('canvas'), tile=document.createElement('canvas')
 c.width=c.height=1024
 if(!sheet)paint(c,layers,time)
 else{
  tile.width=tile.height=256
  for(let i=0;i<16;i++){
   paint(tile,layers,i/16)
   c.getContext('2d').drawImage(tile,i%4*256,Math.floor(i/4)*256)
  }
 }
 return c
}
function roblox(id){
 if(!/^[1-9][0-9]{0,19}$/.test(id))throw Error('Enter the uploaded texture ID')
 return `-- Forma FX | Paste in the Roblox Studio Command Bar
local part = Instance.new("Part")
part.Name = "Forma FX"
part.Anchored = true
part.CanCollide = false
part.Transparency = 1
part.Position = Vector3.new(0,5,0)
local center = Instance.new("Attachment", part)
local fx = Instance.new("ParticleEmitter")
fx.Texture = "rbxassetid://${id}"
fx.FlipbookLayout = Enum.ParticleFlipbookLayout.Grid4x4
fx.FlipbookMode = Enum.ParticleFlipbookMode.Loop
fx.FlipbookFramerate = NumberRange.new(8)
fx.FlipbookStartRandom = false
fx.LightEmission = 1
fx.LightInfluence = 0
fx.Size = NumberSequence.new(8)
fx.Speed = NumberRange.new(0)
fx.Lifetime = NumberRange.new(2)
fx.Rate = 0.5
fx.Parent = center
part.Parent = workspace
game:GetService("Selection"):Set({part})`
}
