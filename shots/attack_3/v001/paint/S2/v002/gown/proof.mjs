// Underpainting check, invocation from Astra: node .../gown/proof.mjs [version]
import {createCanvas,ImageData,makeInk} from '../../../S1/v007/ink.mjs'
import {train,legs,skirts,sash} from '../gown.mjs'
import {pose} from '../pose.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
const art=createCanvas(2048,1536)
art.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(readFileSync(new URL('../../../S1/v008/lock/0071.rgba',import.meta.url))),2048,1536),0,0)
const sheet=createCanvas(1680,2272),ctx=sheet.getContext('2d')
const grid=createCanvas(1680,3680),rows=grid.getContext('2d')
const detail=createCanvas(1680,1440),zoom=detail.getContext('2d')
const large=createCanvas(2736,2144),all=large.getContext('2d')
for(const x of [ctx,rows,zoom,all]){x.fillStyle='#818181';x.fillRect(0,0,3000,4000)}
const board=createCanvas(2600,2770),cg=board.getContext('2d')
cg.scale(2,2)
const ink=makeInk(cg)
const keep=[0,1,6,9,12,15,18,21,24,27,30,33,36,39,42,45,48,51,54,57,60,63,66,71]
const big=[0,7,12,19,24,33,39,48,60,71]
let foot
for(let n=0;n<=71;n++){
 const p=pose(n)
 cg.clearRect(300,600,975,770)
 for(const f of [train,legs,skirts,sash])f(ink,p,art)
 const feet=Buffer.from(cg.getImageData(1414,2508,742,242).data)
 if(n&&!foot.equals(feet))throw Error('Feet displaced '+n)
 foot=feet
 const i=keep.indexOf(n),j=big.indexOf(n)
 if(i>=0){ctx.imageSmoothingQuality='high';ctx.drawImage(board,700,1260,1680,1472,420*(i%4),368*Math.floor(i/4),420,368)}
 if(j>=0)rows.drawImage(board,700,1260,1680,1472,840*(j%2),736*Math.floor(j/2),840,736)
 if([0,1,18,71].includes(n))zoom.drawImage(board,1280,1350,840,720,n%2*840,(n>1)*720,840,720)
 all.drawImage(board,700,1260,1680,1472,304*(n%9),268*Math.floor(n/9),304,266)
}
for(const [name,image] of Object.entries({sheet,detail,grid,large})){
 const file=new URL(name+'-'+(process.argv[2]||'001')+'.png',import.meta.url)
 writeFileSync(file,image.toBuffer('image/png'),{flag:'wx'})
}
console.log('72 frames, identical shoe RGBA at y >= 1254')
