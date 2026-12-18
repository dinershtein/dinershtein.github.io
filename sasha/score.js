// EGF Sibiu 2014, round 3. Each SGF coordinate is followed by captured points.
export const record="ce pp nq qn od dp pr qq kq dc fd de dd ed cd ec ee df cc fc gd hb bg id ef dg gf mc qc di ig bh db eb gc gb ea fb bb if jf ie jg hg eh eg fg fh gh hh fifh dh hi ih hf ii hk ne lf ik kd kc lc ke ld lb md nd jc kb jd jb ic oc qf ib il jk dk ck cl dl cj bk ek bj dm cm eldl bm cn bl jl hl ep eq fq dq fp kl jn kp kk kh lg hj gk gj km ll lp hm fj ko lm lo kj ml ij mp lq mq mr nr lr jq bo do dn jjij ji ij jh gl fk jr np mo jp jo ip oq iq ns ir bq mm io nm in jm on cg dj ch cicj ah bi pl qh qm rn qj pj pi ph oj oi pkpj lj ki qi ni pjpi ob nj pipj rd ohoi rc pc nc pe rf rg qe pf qg sf re pg rh sh sgrg nb mb rgsg hc riqhrhqiphqg".split(' ')
export function position(n) {
  const stones=new Map()
  record.slice(0,n).forEach((move,i)=>{
    stones.set(move.slice(0,2),i%2)
    for(let k=2;k<move.length;k+=2) stones.delete(move.slice(k,k+2))
  })
  return stones
}
export const xy=point=>[point.charCodeAt(0)-97,point.charCodeAt(1)-97]
