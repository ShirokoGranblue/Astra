// Four horns of the gold mount curve towards the stone between the points.
// Draw in the local plane of the fitting. No independent screen-space glint.
export function setting(ink,x,y,w,h,tilt=0,relief=1){
 const {draw,g,grad}=ink
 g.save();g.translate(x,y);g.rotate(tilt);g.scale(w,h)
 const skin='M0 -1 C.13 -.42 .32 -.17 1 0 C.36 .14 .14 .39 0 1 C-.13 .4 -.4 .13 -1 0 C-.39 -.18 -.13 -.42 0 -1Z'
 draw(skin,grad(-.6,-.78,.4,.77,'#f2b377','#ffe2b2','#edaf78','#ffdb9f'),'#905a63',.056*relief)
 draw('M0 -.96 Q.085 -.46 .42 -.25 L-.02 -.54 L-.66 -.04 L-.97 0 Q-.19 -.2 0 -.96Z','#fff0cc')
 draw('M-.95 0 Q-.17 .11 0 .96 L-.1 .36 L-.55 0Z M0 .96 Q.14 .18 .97 0 L.57 -.05 L0 .54Z','#da8d6787')
 draw('M0 -.96 Q-.13 -.26 -.77 -.064 M.78 .045 Q.175 .2 .04 .84',null,'#ffefd4',.047)
 const gem='M0 -.61 C.13 -.26 .26 -.13 .64 0 C.27 .085 .1 .29 0 .61 Q-.15 .14 -.635 0 Q-.125 -.17 0 -.61Z'
 draw(gem,grad(-.13,-.5,.16,.52,'#2336b3','#3347dd','#376bef'),'#935d70',.041)
 draw('M0 -.56 Q-.12 -.16 -.59 0 L0 -.02Z','#86bcff')
 draw('M0 -.575 L.03 -.02 L.585 0 Q.16 -.146 0 -.575Z','#446aff')
 draw('M-.595 0 L0 0 L0 .56 Q-.156 .14 -.595 0Z','#3151dc')
 draw('M0 0 L.59 0 Q.15 .12 0 .56Z','#233bdd')
 draw('M-.56 -.002 L-.06 -.039 L0 -.48 L.042 -.036 L.51 0 L.046 .031 L0 .37 L-.033 .036Z','#b8d9ffb0')
 if(w>7)draw('M-.17 -.29 L-.14 -.196 L-.03 -.17 L-.14 -.145 L-.17 -.061 L-.19 -.145 L-.275 -.17 L-.19 -.19Z','#fafdff')
 g.restore()
}
