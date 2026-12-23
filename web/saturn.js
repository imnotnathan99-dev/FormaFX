// Draw both halves of the rings around a striped, shaded globe.
{
 const g=document.querySelector('#planet').getContext('2d')
 g.translate(490,260);g.rotate(-.29)
 function gradient(x,y,r,...colors){
  const p=g.createRadialGradient(x,y,0,x,y,r)
  colors.forEach((v,i)=>p.addColorStop(i/(colors.length-1),v))
  return p
 }
 g.fillStyle=gradient(0,0,275,'#fc88ff','#ae53ff60','#7a3aff00')
 g.fillRect(-320,-320,640,640)
 function rings(side){
  for(let i=203;i<434;i++){
   if(i>337&&i<355||i>400&&i<424)continue
   g.globalAlpha=(.53+.21*sin(i*.2)+.2*cos(i*8))*(i<252?.29:i<335?1:.6)
   g.strokeStyle=i<291?'#ac7bff':i<335?'#ffdbfb':'#dcafff'
   g.lineWidth=1.8;g.beginPath();g.ellipse(0,0,i,i*.215,0,side,side+Math.PI);g.stroke()
  }
  g.globalAlpha=1
 }
 rings(Math.PI)
 g.save()
 g.beginPath();g.arc(0,0,165,0,Math.PI*2);g.clip()
 g.fillStyle=gradient(-96,-123,320,'#ffe3d8','#e399e9','#9253e0','#27154e','#0c0920')
 g.fillRect(-170,-170,340,340)
 for(let i=-165;i<166;i++){
  g.strokeStyle=i%31===0?'white':'#411766'
  g.globalAlpha=.12+.09*sin(i*.19)+.03*sin(i*43)
  g.beginPath();g.moveTo(-170,i);g.quadraticCurveTo(0,i+38,170,i);g.stroke()
 }
 g.globalAlpha=1
 g.fillStyle=gradient(-75,-86,270,'#fff3d750','#ff9bfb00','#10052433','#080219db')
 g.fillRect(-170,-170,340,340)
 g.restore();rings(0)
}
