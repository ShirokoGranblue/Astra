import {curve,pixel,view,add,mix,zero} from './motion.mjs'

// Screen-side elbow, distal point and the two interior webbing tips, at their
// own measured extremes. A opens more slowly than T. The return is asymmetric.
// frame, Txy, Axy, Bxy, Hxy, outer arc rise, 1st/2nd scallop depths, wrist hook
const left=[
 [6,548.67,572.34,628.1,511.2,670.3,457.7,723,353,79,64,21,0],
 [7,524,558,611,497,654,447,711,351,82,66,26,0],
 [8,502,531,596,483,650,437,703,352,78,66,28,0],
 [10,464,477,566,461,664,448,699,349,71,65,49,4],
 [13,433,396,542,415,652,451,691,338,51,62,47,29],
 [16,432,314,531,367,635,435,698,334,43,57,41,34],
 [18,442,267,532,337,630,425,702,333,34,54,40,33],
 [20,456,226,535,316,623,415,705,330,25,51,39,32],
 [23,477,191,540,297,621,407,709,330,18,46,40,29],
 [24,481,190,542,295,621,406,710,330,18,46,40,29],
 [25,481,191,541,297,622,408,711,330,18,46,40,29],
 [28,467,214,533,308,624,415,711,334,24,50,39,30],
 [31,446,274,536,353,640,438,707,337,31,55,38,33],
 [33,438,331,548,391,647,444,710,340,41,56,40,30],
 [34,439,361,554,408,651,450,711,341,45,59,42,25],
 [36,449,424,560,442,666,454,719,349,48,57,47,9],
 [38,472,484,580,459,661,453,724,355,58,61,43,2],
 [40,504,527,601,492,665,461,724,362,65,63,34,0],
 [43,548,574,625,510,672,453,722,361,73,65,22,0],
 [46,569,593,633,520,674,457,719,355,79,68,22,0],
 [48,567,592,631,519,673,458,719,354,80,68,22,0],
 [52,554,579,629,514,671,458,722,353,79,65,21,0],
 [55,548.67,572.34,628.1,511.2,670.3,457.7,723,353,79,64,21,0]
]
const right=[
 [6,1068.3,549.8,993.8,499.9,944,450,961.4,334.7,47,62,18,21],
 [7,1090,525,1006,486,949,438,961,335,45,63,19,19],
 [8,1103,499,1024,468,956,431,949,329,42,62,24,18],
 [10,1137,451,1044,448,971,431,949,321,36,59,30,18],
 [13,1164,367,1067,400,962,450,941,310,34,55,35,18],
 [16,1158,286,1077,355,987,392,937,303,28,51,38,18],
 [18,1144,242,1076,327,1005,370,936,303,24,46,36,16],
 [20,1127,207,1077,306,1008,355,935,301,15,43,35,16],
 [23,1109,182,1076,293,1009,348,933,301,10,40,33,15],
 [24,1107,180,1077,291,1009,347,933,301,10,40,33,15],
 [25,1108,181,1077,293,1009,346,934,301,10,40,33,15],
 [28,1134,211,1087,316,1007,363,941,306,13,45,34,16],
 [31,1165,272,1090,357,996,395,950,315,24,50,35,17],
 [33,1178,330,1081,395,1001,417,951,322,27,53,35,18],
 [34,1180,361,1077,414,999,429,952,325,28,54,35,18],
 [36,1167,418,1063,440,980,427,953,329,31,55,32,19],
 [38,1144,475,1041,464,962,441,954,330,33,57,28,19],
 [40,1111,515,1021,491,956,450,958,332,38,61,25,20],
 [43,1068,553,997,504,945,454,962,336,45,64,20,21],
 [46,1048,564,993,509,943,456,964,339,51,67,19,21],
 [48,1049,562,994,507,944,455,964,339,50,67,19,21],
 [52,1062,552,994,501,944,451,962,336,48,63,18,21],
 [55,1068.3,549.8,993.8,499.9,944,450,961.4,334.7,47,62,18,21]
]
// Control vertices, never image samples. The two crescent-shaped cuts between
// the ribs independently take the load as the elbow passes horizontal.
export function drawWing(ink,n,side,rig={}){
 const l=side==='L',sign=l?1:-1
 const v=curve(l?left:right,n)
 const [T,A,B,H]=[0,2,4,6].map(i=>v.slice(i,i+2))
 const [rise,sa,sb,hook]=v.slice(8)
 const socket=rig[l?'shoulder_l':'shoulder_r']??zero
 const root=add(l?[836,564]:[948,558],socket)
 const R=view(root)
 const mid=pixel(H),tip=pixel(T)
 // Keep the attachment buried well under the shoulder plates, even at peak.
 const J=[R[0]-sign*9,R[1]+34],K=[R[0]+sign*36,R[1]-13]
 const {draw,grad,within}=ink
 const deep='#9586ac',rim='#dad0ec'
 const V=p=>pixel(p).map(x=>x.toFixed(3)).join(' ')
 function handle(a,b,h,t=.5){
   const d=Math.hypot(a[0]-b[0],a[1]-b[1])
   return add(mix(a,b,t),[sign*h*(b[1]-a[1])/d,sign*h*(a[0]-b[0])/d])
 }
 const open=curve([[6,0],[10,.22],[15,.55],[20,.92],[24,1],[28,.94],[34,.53],[39,.22],[43,0]],n)[0]
 const w=(a,b)=>a+(b-a)*open
 const top1=handle(T,H,rise*(l?w(.63,1.13):w(.78,.55)),l?w(.207,.289):w(.395,.231))
 const top2=handle(T,H,rise*(l?w(.74,1.22):w(.65,.75)),l?w(.706,.692):w(.881,.752))
 const f1=handle(T,A,sa*(l?w(.615,.875):w(.695,.82)),l?w(.455,.545):w(.624,.645))
 const f2=handle(T,A,sa*(l?w(.82,.895):w(.74,1.35)),l?w(1.228,1.007):w(1.199,.984))
 const g=handle(A,B,sb*w(1,1.2),w(.56,.36))
 const j=handle(B,J,w(17,38),w(.5,.36))
 const form=(m,parts)=>'M'+V(m)+parts.map(([cmd,...pts])=>' '+cmd+pts.map(V).join(' ')).join(' ')
 const hp=add(H,l?[w(18,-hook*1.85),w(5,-1.02*hook)]:[w(33,hook*.82),w(42,-.48*hook)])
 const hq=add(H,l?[w(34,-hook*1.52),w(23,hook*1.77)]:[w(5,hook*1.14),w(72,hook*1.63)])
 const inner=add(R,[-sign*14,-14])
 const arc=form(T,[['C',top1,top2,H],['C',hp,hq,inner],['Q',K,J],['Q',j,B],['Q',g,A],
   ['C',f2,f1,T]])+'Z'
 const body=draw(arc,grad(...pixel(H),...pixel(B),l?'#9588b6':'#9a8dbb','#b6abcf','#c8bfde'),deep,1.10)
 const O=add(H,l?[w(-34,-15),w(12,-14)]:[w(0,13),w(0,-7)])
 const Ca=handle(A,O,w(33,l?24:19),w(.53,.395)),Cb=handle(B,O,w(25,l?49:23),w(.55,l?.86:.61))
 within(body,()=>{
   // Lower lavender wash and the knife-edge line of reflected light.
   const i=handle(T,A,sa+14,.70),k=handle(A,B,sb+32,.45)
   draw(form(T,[['Q',i,mix(A,O,.24)],['Q',k,mix(B,O,.29)],['L',R],['L',J],
     ['L',[B[0],B[1]+43]],['L',[A[0],A[1]+55]],['L',T]])+'Z','#9587b251')
   const shade=mix(Cb,inner,.42)
   draw(form(O,[['Q',shade,B],['L',J],['L',K],['L',H]])+'Z','#9387b03a')
   function spar(base,c,apex,width){
     draw(form(base,[['Q',c,apex],['Q',add(c,[sign*width*w(.8,.32),width*w(.4,.93)]),base]])+'Z',rim)
   }
   spar(A,Ca,O,6.2); spar(B,Cb,O,6.8)
   const edge=handle(T,H,-8,.5).map((v,i)=>v-(T[i]+H[i])*.5)
   draw(form(T,[['C',top1,top2,H],['C',add(top2,edge),add(top1,edge),T]])+'Z',rim)
   draw(form(T,[['C',top1,top2,H]]),null,'#f6effc',1.35)
   draw(form(A,[['Q',Ca,O]]),null,'#ede8f9',.95)
   draw(form(B,[['Q',Cb,O]]),null,'#ede8f9',.9)
   draw(form(H,[['C',hp,hq,inner]]),null,'#d8cae8',5.2)
 })
 return {root,mid,tip}
}
