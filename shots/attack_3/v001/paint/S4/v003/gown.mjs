import {dynamics} from './gown/seams.mjs'
import {legs} from './gown/legs.mjs'
import {train,front,distant} from './gown/folds.mjs'
import {sash} from './gown/jewels.mjs'
export function gown(ink,p,art,behindArms=()=>{}) {
 const s=dynamics(p)
 ink.g.save()
 ink.g.translate(300,600)
 train(ink,s)
 distant(ink,s)
 ink.g.restore()
 behindArms()
 ink.g.save()
 ink.g.translate(300,600)
 legs(ink,s,art)
 front(ink,s)
 sash(ink,s)
 ink.g.restore()
}
