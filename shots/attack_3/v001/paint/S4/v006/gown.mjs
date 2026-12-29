import {dynamics} from './gown/seams.mjs'
import {legs} from './gown/legs.mjs'
import {train,front,distant,border} from './gown/folds.mjs'
import {metal} from './gown/metals.mjs'
import {sash} from './gown/jewels.mjs'
export function gown(ink,p,art,behindArms=()=>{}) {
 const s=dynamics(p)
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
 legs(ink,s,art)
 front(ink,s)
 sash(ink,s)
 ink.g.restore()
}
