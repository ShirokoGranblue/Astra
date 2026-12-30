// Retain the native, painted cheek of the pauldron, separating it from
// the moving ribbons below. Both passes share the same local transform.
export function enamel({g,draw,within},art){
 const clip=draw('M-37 10 Q-33 4 -36 -14 L-35 -21 L-29 -16 Q-26 -29 -10 -38 L-6 -43 L-7 -37 Q22 -42 18 -71 C31 -62 39 -42 32 -12 Q45 -9 50 -3 Q32 2 48 22 Q52 25 55 32 L48 31 Q66 45 68 67 Q70 77 59 86 C51 65 32 59 11 51 L-9 27 Q-17 15 -37 10Z','#605673')
 within(clip,()=>{
  g.imageSmoothingQuality='high'
  g.drawImage(art.K13,940,457,128,172,-44,-78,128,172)
 })
}
