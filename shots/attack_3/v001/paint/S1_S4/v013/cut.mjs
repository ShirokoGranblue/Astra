import {strict as assert} from 'node:assert'
import {readFileSync,writeFileSync,mkdirSync,copyFileSync,existsSync,constants} from 'node:fs'
import {createHash} from 'node:crypto'
const root=new URL('.',import.meta.url)
const previous=new URL('../../../review/s01_s04_v012/check/',root)
const check=new URL('../../../review/s01_s04_v013/check/',root)
const source=new URL('../v012/canvas/',root)
const out=new URL('canvas/',root)
const read=name=>readFileSync(new URL(name,previous),'utf8')
const points=JSON.parse(read('focus.js').split('=')[1].trim().replace(/;$/,''))
const old=read('frames.csv').trim().split(/\r?\n/).slice(1).map(row=>row.split(','))
assert.equal(old.length,95)
assert.equal(points.length,95)
const kept=old.map((row,i)=>i).filter(i=>i<13||i>20)
assert.equal(kept.length,87)
assert.deepEqual(kept.slice(11,15),[11,12,21,22])
assert.equal(kept[30],38)
assert.equal(kept.at(-1),94)
const rows=['frame,v012,part,paint,time_seconds,tip_x,tip_y,hand_x,hand_y,hand_step,tip_step,sha256,sha256_small']
const focus=kept.map(i=>points[i])
const seen=[new Set(),new Set()]
mkdirSync(out,{recursive:true})
mkdirSync(check,{recursive:true})
const name=(version,n,s)=>'astra_S1-S4_'+version+'_'+String(n).padStart(4,'0')+'_'+s+'.png'
for(const [i,from] of kept.entries()){
 const row=old[from]
 assert.equal(Number(row[0]),from)
 assert.equal(row[2],i<12?'S1':i<31?'S2':i<33?'S3':'S4')
 for(const [j,size] of ['2048x1536','1024x768'].entries()){
  const src=new URL(name('v012',from,size),source)
  const dest=new URL(name('v013',i,size),out)
  const bytes=readFileSync(src)
  assert.equal(createHash('sha256').update(bytes).digest('hex'),row[11+j])
  assert.equal(bytes.readUInt32BE(16),2048>>j)
  assert.equal(bytes.readUInt32BE(20),1536>>j)
  assert.equal(bytes[25],6)
  assert(bytes.subarray(0,180).includes('sRGB'))
  if(!existsSync(dest))copyFileSync(src,dest,constants.COPYFILE_EXCL)
  assert(bytes.equals(readFileSync(dest)))
  seen[j].add(row[11+j])
 }
 const step=k=>i?Math.hypot(focus[i][k]-focus[i-1][k],focus[i][k+1]-focus[i-1][k+1]).toFixed(2):'0.00'
 const data=[i,from,row[2],'copy',(i/96).toFixed(6),...row.slice(5,9),step(4),step(8)]
 if(i>=10&&i<=15||[0,30,86].includes(i))console.log(data.join(','))
 rows.push([...data,...row.slice(11)].join(','))
}
assert.deepEqual(seen.map(s=>s.size),[87,87])
writeFileSync(new URL('focus.js',check),'window.ASTRA_FOCUS = '+JSON.stringify(focus)+';\n')
writeFileSync(new URL('frames.csv',check),rows.join('\n')+'\n')
