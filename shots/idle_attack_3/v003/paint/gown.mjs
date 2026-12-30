import {ribbons,clasp} from './gown/ornaments.mjs'
import {pleats} from './gown/folds.mjs'
import {frameOf} from '../../../attack_3/v001/paint/S4/v010/frame.mjs'
import {dynamics} from '../../../attack_3/v001/paint/S4/v010/gown/seams.mjs'
import {greaves} from './gown/legs.mjs'

export function gown(ink,art,k,s4,p,rig,native,outer){
 const {fabric}=ink
 const s=dynamics(s4)
 const {B,tilt}=frameOf(s4)
 s.buckle=[B[0]-300,B[1]-600]
 s.tilt=tilt
 fabric.dress(s)
 const {behind,fore,nearEdge,b}=pleats(ink,fabric,k,s,rig)
 behind()
 outer()
 fore()

 const joints=greaves(ink,k,s,art,native)

 nearEdge()
 ribbons(ink,k,s,b,joints)
 return clasp(ink,k,s,rig)
}
