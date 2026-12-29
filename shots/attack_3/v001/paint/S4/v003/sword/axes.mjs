import { createCanvas } from '../../../S1/v007/ink.mjs';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {writeFileSync} from 'node:fs';
const local=createRequire(resolve('output/s1-body-v001/renderer.cjs'))
const {loadImage}=local('@napi-rs/canvas')
const home="shots/attack_3/v001/paint/S4/v003/sword/"
for(const [k,x,y,a] of [['K09',1105,930,-19.73],['K13',687,813,135.14]]){
 let A=await loadImage('shots/attack_3/v001/keys/'+(k=='K09'?'candidates/K09/v007/canvas/v001/astra_attack_3_K09_v007_2048x1536.png':'K13.png'))
 const c=createCanvas(1680,812),g=c.getContext('2d')
 g.fillStyle='#435265';g.fillRect(0,0,c.width,c.height)
 g.translate(480,400);g.scale(4,4)
 g.save();g.rotate(-a*Math.PI/180);g.translate(-x,-y)
 g.drawImage(A,0,0)
 g.restore()
 for(let i=-12;i<30;i++){
 g.strokeStyle=i%5?'#0b17244f':'#071421a5'
 g.font='5px Arial';g.fillStyle='white';g.fillText(i*10,i*10,2-91)
 g.lineWidth=.18;g.beginPath();g.moveTo(i*10,-100);g.lineTo(i*10,100);g.stroke()
 if(i>=-10&&i<11){g.beginPath();g.moveTo(-120,i*10);g.lineTo(300,i*10);g.stroke();g.fillText(i*10,-120,i*10)}
 }
 writeFileSync(home+k+'-axis.png',c.toBuffer('image/png'))
}

