// SQ PRODUCT LAUNCH — KONSORSIUM DISTRIBUTION SQ IROS V3.0
// Pure QA candidate: no live reads, booking, payouts, or messages. Complete authoritative snapshot and trusted approval assertions required; assertions are NOT evidence. activeBookings must include all live holds (including expiry until authorized release) and confirmed bookings across channels for this program. Atomic transaction locking/unique constraints and live re-read still required; not concurrency proof.
function evaluateDistribution(x) {
  const amount=v=>Number.isSafeInteger(v)&&v>=0;
  const id=v=>typeof v==="string"&&v.trim()!==""&&v===v.trim();
  const date=v=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
  const stop=reason=>({status:"HOLD",reason,reservePermitted:false,paymentPermitted:false,commissionPayoutPermitted:false,sendPermitted:false});
  const rules={SQ_RAMADHAN_AWAL_20270211:{cap:45,deadline:"2027-01-12"},SQ_RAMADHAN_AKHIR_20270222:{cap:41,deadline:"2027-01-23"}};
  if(!x||!Object.hasOwn(rules,x.program)||!date(x.asOf)||!date(x.settlementDue)||!date(x.vendorDue)) return stop("PROGRAM_OR_DATE");
  const rule=rules[x.program];
  if(x.asOf>=x.settlementDue||x.settlementDue>=x.vendorDue||x.settlementDue>=rule.deadline)return stop("DEADLINE");
  if(![x.sellableCapacity,x.channelCap,x.partnerCap,x.pax,x.price,x.nonCommissionCost,x.otherAcquisitionCost,x.commission,x.marginFloor].every(amount)||x.pax===0||x.sellableCapacity>rule.cap||x.channelCap>x.sellableCapacity||x.partnerCap>x.channelCap||x.price===0||x.marginFloor<2000000)return stop("UNVERIFIED_OR_INVALID_LIMITS");
  if(!["productApproved","inventoryVerified","partnerApproved","priceApproved","costVerified","financeApproved","identityVerified","consentVerified","snapshotComplete","cashGateVerified"].every(k=>x[k]===true))return stop("EVIDENCE_OR_APPROVAL");
  if(!id(x.partnerId)||!id(x.requestId)||!id(x.canonicalId)||!Array.isArray(x.travelerIds)||x.travelerIds.length!==x.pax||!x.travelerIds.every(id)||new Set(x.travelerIds).size!==x.pax||!Array.isArray(x.activeBookings))return stop("IDENTITY");
  const margin=x.price-x.nonCommissionCost-x.otherAcquisitionCost-x.commission;
  if(!Number.isSafeInteger(margin)||margin<x.marginFloor)return stop("MARGIN_FLOOR");
  let occupied=0,channelUsed=0,partnerUsed=0;
  const requests=new Set(),travelers=new Set();
  let replay=false, conflict=false;
  for(const b of x.activeBookings){
    if(!b||!id(b.requestId)||requests.has(b.requestId)||!id(b.canonicalId)||!Array.isArray(b.travelerIds)||b.travelerIds.length===0||!b.travelerIds.every(id)||!["DIRECT","CONSORTIUM","REFERRAL"].includes(b.channel)||b.channel==="CONSORTIUM"&&!id(b.partnerId))return stop("INVALID_BOOKING_SNAPSHOT");
    requests.add(b.requestId);
    for(const t of b.travelerIds){if(travelers.has(t))return stop("DUPLICATE_INVENTORY_SNAPSHOT");travelers.add(t);}
    occupied+=b.travelerIds.length;
    if(b.channel==="CONSORTIUM"){channelUsed+=b.travelerIds.length;if(b.partnerId===x.partnerId)partnerUsed+=b.travelerIds.length;}
    if(b.requestId===x.requestId){if(b.canonicalId===x.canonicalId&&b.channel==="CONSORTIUM"&&b.partnerId===x.partnerId&&b.travelerIds.length===x.pax&&b.travelerIds.every(t=>x.travelerIds.includes(t))) replay=true;else return stop("IDEMPOTENCY_CONFLICT");}
    else if(b.canonicalId===x.canonicalId||b.travelerIds.some(t=>x.travelerIds.includes(t))) conflict=true;
  }
  if(conflict)return stop("DUPLICATE_CASE_OR_TRAVELER");
  if(occupied>x.sellableCapacity||channelUsed>x.channelCap||partnerUsed>x.partnerCap)return stop("EXISTING_CAPACITY_BREACH");
  if(replay)return {...stop("IDEMPOTENT_EXISTING_REQUEST"),status:"NO_CHANGE"};
  if(x.pax>Math.min(x.sellableCapacity-occupied,x.channelCap-channelUsed,x.partnerCap-partnerUsed))return stop("INSUFFICIENT_CAPACITY");
  return {...stop("MANUAL_REVIEW_ONLY_ATOMIC_RESERVATION_REQUIRED"),status:"REVIEW_ONLY",marginPerPax:margin,remainingSellableBeforeRequest:x.sellableCapacity-occupied,dpTarget:x.pax*5000000};
}
function runTests(){
 const base={program:"SQ_RAMADHAN_AWAL_20270211",asOf:"2026-12-07",settlementDue:"2027-01-08",vendorDue:"2027-01-12",sellableCapacity:45,channelCap:15,partnerCap:5,pax:2,price:34900000,nonCommissionCost:31000000,otherAcquisitionCost:400000,commission:1000000,marginFloor:2000000,productApproved:true,inventoryVerified:true,partnerApproved:true,priceApproved:true,costVerified:true,financeApproved:true,identityVerified:true,consentVerified:true,snapshotComplete:true,cashGateVerified:true,partnerId:"TEST-P1",requestId:"TEST-R1",canonicalId:"TEST-C1",travelerIds:["TEST-T1","TEST-T2"],activeBookings:[]};
 const booking={requestId:"TEST-R0",canonicalId:"TEST-C0",channel:"CONSORTIUM",partnerId:"TEST-P1",travelerIds:["TEST-T3","TEST-T4","TEST-T5","TEST-T6"]};
 const cases=[
 ["valid synthetic review",base,r=>r.status==="REVIEW_ONLY"&&r.marginPerPax===2500000&&r.dpTarget===10000000],
 ["unknown actual inventory",{...base,inventoryVerified:false},r=>r.status==="HOLD"],
 ["missing partner agreement",{...base,partnerApproved:false},r=>r.status==="HOLD"],
 ["missing HPP",{...base,nonCommissionCost:null},r=>r.status==="HOLD"],
 ["margin breach",{...base,commission:2000000},r=>r.reason==="MARGIN_FLOOR"],
 ["cash gate failed",{...base,cashGateVerified:false},r=>r.status==="HOLD"],
 ["settlement too late",{...base,settlementDue:"2027-01-12"},r=>r.reason==="DEADLINE"],
 ["expired settlement",{...base,asOf:"2027-01-08"},r=>r.reason==="DEADLINE"],
 ["late program",{...base,program:"SQ_RAMADHAN_AKHIR_20270222",sellableCapacity:41,settlementDue:"2027-01-19",vendorDue:"2027-01-23"},r=>r.status==="REVIEW_ONLY"],
 ["over capacity",{...base,sellableCapacity:46},r=>r.status==="HOLD"],
 ["partner quota",{...base,activeBookings:[booking]},r=>r.reason==="INSUFFICIENT_CAPACITY"],
 ["channel quota",{...base,partnerCap:2,channelCap:3,activeBookings:[{...booking,partnerId:"TEST-P2",travelerIds:["TEST-T3","TEST-T4"]}]},r=>r.reason==="INSUFFICIENT_CAPACITY"],
 ["shared inventory",{...base,sellableCapacity:5,channelCap:5,activeBookings:[{...booking,channel:"DIRECT"}]},r=>r.reason==="INSUFFICIENT_CAPACITY"],
 ["same traveler direct conflict",{...base,activeBookings:[{...booking,channel:"DIRECT",travelerIds:["TEST-T1"]}]},r=>r.reason==="DUPLICATE_CASE_OR_TRAVELER"],
 ["same canonical case conflict",{...base,activeBookings:[{...booking,canonicalId:base.canonicalId}]},r=>r.reason==="DUPLICATE_CASE_OR_TRAVELER"],
 ["exact replay",{...base,activeBookings:[{...booking,requestId:base.requestId,canonicalId:base.canonicalId,travelerIds:base.travelerIds}]},r=>r.status==="NO_CHANGE"],
 ["changed replay",{...base,activeBookings:[{...booking,requestId:base.requestId}]},r=>r.reason==="IDEMPOTENCY_CONFLICT"],
 ["duplicate group traveler",{...base,travelerIds:["TEST-T1","TEST-T1"]},r=>r.reason==="IDENTITY"],
 ["duplicate inventory snapshot",{...base,activeBookings:[booking,{...booking,requestId:"TEST-R9"}]},r=>r.reason==="DUPLICATE_INVENTORY_SNAPSHOT"],
 ["unverified consent",{...base,consentVerified:false},r=>r.status==="HOLD"],
 ["unknown source",{...base,program:"UNKNOWN"},r=>r.status==="HOLD"],
 ["no side effects",base,r=>!r.reservePermitted&&!r.paymentPermitted&&!r.commissionPayoutPermitted&&!r.sendPermitted]
 ];
 return cases.map(([name,input,check])=>({name,pass:check(evaluateDistribution(input))}));
}
const results=runTests();
console.log(JSON.stringify(results,null,2));
if(results.some(r=>!r.pass)) throw new Error('SQ distribution QA failed');
