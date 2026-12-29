import {pattern,line,gold,linear} from '../../v002/gown/seams.mjs'
function starGuard(ink,x,y,side,t,opening){
 const {draw,g,gem}=ink
 g.save();g.translate(x,y);g.rotate(side>0?linear(-.40,.13-.26*opening,t):linear(-.38,-.26+.55*opening,t))
 const w=side>0?linear(28,41-5*opening,t):linear(24,20+8*opening,t)
 const z=linear(-24,side<0?-8:-13,t*opening)
 const d='M-'+w+' '+z+' Q-'+(w+6)+' -7 -6 -6 L20 -8 L21 -3 L-7 0 Q-'+(w+10)+' -4 -'+w+' '+z+'Z'
 draw(d,'#f5bf7f','#cf955d',1)
 draw('M-'+w+' '+(z+2)+' Q-'+(w+4)+' -5 -5 -5 L20 -7',null,'#ffe3b3',1.8)
 draw('M0 -19 Q4 -3 22 -2 L7 4 L-4 22 Q-8 1 -19 -5 Q-6 -6 0 -19Z','#f7c98e','#ce9362',1)
 draw('M0 -17 Q6 -4 22 -2 L7 2 L0 -2 L-4 19 L-5 1 L-16 -5 L-3 -7Z','#ffe6bd')
 gem(0,-1,10.2+t*opening*1.6,12.4+t*opening*2.1,.10*(1-t*opening))
 draw('M-4 -7 L-1 -10 L4 -6 L-1 -9Z','#fff4e0')
 g.restore()
}
export function legs(ink,s,art){
 const {draw,g,grad,within}=ink
 const [,pt]=pattern(ink,s,'leg')
 // Keep the original keyed movement. Shape offsets are in master pixels
 // relative to the moving knee and waist anchors, after registration to S2.
 const bend=1-s.knee
 const t=s.along([0,0],[3,.075],[5,.25],[7,.51],[9,.78],[11,.96],[13,1],[71,1])
 const drop={486479:12,520460:1,536493:-2,725462:2,754487:-2}
 const offsets={
   // Screen left, from hip through the patella. Carry the outer plane
   // under the garter and turn it back into the boot above the guard.
   582263:-6,563313:-10,555373:-17,548414:-21,529445:-16,520460:-14,503478:-7,
   611330:1,596394:1,591426:1,587445:1,
   575279:-6,603281:-3,626294:1,613339:0,580323:-5,558324:-8,
   570293:-8,594293:-4,623308:1,618324:1,586310:-5,562310:-9,
   591297:-4,607301:-3,603318:-3,585313:-4,601308:-3,606309:-3,
   570279:-3,602283:-4,626296:1,624303:1,594286:-4,587297:-6,573326:-8,554325:-4,
   541448:-14,556395:-14,569361:-12,602297:-4,584360:-7,584398:-6,571418:-8,550485:-4,551465:-6,533478:-5,
   567358:-10,582301:-7,598297:-5,559419:-10,555441:-10,535451:-12,
   506476:-9,536493:-4,486479:-6,558499:2,531511:3,
   // The bent leg presents a broader plane to the viewer.
   752321:-2,789376:-3,813414:-4,831434:-6,782481:-1,693396:3,748438:2,
   668342:1,690368:1,756332:-2,750318:-1,755328:-2,744331:-1,
   810431:-4,781389:-3,760367:-3,782478:-1,
   688372:2,709386:6,746425:1,765435:-4,744462:8,784448:-3,810439:-3,
   716513:4,704559:-2,696611:-7,684493:9,750507:3,737548:2,722585:-1,
   518491:5,496487:7,451634:4
 }
 function leg(a,b,...args){
  const values=b.match(/-?[.0-9]+/g).map(Number)
  let i=0
  const d=a.replace(/(-?[.0-9]+) (-?[.0-9]+)/g,(_,x,y)=>{
   const [u,v]=pt(+x,+y,values[i++],values[i++])
   const key=x*1000+Number(y)
   return (u+(offsets[key]||0)*t)+' '+(v+(drop[key]||0)*t)
  })
  if(i!==values.length||d.includes('NaN'))throw Error('Missing leg landmark')
  return draw(d.replace('~',crease),...args)
 }
 // Cut the sharp fold behind the bent knee back along both tangents.
 // Keep the straight-leg seam in the opening exactly as drawn.
 const inner=pt(748,438,652,408),lowSide=pt(732,455,654,423),highSide=pt(693,396,649,343)
 inner[0]+=2*t;highSide[0]+=3*t
 const towards=(a,b,k)=>a.map((x,i)=>linear(x,b[i],k)).join(' ')
 const crease='Q'+lowSide.join(' ')+' '+towards(inner,lowSide,.44*bend)+' Q'+inner.join(' ')+' '+towards(inner,highSide,.16*bend)+' Q'+highSide.join(' ')
 function fold(knee,paths){
  if(!t)return
  g.save();g.translate(knee[0],knee[1]);g.globalAlpha*=t
  for(const [shape,tone] of paths)draw(shape,tone)
  g.restore()
 }
 const dark=grad(661,166,646,488,'#443d53','#504859','#564e62')
 // The near knee flexes outwards as the front leg takes the weight.
 const L=leg('M619 192 L686 209 Q651 253 626 295 Q611 330 596 394 C591 426 587 445 568 473 L551 499 C529 511 506 494 503 478 Q520 460 529 445 Q548 414 555 373 Q563 313 582 263Z',
 'M560 88 L618 115 Q619 181 604 232 Q590 286 563 360 C552 397 544 415 531 441 L524 458 C509 475 493 455 484 440 Q491 426 496 407 Q504 378 511 350 Q530 267 543 218Z',dark,line,.95)
 within(L,()=> {
  leg('M541 448 Q556 395 569 361 L602 297 C584 360 584 398 571 418 Q591 382 606 406 L550 485 L551 465 L533 478Z','M474 446 Q504 391 518 335 L558 272 C547 332 516 391 521 409 Q535 379 546 384 L519 467 L512 447 L491 459Z','#42385063')
  leg('M567 358 Q582 301 598 297 L559 419 Q555 441 535 451Z','M524 318 Q533 286 552 271 L507 402 Q503 420 490 432Z','#72678144')
  fold(s.kneeA,[
   ['M-39 -36 Q-24 -49 -20 -67 Q-21 -49 -27 -42 L-18 -47 Q-26 -36 -39 -36Z','#3e354b50'],
   ['M-11 -44 Q-1 -66 14 -70 Q-4 -58 -11 -44Z','#87789048'],
   ['M-35 -28 Q-27 -37 -17 -32 L-7 -37 Q-15 -29 -20 -30Z','#77698443']
  ])
 })
 const R=leg('M654 201 L695 211 C705 273 752 321 789 376 C813 414 831 434 782 481 Q778 485 745 484 L725 464 ~ 668 342 L635 245Z',
 'M623 85 L668 91 C684 199 696 275 700 347 C705 386 701 422 699 443 Q689 461 656 457 L647 442 ~ 645 281 L639 203Z',dark,line,.94)
 within(R,()=> {
  leg('M688 372 Q709 386 746 425 L765 435 L744 462 Q784 448 810 439 L775 517 L681 488Z',
      'M630 353 Q660 386 666 414 L665 429 L661 441 Q688 434 719 425 L695 479 L638 474Z','#42394e50')
  leg('M729 312 Q796 395 810 431 L781 389 L760 367Z','M685 250 Q716 357 698 422 L692 370 L681 361Z','#80728945')
  fold(s.kneeB,[
   ['M-30 -69 Q-7 -46 6 -51 Q-6 -49 -10 -43 Q-15 -51 -30 -51Z','#392f483c'],
   ['M-8 -66 Q6 -55 24 -58 Q14 -55 4 -56 Q4 -59 -8 -66Z','#39304a48'],
   ['M15 -46 Q31 -65 43 -66 L48 -58 Q32 -61 15 -46Z','#84779033']
  ])
 })
 leg('M615 170 Q650 175 691 192 Q708 252 737 294 L673 321 L655 323 Q641 300 624 320 L575 281Z',
     'M562 75 Q614 68 661 71 Q677 171 688 238 L641 242 L623 190 Q615 197 606 238 L550 234Z','#493f57',line,.89)
 // Two narrow garters. Both skin strips follow the local axis of the thigh.
 const bone='#fae2d1',rim='#bc918b',low='#51475e'
 leg('M575 279 Q603 281 626 294 L613 339 Q580 323 558 324Z','M549 232 Q575 238 603 237 L591 286 Q565 285 537 281Z',bone,rim,1)
 leg('M570 293 Q594 293 623 308 L618 324 Q586 310 562 310Z','M546 247 Q568 250 598 253 L594 269 Q567 269 542 263Z',low)
 leg('M591 297 L607 301 L603 318 L585 313Z M601 308 L606 309','M553 249 L570 250 L568 268 L548 265Z M567 258 L573 258',null,gold,2)
 leg('M570 279 Q602 283 626 296 L624 303 Q594 286 587 297 L573 326 L554 325Z','M550 233 Q578 238 602 238 L599 245 Q573 239 565 248 L552 283 L536 281Z','#ca787332')
 leg('M672 319 Q700 296 730 291 L756 332 Q720 339 690 368Z','M638 238 Q661 236 685 232 L692 280 Q671 287 644 286Z',bone,rim,.84)
 leg('M677 334 Q713 307 741 304 L750 318 Q704 333 684 351Z','M640 253 Q661 253 687 248 L690 265 Q661 268 642 269Z',low)
 leg('M715 311 L730 305 L740 318 L722 324Z M713 321 L720 318','M668 252 L686 249 L688 266 L669 268Z M665 261 L673 260',null,gold,2)
 leg('M674 313 Q716 280 730 290 L755 328 L744 331 Q727 278 679 324Z','M636 238 Q668 240 684 232 L696 281 L680 283 Q685 229 641 244Z','#d880783e')
 // Calves are articulated separately above the fixed ankle emblems.
 const boot=grad(514,460,526,606,'#4c4356','#53495e','#595266')
 const opening=Math.max(0,1-s.n/10)
 const rimLine='rgb('+[130-49*s.knee*opening-38*t,116-44*s.knee*opening-35*t,145-51*s.knee*opening-38*t].map(Math.round).join(',')+')'
 const c1=leg('M506 476 Q536 493 554 489 C558 499 531 511 515 550 Q489 605 479 630 L450 628 Q454 562 470 518 Q486 479 506 476Z',
 'M487 437 Q509 454 531 443 C537 470 512 511 498 550 Q486 592 479 624 L449 624 Q459 526 470 483 Q477 449 487 437Z',boot,rimLine,1.12)
 within(c1,()=>{
  leg('M538 493 Q500 523 476 618 L485 616 L542 504Z','M516 447 Q484 511 471 617 L478 615 L518 460Z','#736984b6')
  leg('M518 491 Q496 487 451 634 L454 554 L479 484Z','M486 439 Q461 489 447 628 L444 551 L452 432Z','#40394a58')
 })
 const c2=leg('M725 462 Q754 487 782 478 C749 530 722 585 698 623 L666 626 Q670 614 679 577 Q691 501 725 462Z',
 'M647 439 Q677 461 698 447 C696 496 695 578 698 623 L666 626 Q667 609 657 564 Q637 474 647 439Z',boot,rimLine,1.04)
 within(c2,()=>{
  leg('M770 483 Q737 548 704 623 L750 507Z','M690 450 Q687 540 689 613 L683 487Z','#887b98a8')
  leg('M716 513 Q704 559 696 611 L674 630 L684 493Z','M654 463 Q652 508 672 608 L649 578 L634 427Z','#382c4450')
 })
 starGuard(ink,...pt(535,499,510,452),-1,s.knee,opening)
 starGuard(ink,...pt(765,488,688,453),1,s.knee,opening)
 // Preserve the two accepted native ankle plates, the soles and the heel gap.
 g.save()
 const a=draw('M453 607 L482 605 L483 627 L502 695 L500 763 L415 763 L420 663 L445 630Z M667 610 L697 613 L704 637 L724 670 L795 717 L777 757 L621 757 L638 664Z')
 g.clip(a);g.drawImage(art.S2,710,1200,390,161,410,600,390,161);g.restore()
}
