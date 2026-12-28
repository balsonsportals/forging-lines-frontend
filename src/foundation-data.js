/* Local millimetres, origin grid 8/M. Schematic extents are drawing symbols,
   never footing sizes. Each entry is a register group, not a footing count. */
const foundationData=(()=>{
const gx=n=>8000*(n-8)+4000*Math.max(0,Math.min(n-16,4))
const letters='MLKJHGFEDCB',gy=i=>i<=5?9000*i:45000+(i-5)*8000
const items=[
['Wheel billet saws',18000,22500,6,13,'Plan','Midpoint of the paired saw area. The two parallel paths require separate blade and feed axis checks.','Confirm both saw beds and the infeed and outfeed support lines.'],
['Cut-block buffer',30000,22500,9,21,'Plan','Centre of the storage rectangle alongside the paired saws. A single cross identifies the group.','Survey both gantry rails at each support and check gauge and diagonals.'],
['Handling robots',87500,12500,17,2,'Provisional','Marker in the handling zone alongside the roller. The portal spans several stations. Its individual support ties are unresolved.','Obtain the portal post and rail schedule for robots 1–4.'],
['Wheel descaler',65000,17210,5,3,'Mixed','Approximate inlet position on the 17,210 transfer axis. The 18,550 dimension near the roller has no confirmed link to the descaler centre.','Verify the inlet axis, drainage, sump and tie to the forging press.'],
['MH-10000 press',74500,17210,5,8,'Mixed','The press symbol is approximately 1,500 left of grid 17. The through-line is dimensioned 17,210 from M.','Confirm die centre, pit walls, bearing elevations and anchor template.'],
['Cooling & lubrication',74000,8500,4,2.5,'Provisional','Illustrative service location near the first press. The register covers both presses. No separate skid datum was identified.','Obtain the support and service schedule for each press.'],
['MHRV 180/80 roller',87420,17210,7,5.5,'Tied','Roller axis 580 left of grid 18. The transfer line is 17,210 from M. Their intersection is the working reference for this review.','Confirm the rolling centre, support arrangement and perpendicular axis.'],
['MH-5000 press',97500,17210,4,7,'Mixed','Approximate centre of the second press, about 2,500 left of grid 19. Transfer axis 17,210 from M.','Verify die centre against the roller and the transverse tool change path.'],
['Tandem tool cart',97500,25000,3,6,'Provisional','Illustrative point on the projected cross-travel path of the second press. The cart position varies with travel.','Check both rail ends, gauge, rail levels, stops and interface at the press.'],
['Wheel marking press',106500,11500,4,4,'Provisional','Upper station in the outlet group. The assignment of marking and measurement to individual symbols requires confirmation.','Confirm station identity, stamping axis and base plate pattern.'],
['Wheel Check',106500,21500,4,4,'Provisional','Lower station in the outlet group. Position is a review marker pending identification of the measurement frame.','Obtain the frame centre, optical axis and isolated support details.'],
['Axle billet saws',25500,72000,7,5,'Mixed','Saw area on the longitudinal path 27,000 from G. The register lists two saws. Individual machine centres are unresolved.','Record each blade centre and the common billet feed alignment.'],
['Axle manipulators',52000,72000,3,3,'Tied','Robot I is 5,000 left of the press. Robot II is 5,000 right. From 15/G their X ties are −4,000 and +6,000, both at Y +27,000. The register’s third unit lacks a confirmed tie.','Recover both pivot centres and confirm the third unit separately.'],
['Axle descaler',47000,72000,3,3,'Provisional','Indicative inlet point near the handover area. The plan labels a handover table here. The descaler centre remains unconfirmed.','Distinguish the descaler from the table and obtain equipment-specific anchor and drain ties.'],
['MHFT-10 press',57000,72000,3.4,5.2,'Tied','Open-die press centre 1,000 right of 15 and 27,000 from G. The equipment outline is oblique. Grid crosses do not define its bolt orientation.','Verify the die axis, actual rotation, below-floor footprint and anchor template.'],
['Axle marking',48000,62000,5,4,'Plan','Approximate centre of the inclined marking cell above the handover path. Orientation is indicative.','Confirm the marking datum, rotation and support arrangement.'],
['Tables & walking beam',68250,77000,12.5,2.7,'Derived','CC101 reference at the midpoint of the 12,500 span starting 6,000 right of grid 15. Y is 27,000 + 5,000 from G. This describes one conveyor segment.','Verify the span endpoints and obtain all remaining conveyor and walking beam support stations.']
]
return items.map(([name,x,y,w,h,type,note,check],i)=>{
const b=+(i>=11),near=(a,f,t)=>a.reduce((p,q)=>Math.abs(f(q)-t)<Math.abs(f(p)-t)?q:p)
const n=near(Array.from({length:14},(_,j)=>8+j),gx,x),j=near([0,1,2,3,4,5,6,7,8,9,10],gy,y)
return {i:i+1,no:String(i+1).padStart(2,'0'),name,x,y,w,h,b,type,note,check,n,l:letters[j],gx:gx(n),gy:gy(j),dx:x-gx(n),dy:y-gy(j),rx:x-gx(b?15:18),ry:y-(b?45000:0),ref:b?'15/G':'18/M',angle:i===14?-41:i===15?-39:0}
})
})()
if(typeof module!=='undefined')module.exports=foundationData

