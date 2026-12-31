// 4x nearest-neighbour contact from lossless viewport samples. Keep the
// exact same sampling window in both builds and on both sides of the cut.
const fs=require('node:fs')
const path=require('node:path')
const local=require('node:module').createRequire(path.resolve('output/s1-body-v001/renderer.cjs'))
const {createCanvas,ImageData}=local('@napi-rs/canvas')
const dir=path.resolve('docs/review/trial/hurt_1/runtime')
const source=createCanvas(1280,720),s=source.getContext('2d')
const board=createCanvas(1472,1134),g=board.getContext('2d')
g.fillStyle='#101827';g.fillRect(0,0,board.width,board.height)
g.imageSmoothingEnabled=false
function label(txt,x,y,size,color,bold=false){
 g.fillStyle=color
 g.font=(bold?'bold ':'')+size+'px "Microsoft YaHei UI", "Microsoft YaHei", sans-serif'
 g.fillText(txt,x,y)
}
label('ASTRA    /    HURT_1',32,45,23,'#bfa7ed',true)
label('普通模式　·　单次受击　·　未压缩实机录屏  4×',749,45,22,'#afbad4')
for(const col of [0,1]){
 const x=32+col*712
 label(col?'299　回到待机':'298　受击末帧',x,101,32,'#f1f2fa',true)
 label(col?'i002':'0055',x+608,99,24,'#cdd6ec')
}
for(const [v,version] of ['v003','v004'].entries()){
 const rows=fs.readFileSync(path.join(dir,version,'compare/timing.csv'),'utf8').trim().split(/\r?\n/)
 const fields=rows.shift().replace(/^\uFEFF/,'').split(',')
 const read=index=>Object.fromEntries(rows[index].split(',').map((x,k)=>[fields[k],x]))
 const file=path.resolve(__dirname,'..',version,'.local/normal01/AstraHurtTrial'+version.slice(2)+'/natural/capture.rgba')
 const fd=fs.openSync(file,'r')
 const y=126+v*492
 const tint=v?'#8de0c2':'#ffca8a'
 for(const col of [0,1]){
   const row=read(298+col),x=32+col*712
   if(row.normal_clip!==(col?'idle':'hurt_1') || +row.normal_cel!==(col?1:55))throw Error('Check captured contact')
   const b=Buffer.alloc(1280*720*4)
   if(fs.readSync(fd,b,0,b.length,b.length*Number(row.normal_source))!==b.length)throw Error('Short capture')
   s.putImageData(new ImageData(new Uint8ClampedArray(b),1280,720),0,0)
   g.fillStyle=tint;g.fillRect(x,y,696,4)
   g.drawImage(source,216,302,174,108,x,y+4,696,432)
   label(v?'v004   修后':'v003   修前',x+4,y+467,22,tint,true)
   label('实录帧  '+row.normal_source,x+544,y+467,20,'#a4b3cd')
 }
 fs.closeSync(fd)
}
fs.writeFileSync(path.join(dir,'v004/detail.png'),board.toBuffer('image/png'),{flag:'wx'})
