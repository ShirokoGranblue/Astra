import {frameOf} from './frame.mjs'
import {dynamics} from './gown/seams.mjs'
import {legs} from './gown/legs.mjs'
import {train,front,distant,border} from './gown/folds.mjs'
import {metal} from './gown/metals.mjs'
import {sash,pendants} from './gown/jewels.mjs'
export function gown(ink,p,art,behindArms=()=>{}) {
 const s=dynamics(p)
 const {B,tilt}=frameOf(p)
 s.buckle=[B[0]-300,B[1]-600]
 s.tilt=tilt
 ink=metal(ink)
 ink.g.save()
 ink.g.translate(300,600)
 train(ink,s)
 distant(ink,s)
 ink.g.restore()
 behindArms()
 ink.g.save()
 ink.g.translate(300,600)
 border(ink,s)
 const legControl=legs(ink,s,art)
 pendants(ink,s,legControl)
 front(ink,s)
 sash(ink,s)
 ink.g.restore()
 return legControl
}
