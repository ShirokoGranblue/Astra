import {createCanvas,ImageData} from '../../S1/v007/ink.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
const input=createCanvas(2048,1536)
input.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(readFileSync(new URL('../../S1/v008/lock/0071.rgba',import.meta.url))),2048,1536),0,0)
const pic=createCanvas(1320,1100),g=pic.getContext('2d')
g.drawImage(input,780,430,264,220,0,0,1320,1100)
g.font='13px Consolas'
for(let x=0;x<1320;x+=50){
 g.fillStyle='#40033449';g.fillRect(x,0,1,1100);g.fillStyle='#4a172d'
 for(let y=18;y<=1100;y+=250)g.fillText(780+x/5,x+1,y)
}
for(let y=0;y<1100;y+=50){
 g.fillStyle='#291c3249';g.fillRect(0,y,1320,1);g.fillStyle='#381230'
 for(let x=0;x<1320;x+=300)g.fillText(430+y/5,x+3,y-1)
}
writeFileSync(new URL('proof/grid.png',import.meta.url),pic.toBuffer('image/png'))
