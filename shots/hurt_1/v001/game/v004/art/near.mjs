// Reuse the same drawing passes as idle_attack_3/v002/paint/raised.mjs.
// S1's exporters and the original hurt batch renderer must remain inactive.
import {readFileSync} from 'node:fs'
import {createCanvas,ImageData} from '../../../../../attack_3/v001/paint/S1/v007/ink.mjs'
import {shoulder} from '../../../../../attack_3/v001/paint/S1/v007/actor.mjs'

const read=path=>readFileSync(new URL(path,import.meta.url),'utf8').replaceAll('\r\n','\n')
const base=JSON.parse(read('../../../../../idle_attack_3/v002/paint/canvas/records/i001.json'))
const build=read('../../../../../attack_3/v001/paint/S1/v008/lock/build.mjs')
const grade=read('../../../../../attack_3/v001/paint/S1/v006/register.mjs')
function part(text,start,end){
 const a=text.indexOf(start),b=text.indexOf(end,a+start.length)
 if(a<0||b<0)throw Error('Missing S1 drawing pass '+start)
 return text.slice(a,b)
}
// Split S1's foreground before compositing. The white cap covers the upper
// sleeve on its own bone, so the sleeve retains its full underpainting.
const source=[
 "import {spawnSync} from 'node:child_process'",
 "import {readFileSync} from 'node:fs'",
 part(build,'const root=','function put('),
 part(build,'const ix=','const base='),
 part(build,'const base=','const rear=layer').replace('const orig=decode(aFile), k04=','const k04='),
 part(build,'function sampleLayer','function plate()'),
 part(build,'const rad=','// Hand and blade landmarks'),
 part(build,'const poses=','const forte=layer').replace(/\["mid",[^\]]+\]/,'null').replace(/\["high",[^\]]+\]/,'null'),
 part(build,'function local(','// New sleeve drawing'),
 part(build,'const cuts=','// Only the two axial'),
 part(build,'function pendant(','function paint(n)'),
 part(build,'function paint(n)',' armInk(img,n,j,wristPoint,angle+roll)'),
 'if(pass==="sleeve") armInk(img,14+20*m.strength,j,wristPoint,angle,m)',
 'else if(pass==="drop") pendant(img,n,j,world,m)',
 'else {',
 part(build,' const p=poses[j],off=',' pendant(img,n,j,world)'),
 '}',
 'if(pass!=="drop")rightArmTones(img,n,m)',
 'return img }',
 part(grade,'const grade=','const source=(n,s)'),
 'export {paint}'
].join('\n')
const hooks=[
 ['function paint(n) {','function paint(n,m,pass) {'],
 ['function armInk(img,n,j,world,angle){','function armInk(img,n,j,world,angle,m){'],
 ['function pendant(img,n,j,world){','function pendant(img,n,j,world,m){'],
 ['function rightArmTones(img,n){','function rightArmTones(img,n,m){'],
 ['evalTrack(axes,n)','m.axis'],
 ['evalTrack(elbowKeys,n)','[...m.elbow,20]'],
 ['const sx=807.5-5*ease((n-42)/11),sy=559,','const [sx,sy]=m.shoulder,'],
 ['598-y-(x-782)*.29','sy+39.6457-y-(x-sx+22.6616)*.29'],
 ['const [p,q]=world(...cuts[j].slice(4))','const [p,q]=m.chain'],
 ['evalTrack(swing,n)','[m.sway,.354]']
]
let program=source
for(const [before,after] of hooks){
 if(!program.includes(before))throw Error('Missing S1 binding '+before)
 program=program.replaceAll(before,after)
}
const native=await import('data:text/javascript;base64,'+Buffer.from(program).toString('base64'))
const layer=createCanvas(2048,1536),ctx=layer.getContext('2d')
function draw(g,m,pass){
 const bytes=native.paint(0,m,pass)
 ctx.putImageData(new ImageData(new Uint8ClampedArray(bytes.buffer,bytes.byteOffset,bytes.length),2048,1536),0,0)
 g.imageSmoothingEnabled=false
 g.drawImage(layer,0,0)
}

// Redraw the rigid steel and glove in their measured basis. Rounding the
// guard to a local integer moves the filigree by half a master pixel.
const {guard,shoulder:socket}=base.blade
export function near(m,paint){
 const pose={...m,axis:[...m.guard,m.alpha*180/Math.PI-180]}
 const [ex,ey]=m.elbow
 paint('PearlSleeve','RightElbow',[610-ex,504-ey,326,306],({g})=>draw(g,pose,'sleeve'))
 paint('StarPauldron','WhiteCap',[704-socket[0],460-socket[1],202,192],ink=>{
   ink.g.translate(-socket[0],-socket[1])
   shoulder(ink,base.rig)
 },'fixed',true)
 paint('SwordGrip','Guard',[218-guard[0],650-guard[1],620,634],({g})=>draw(g,pose,'sword'))
 paint('Drop','Chain',[-52,-38,108,158],({g})=>draw(g,pose,'drop'))
}
