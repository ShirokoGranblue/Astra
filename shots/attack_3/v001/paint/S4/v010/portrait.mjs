import {curve} from './pose.mjs'
import {mix} from '../../S1/v007/ink.mjs'

// Same native region in all 72 cels. The ear and rose live inside the
// cheek matte, the two earrings and the temple lock remain articulated.
export function portrait(ink,p,art){
 const {draw,within,g,grad}=ink
 g.save();g.translate(-110,-140)
 g.imageSmoothingQuality='high'
 const face=draw('M8 75 Q41 73 55 43 L62 36 L49 21 C74 3 109 -2 138 25 L145 34 L173 35 L173 80 L152 82 Q155 108 132 114 L127 113 L122 116 L120 121 L118 125 L109 141 Q99 140 80 128 L68 119 L54 112 L53 105 L43 104 Q19 90 8 76Z')
 within(face,()=>g.drawImage(art.K13,814,338,177,148,0,0,177,148))
 const v=curve(p.frame,[[0,0],[2,.07],[3,.2],[5,.69],[7,1],[11,1],[13,.90],[16,.78],[19,.54],[22,.19],[25,0]])
 if(v>0){
  // The lower edge meets the lid on closure, leaving the original
  // violet iris visible underneath whenever there is an aperture.
  const shade=grad(88,80,93,99,'#fbded2','#fce3d9','#fbe1d8')
  const a=mix([80.1,85.3],[81.8,94.5],v)
  const b=mix([92,82.9],[93.5,100.5],v)
  const c=mix([108.4,90.5],[107.2,97.3],v)
  const path='M'+a+' Q'+b+' '+c
  within(draw('M76 84 Q81.3 84 85.5 79.5 Q99 77 112 85 L111 97 Q101 103 87 100 Q80.5 90 76 84Z'),()=>{
   draw(path+' L112 90 L115 76 L81 75 L74 82 L76 88 L81 92Z',shade)
   draw('M78 84.8 L85 93 Q84 97 81 92Z',shade)
   draw('M86 81 Q98 79 107.5 85.5',null,'#e0a295a8',.93)
   const k=3.96-1.87*v
   draw(path+' Q'+[b[0]+.5,b[1]-1.33*k]+' '+[a[0]-.3,a[1]-.8]+'Z','#41335f','#4e4061',.56)
   draw('M'+[a[0]+6,a[1]-.89]+' L'+[a[0]-3.9,a[1]-2.6]+' L'+[a[0]+3.4,a[1]+2.8]+' L'+[a[0]+1.65,a[1]+.46]+'Z','#47365d')
   draw('M'+[a[0]+4,a[1]+.68-k*.48]+' l-2.4 -2.2 6.9 2.51 1 1.85Z','#49395e')
  })
  const d=mix([122,93.6],[122,100.5],v)
  const e=mix([127.5,89],[127.8,103.3],v)
  const f=mix([134,92],[132.2,99.4],v)
  const far='M'+d+' Q'+e+' '+f
  within(draw('M120.6 98 Q124 88 132.1 85 Q133.5 90 135 93 L130 98 L126 104 L120 103Z'),()=>{
   draw(far+' L137 88 L136 82 L121 83 L119 103Z',grad(122,87,128,99,'#fbddce','#f8dfd3','#efc1bb'))
   draw(far+' Q'+[e[0]+.1,e[1]-4.79+v*2.1]+' '+[d[0],d[1]-.1]+'Z','#514064')
   draw('M'+[f[0]-3,f[1]-.6]+' l5 -2.1 -2 2.3 1.1 1 -4.8 -.6Z','#493b62')
  })
 }
 g.restore()
}
