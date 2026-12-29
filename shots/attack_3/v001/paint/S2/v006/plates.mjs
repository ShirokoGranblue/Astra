// The near silver plate, the far plate and the leather waist turn at different
// rates. Control points are drawn edge-on on the receding side of the chest.
import {smooth,mix} from '../../S1/v007/ink.mjs'
export function shell({pen,grad,within,draw,gem,g},p){
 const {yaw:t,hip:h,lift:l,belt:b,chest:c,head}=p
 const drift=(x,y)=>{
  const v=smooth((y-558)/96),k=smooth((533-y)/41)
  const [u,w]=mix(mix(c,b,v),head,k*.76)
  const a=smooth((x-834)/76),z=smooth((x-918)/53)
  const turn=(-15+30*a-11*z)*t+(-8+13*a)*l
  const xOffset=turn*(1-v)*(.97-.62*k)+h*v*(7*a-9*z-2)
  return [u+xOffset,w+(a-.58)*(15*t+8*l)*(1-v)-3*l*(1-z)+1.8*h*v]
 }
 const q=pen(drift),line='#b3a4c1',gold='#dfb48e',light='#ffd9ae'
 const box=pen((x,y)=>{
  const g=smooth((646-y)/40)
  const at=(x-912)/55
  return [b[0]+g*(c[0]-b[0])+(8*g*t+3*h)*(1-at*at)-1.8*h*(1-g),b[1]+g*(c[1]-b[1])+at*(g*6*t+2*h)]
 })
 // Fitted dark corset and the seam turning into the belt. The buckle and
 // waist pendants in the foreground meet this surface at the hip phase.
 const bodice=box('M850 580 Q894 586 958 582 Q951 607 955 626 L954 656 L973 677 L951 683 L908 673 L856 693 L867 662 Q868 635 849 604Z',grad(858+b[0],612+b[1],956+b[0],652+b[1],'#4e465b','#42394f','#584e64'),'#4e415a',.76)
 within(bodice,()=>{
  box('M848 607 Q860 638 894 648 L871 681 L844 657Z','#41374e')
  box('M880 598 Q911 603 919 617 Q926 602 946 601 L919 586Z','#91839e')
  box('M905 600 Q913 602 919 608 L928 599 L919 592Z','#b4aac8')
  box('M883 604 Q895 626 894 648 M945 606 Q938 627 939 648',null,'#d7a77f',1.6)
  box('M919 612 L919 645',null,'#ac96a6',.96)
  box('M863 642 Q910 644 956 642 L960 662 L864 666Z','#493e52')
  box('M857 615 Q868 615 889 611 L895 620 L919 598 L943 619 L949 609 L962 615 L960 620 L949 617 L943 623 L919 602 L895 624 L889 618 L866 621Z','#32273d66')
 })
 // Underarm and the thin diagonal shoulder strap are exposed when raised.
 const ax=pen((x,y)=>{
  const near=[p.sx-787,p.sy-557],d=drift(x,y)
  const f=smooth((849-x)/53)*smooth((604-y)/63)
  return mix(d,near,f)
 })
 ax('M793 540 Q818 501 880 495 L888 526 L848 602 Q831 593 819 565Z','#f2cfc5','#cb9da0',.8)
 ax('M805 555 Q829 564 870 514 L844 593 Q825 587 805 555Z','#dfa7a3')
 ax('M824 568 Q843 553 864 520 L871 519 Q848 548 834 576Z','#4e4055','#dda675',1.65)
 // The small mail insert tucks under the hair as the arm clears the collar.
 const cover=pen(addInset)
 function addInset(x,y){
  const [dx,dy]=drift(x,y)
  const slide=smooth((p.n-1)/14)*smooth((877-x)/57)
  return [dx+42*slide,dy+12*slide]
 }
 cover('M812 507 Q837 503 858 497 L875 495 L850 540 Q826 521 812 507Z','#e5ddef')
 cover('M818 507 Q834 511 853 503 Q841 527 845 539 Q826 530 818 507Z','#d3c7df')
 // The dark side panel turns into the light at the rim of the near plate.
 q('M831 574 Q847 551 863 521 L895 526 Q863 580 905 606 L858 615 Q843 606 831 574Z','#d3c9df','#a496b1',1)
 q('M839 561 Q840 590 869 605 L857 608 Q845 600 839 561Z','#b7a8c7')
 // Collarbone, crossed harness and neck socket below the jaw.
 q('M852 543 L871 493 L876 451 L910 461 L907 492 Q919 503 944 514 L962 551 L919 578Z',grad(886+c[0],471+c[1],884+c[0],543+c[1],'#e5a8a8','#f1c2ba','#ffdfd2'),'#cd9f9c',.7)
 q('M874 469 L889 496 L905 503 L911 475Z','#cb909778')
 q('M873 479 Q886 477 897 491 Q902 480 910 480 Q905 491 912 499 L897 507 L875 497Z','#504559','#e4ae7d',2.3)
 q('M878 483 Q887 485 894 493 L890 497 L876 492Z','#63596a')
 q('M898 490 Q903 482 910 481',null,light,1.5)
 // The gold piping runs into both shoulder straps and is lit on the upper edge.
 q('M849 526 L880 496 L892 506 L854 547 L847 545Z','#c2b6d0')
 q('M852 529 L877 501 L887 505 L853 541Z','#ede2ef')
 q('M904 500 L912 494 L955 513 L960 543 L948 539 L921 518Z','#c7bad4','#b6a6c5',.7)
 q('M911 501 L915 498 L946 515 L948 533 L929 517Z','#f1e5ee')
 q('M888 488 L897 498 L905 486 L904 499 L897 507 L889 501Z','#edbb89')
 q('M876 484 Q887 481 895 501 L890 507 L874 503Z M907 483 Q900 485 900 500 L909 502Z','#52465c')
 q('M875 483 Q890 478 897 499 Q901 479 909 482',null,'#ffd7a7',1.65)
 q('M848 539 Q867 515 884 501 L902 498 Q929 512 950 529 L944 539 L900 513 L884 524 L856 555Z','#d89a974e')
 q('M895 497 Q869 518 847 549 L848 556 Q876 523 898 507 Q920 519 948 533 L948 527Z','#4d425a','#dfae82',1.7)
 q('M851 539 Q875 504 885 503 L889 505 Q871 519 854 543Z M913 503 L946 520 L949 528Z','#f8c898','#e1ad87',.75)
 q('M856 532 L862 524 L862 530Z M875 508 L877 514 L881 507Z M919 508 L936 517 L930 517Z','#fff3de')
 q('M870 531 Q880 513 899 512 L911 529 L909 537 L889 531Z','#fff4e551')
 q('M896 523 L911 515 L930 528 L919 533 L903 530Z','#ffeadd')
 q('M888 527 L897 519 L902 526 L893 532Z M917 534 L931 524 L938 531 L928 538Z','#baaed049')
 q('M852 544 L894 502 M902 503 L946 527',null,light,1.2)
 q('M883 524 Q893 526 905 536 Q911 531 927 529 L908 541Z','#f0bdb36b')
 const gemAt=(x,y,w,h,a)=>{const [u,v]=drift(x,y);gem(x+u,y+v,w,h,a)}
 gemAt(899,506,9.5,10.8,-.21+.12*t)
 q('M899 514 L904 521 L907 527 L905 530 L911 535',null,'#fcdea9',1.7)
 q('M903 521 L907 524 L904 527 L901 524Z','#fff4d7','#f1bb8b',1)
 // Interlocking ivory plates sit on an articulated lower rim.
 q('M849 558 Q890 556 920 568 Q951 552 966 561 L961 592 L953 616 L948 614 L941 619 L918 597 L892 619 L887 613 L856 618 Q842 603 841 581Z','#e4daeb',line,.91)
 q('M843 581 Q849 594 878 601 L866 613 L857 616Z M954 589 Q966 582 967 562 L956 612 L948 608Z','#c9bdd8')
 q('M884 597 L891 613 L918 594 L944 611 L949 591Z','#eae2f2')
 const far=q('M916 564 Q941 532 955 544 Q980 556 964 584 Q949 606 921 592 L914 582Z',grad(936+c[0],541+c[1],954+c[0],591+c[1],'#eee6f3','#e5dff0','#d4c9df'),line,.9)
 within(far,()=>{
  q('M913 587 Q944 562 978 568 L975 614 L914 611Z','#c4bad3')
  q('M941 545 Q956 540 964 559 Q951 548 940 550Z','#f9eff5')
  q('M965 555 Q973 590 943 599 L972 600Z','#b8a9c4')
 })
 const near=q('M847 557 Q848 547 860 539 Q870 534 898 542 Q915 547 922 572 Q922 587 902 595 Q872 607 852 590 Q839 576 847 557Z',grad(868+c[0],536+c[1],898+c[0],598+c[1],'#f3eaf3','#e7e0ef','#e1d9ea'),line,.93)
 within(near,()=>{
  q('M840 559 Q860 534 904 553 L900 537 L854 528Z','#ac9eba52')
  q('M837 566 Q883 562 917 583 Q920 592 934 596 L910 622 L844 615Z',grad(858+c[0],563+c[1],893+c[0],605+c[1],'#c3b9d3','#cbc0d9','#c3b6d1'))
  q('M840 547 Q842 587 864 596 L834 590Z','#b9abc7')
  q('M845 566 Q859 536 886 545 Q857 547 856 577Z','#fff5f527')
  q('M866 594 Q896 600 913 583 Q905 605 866 594Z','#af9fc748')
  q('M848 562 Q856 537 884 544 Q860 544 848 562Z M898 546 L884 565 L891 565 L903 549Z','#fff4f569')
 })
 q('M857 532 Q875 532 895 536 L912 543 L926 537 Q942 530 954 540 L951 546 Q934 542 920 566 Q913 551 898 548 Q875 542 860 546Z','#ded4e6','#cbaa9e',.93)
 q('M859 533 Q877 534 894 537 L910 544 L920 540 L930 536 L943 536 L931 542 L921 558 L897 545 Q873 538 861 542Z',grad(864+c[0],537+c[1],931+c[0],538+c[1],'#c3b5d0','#ebe3ee','#d1c5d9','#eae1ee'))
 q('M866 543 Q909 544 919 566 Q927 552 937 547 L920 572 Q906 548 867 548Z','#6f587e34')
 q('M867 546 L873 542 L875 548Z M861 536 L868 538 L865 542Z M925 542 L934 536 L932 543Z','#f1c89b')
 q('M858 533 Q889 531 908 543 M920 563 Q934 539 953 545',null,light,2.35)
 q('M861 544 Q904 542 920 566',null,'#c99972',1.65)
 q('M865 542 Q906 542 919 562',null,'#fbd9ac',1.2)
 q('M900 547 L908 529 L928 542 L920 565Z','#a3787f40','#cc9b7e',1.5)
 gemAt(914,544,13.4-1.25*t,16.8,-.34+.22*t)
 q('M903 546 L910 533 L914 532 L908 540Z','#ffffff62')
 q('M860 609 L887 602 L887 611 L857 615Z M948 606 L957 605 L954 613 L946 611Z','#eee6f4')
 q('M862 607 L883 604 L887 610 L860 614Z M888 607 L906 599 L894 612Z','#fff9fa9b')
 q('M908 565 L921 574 M904 583 Q915 589 918 597 Q924 588 934 582 M880 600 L893 620 L918 597 L941 620 L949 598 M857 616 L889 610 M944 611 L955 614',null,'#745b7c62',3.35)
 q('M909 563 Q914 565 920 571 M904 581 Q917 587 918 595 Q922 585 934 580 M881 600 L893 618 L918 595 L941 618 L949 597 M857 614 L889 608 M944 609 L955 612',null,gold,3.45)
 q('M908 562 L920 570 M905 580 Q917 585 918 594 Q923 585 934 580 M881 597 L893 616 L918 594 L941 616 L949 595 M857 613 L889 607 M944 608 L955 611',null,light,2.05)
}
