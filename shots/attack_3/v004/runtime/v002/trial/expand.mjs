import {createReadStream,openSync,closeSync,writeSync,statSync} from 'node:fs'
import {createInflate} from 'node:zlib'
import {join} from 'node:path'
const dest=process.argv[2]
const image=Buffer.alloc(1280*720*4)
const raw=join(dest,'capture.rgba')
const fd=openSync(raw,statSync(raw,{throwIfNoEntry:false})?.size===0?'r+':'wx')
let i=0
try{
 for await(const chunk of createReadStream(join(dest,'capture.z')).pipe(createInflate({chunkSize:262144}))){
  for(let n=0;n<chunk.length;n++){
   image[i++]^=chunk[n]
   if(i===image.length){
    if(writeSync(fd,image)!==image.length)throw Error('short write')
    i=0
   }
  }
 }
 if(i!==0)throw Error('truncated stream')
}finally{closeSync(fd)}
