import {dynamics} from '../v002/gown/seams.mjs'
import {legs} from './gown/legs.mjs'
import {train,front,distant} from '../v002/gown/folds.mjs'
import {sash} from '../v002/gown/jewels.mjs'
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
 const {medal,first,j2}=sash(ink,s)
 ink.g.restore()
 const xy=([x,y])=>[x+300,y+600]
 return {hem:xy(s.hem),knee:xy(s.kneeA),farKnee:xy(s.kneeB),train:xy(s.train),medal:xy(medal),sashNear:xy(j2),sashFar:xy(first)}
}
