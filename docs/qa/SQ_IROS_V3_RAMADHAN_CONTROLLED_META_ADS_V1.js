// SQ PRODUCT LAUNCH — CONTROLLED META ADS SQ IROS V3.0
// Pure isolated QA. Integer IDR; reconciled mature cohort and verified source assertions must come from a trusted adapter; assertions alone do not constitute evidence. cashHeadroomAllocated and approvedRemainingCap must be program allocated, net of existing obligations and other program commitments. nonAdCost includes all non-ad costs incl partner costs if attributed; incurredAndCommittedCost includes paid-acquisition costs once, incl applicable ad taxes/fees. Scaling proposal is incremental daily review only, not authorization or a lifetime cap; require recheck exposure through remaining schedule. No API calls or side effects.
function evaluateAds(x) {
 const money=v=>Number.isSafeInteger(v)&&v>=0;
 const ratio=(s,n)=>n>0?s/n:null;
 const stop=reason=>({status:"HOLD",reason,remainingBudget:null,scaleProposal:null,activatePermitted:false,spendChangePermitted:false,capiPermitted:false});
 if(!x||!["SQ_RAMADHAN_AWAL_20270211","SQ_RAMADHAN_AKHIR_20270222"].includes(x.program))return stop("PROGRAM");
 if(!["spend","uniqueLeads","qualifiedLeads","p1Leads","p0Leads","dpBookings","dpPax","paidPax","approvedRemainingCap","cashHeadroomAllocated","price","nonAdCost","marginFloor","conservativePaidPax","incurredAndCommittedCost","remainingInventory","dailyBudget","proposedMinMatureLeads","proposedMinPaidPax"].every(k=>money(x[k])))return stop("MISSING_OR_INVALID");
 if(x.marginFloor<2000000||x.price===0||x.paidPax>x.dpPax||x.dpBookings>x.uniqueLeads||x.dpBookings>x.dpPax||x.qualifiedLeads>x.uniqueLeads||x.p1Leads>x.uniqueLeads||x.p0Leads>x.uniqueLeads||x.conservativePaidPax>x.paidPax+x.remainingInventory||x.incurredAndCommittedCost<x.spend||x.proposedMinPaidPax<1||x.proposedMinMatureLeads<1)return stop("COUNT_OR_COST_INCONSISTENCY");
 if(!["productApproved","creativeApproved","formMappingVerified","financeApproved","costVerified","cashGateVerified","inventoryVerified","cohortReconciled","currencyVerified","consentVerified","intakeE2EVerified","csCapacityVerified","releaseApproved","thresholdsApproved"].every(k=>x[k]===true))return stop("EVIDENCE_OR_APPROVAL");
 const metrics={cpl:ratio(x.spend,x.uniqueLeads),cpql:ratio(x.spend,x.qualifiedLeads),cpdpBooking:ratio(x.spend,x.dpBookings),cpdpPax:ratio(x.spend,x.dpPax),cacPaidPax:ratio(x.spend,x.paidPax)};
 const headroom=x.price-x.nonAdCost-x.marginFloor;
 const total=headroom*x.conservativePaidPax-x.incurredAndCommittedCost;
 if(!Number.isSafeInteger(total))return stop("OVERFLOW");
 const remainingBudget=Math.min(x.approvedRemainingCap,x.cashHeadroomAllocated,Math.max(0,total));
 const out={...stop("MANUAL_REVIEW_ONLY"),metrics,remainingBudget,marginAcquisitionCeiling:Math.max(0,headroom)};
 if(headroom<=0||remainingBudget<=0||x.remainingInventory===0)return {...out,status:"HOLD",reason:"NO_MARGIN_CASH_OR_INVENTORY"};
 if(x.cohortMature!==true||x.uniqueLeads<x.proposedMinMatureLeads||x.paidPax<x.proposedMinPaidPax||metrics.cacPaidPax===null)return {...out,status:"LEARN_REVIEW",reason:"INSUFFICIENT_MATURE_EVIDENCE"};
 if(metrics.cacPaidPax>headroom)return {...out,status:"RED_REVIEW",reason:"CAC_ABOVE_MARGIN_CEILING"};
 const targetIncrease=Math.min(Math.floor(x.dailyBudget*0.2),remainingBudget);
 return {...out,status:targetIncrease>0?"SCALE_REVIEW":"CONTINUE_REVIEW",scaleProposal:targetIncrease>0?targetIncrease:null};
}
function runTests(){
 const base={program:"SQ_RAMADHAN_AWAL_20270211",spend:1000000,uniqueLeads:50,qualifiedLeads:20,p1Leads:15,p0Leads:5,dpBookings:4,dpPax:6,paidPax:3,approvedRemainingCap:2000000,cashHeadroomAllocated:1000000,price:34900000,nonAdCost:31000000,marginFloor:2000000,conservativePaidPax:5,incurredAndCommittedCost:1000000,remainingInventory:10,dailyBudget:200000,proposedMinMatureLeads:30,proposedMinPaidPax:3,productApproved:true,creativeApproved:true,formMappingVerified:true,financeApproved:true,costVerified:true,cashGateVerified:true,inventoryVerified:true,cohortReconciled:true,currencyVerified:true,consentVerified:true,intakeE2EVerified:true,csCapacityVerified:true,releaseApproved:true,thresholdsApproved:true,cohortMature:true};
 const cases=[
 ["valid mature cohort",base,r=>r.status==="SCALE_REVIEW"&&r.remainingBudget===1000000&&r.scaleProposal===40000],
 ["correct denominator",base,r=>r.metrics.cpql===50000&&r.metrics.cpdpBooking===250000&&r.metrics.cpdpPax===1000000/6&&r.metrics.cacPaidPax===1000000/3],
 ["unapproved product",{...base,productApproved:false},r=>r.status==="HOLD"],
 ["unapproved budget",{...base,financeApproved:false},r=>r.status==="HOLD"],
 ["unverified HPP",{...base,nonAdCost:null},r=>r.status==="HOLD"],
 ["bad program route",{...base,formMappingVerified:false},r=>r.status==="HOLD"],
 ["no intake E2E",{...base,intakeE2EVerified:false},r=>r.status==="HOLD"],
 ["no consent",{...base,consentVerified:false},r=>r.status==="HOLD"],
 ["no CS capacity",{...base,csCapacityVerified:false},r=>r.status==="HOLD"],
 ["unreconciled cohort",{...base,cohortReconciled:false},r=>r.status==="HOLD"],
 ["cash failure",{...base,cashGateVerified:false},r=>r.status==="HOLD"],
 ["zero cash cap",{...base,cashHeadroomAllocated:0},r=>r.status==="HOLD"&&r.remainingBudget===0],
 ["zero inventory",{...base,remainingInventory:0,conservativePaidPax:3},r=>r.status==="HOLD"],
 ["margin infeasible",{...base,nonAdCost:34000000},r=>r.status==="HOLD"],
 ["insufficient sample",{...base,proposedMinMatureLeads:100},r=>r.status==="LEARN_REVIEW"],
 ["immature cohort",{...base,cohortMature:false},r=>r.status==="LEARN_REVIEW"],
 ["zero paid pax",{...base,paidPax:0},r=>r.status==="LEARN_REVIEW"&&r.metrics.cacPaidPax===null],
 ["excess CAC",{...base,spend:6000000,incurredAndCommittedCost:6000000},r=>r.status==="RED_REVIEW"],
 ["committed spend cap",{...base,incurredAndCommittedCost:9500000},r=>r.status==="HOLD"&&r.remainingBudget===0],
 ["inconsistent count",{...base,qualifiedLeads:51},r=>r.status==="HOLD"],
 ["unapproved thresholds",{...base,thresholdsApproved:false},r=>r.status==="HOLD"],
 ["cap scales increase",{...base,approvedRemainingCap:10000},r=>r.scaleProposal===10000],
 ["no side effects",base,r=>!r.activatePermitted&&!r.spendChangePermitted&&!r.capiPermitted]
 ];
 return cases.map(([name,input,check])=>({name,pass:check(evaluateAds(input))}));
}
const results=runTests();
console.log(JSON.stringify(results,null,2));
if(results.some(r=>!r.pass)) throw new Error('SQ controlled ads QA failed');
