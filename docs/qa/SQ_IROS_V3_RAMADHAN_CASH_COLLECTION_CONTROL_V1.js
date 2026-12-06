// SQ PRODUCT LAUNCH — CASH COLLECTION CONTROL SQ IROS V3.0
// QA only: no data source access, side effects, payments, or budget execution.
// Values are integer IDR; current opening cash is closing balance as of asOf;
// future flows must have unique IDs and exclude all amounts already in opening cash.
// sourceComplete/costEvidenceVerified/financeApproved are assertions supplied by a trusted future adapter, not proof by themselves.
function evaluateCashPlan(x) {
  const money=v=>Number.isSafeInteger(v)&&v>=0;
  const date=v=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
  const invalid=reason=>({status:"HOLD",reason,forecast:null,adBudget:null});
  if(!x||!date(x.asOf)||!date(x.horizon)||x.horizon<x.asOf) return invalid("DATE");
  if(!money(x.openingCash)||!money(x.reserve)||x.sourceComplete!==true||!Array.isArray(x.flows)) return invalid("MISSING_CASH_OR_SOURCE");
  if(!["scenario","committed"].includes(x.mode)) return invalid("MODE");
  const ids=new Set(), days=new Map();
  for(const f of x.flows){
    if(!f||typeof f.id!=="string"||!f.id||ids.has(f.id)||!date(f.date)||f.date<=x.asOf||!money(f.amount)||!["in","out"].includes(f.direction)||!["committed","scenario"].includes(f.basis))return invalid("INVALID_DUPLICATE_OR_PAST_FLOW");
    ids.add(f.id);
    if(f.date>x.horizon)continue;
    if(x.mode==="committed"&&f.basis!=="committed")return invalid("UNVERIFIED_COMMITTED_FLOW");
    const d=days.get(f.date)||{in:0,out:0};
    d[f.direction]+=f.amount;
    if(!money(d[f.direction]))return invalid("OVERFLOW");
    days.set(f.date,d);
  }
  let cash=x.openingCash,minCash=cash;
  const forecast=[{date:x.asOf,cash,conservativeIntradayCash:cash}];
  for(const [day,d] of [...days.entries()].sort((a,b)=>a[0].localeCompare(b[0]))){
    // Conservatively assume same-day vendor payments precede collections.
    const intraday=cash-d.out;
    cash=intraday+d.in;
    if(!Number.isSafeInteger(cash)||!Number.isSafeInteger(intraday))return invalid("OVERFLOW");
    minCash=Math.min(minCash,cash,intraday);
    forecast.push({date:day,cash,conservativeIntradayCash:intraday});
  }
  const fundingGap=Math.max(0,x.reserve-minCash);
  if(!money(fundingGap))return invalid("OVERFLOW");
  const costKnown=[x.price,x.nonAdCostPerPax,x.targetMargin,x.plannedPaidPax,x.adSpentAndCommitted,x.approvedRemainingAdCap].every(money)&&x.price>0&&x.targetMargin>=2000000&&x.costEvidenceVerified===true;
  let marginAdHeadroom=null,adBudget=null;
  if(costKnown){
    const raw=x.price-x.nonAdCostPerPax-x.targetMargin;
    const total=raw*x.plannedPaidPax-x.adSpentAndCommitted;
    if(Number.isSafeInteger(total)){
      marginAdHeadroom=Math.max(0,total);
      if(x.mode==="committed"&&x.financeApproved===true&&x.plannedPaidPax>0&&fundingGap===0&&raw>=0){
        adBudget=Math.min(marginAdHeadroom,x.approvedRemainingAdCap,Math.max(0,minCash-x.reserve));
      }
    }
  }
  return {status:fundingGap>0?"RED":x.mode!=="committed"||adBudget===null?"HOLD":"REVIEW_ONLY",forecast,minCash,fundingGap,marginAdHeadroom,adBudget,sendPermitted:false,paymentPermitted:false};
}
function runTests(){
 const base={asOf:"2026-12-06",horizon:"2027-01-23",mode:"committed",openingCash:100000000,reserve:20000000,sourceComplete:true,flows:[],price:34900000,nonAdCostPerPax:31000000,targetMargin:2000000,plannedPaidPax:10,adSpentAndCommitted:4000000,approvedRemainingAdCap:20000000,costEvidenceVerified:true,financeApproved:true};
 const cases=[
 ["cap by margin",base,r=>r.adBudget===15000000&&r.status==="REVIEW_ONLY"],
 ["unknown opening",{...base,openingCash:null},r=>r.status==="HOLD"&&r.adBudget===null],
 ["missing invoices",{...base,sourceComplete:false},r=>r.forecast===null],
 ["reserve breached",{...base,flows:[{id:"v1",date:"2027-01-12",amount:90000000,direction:"out",basis:"committed"}]},r=>r.fundingGap===10000000&&r.adBudget===null&&r.status==="RED"],
 ["same day settlement order",{...base,flows:[{id:"v",date:"2027-01-12",amount:90000000,direction:"out",basis:"committed"},{id:"c",date:"2027-01-12",amount:50000000,direction:"in",basis:"committed"}]},r=>r.fundingGap===10000000&&r.forecast[1].cash===60000000],
 ["duplicate",{...base,flows:[{id:"v",date:"2027-01-12",amount:1,direction:"out",basis:"committed"},{id:"v",date:"2027-01-13",amount:1,direction:"out",basis:"committed"}]},r=>r.status==="HOLD"&&r.forecast===null],
 ["past event double count",{...base,flows:[{id:"c",date:"2026-12-06",amount:1,direction:"in",basis:"committed"}]},r=>r.forecast===null],
 ["scenario cannot authorize",{...base,mode:"scenario"},r=>r.adBudget===null&&r.status==="HOLD"],
 ["unverified inflow",{...base,flows:[{id:"c",date:"2027-01-12",amount:100000000,direction:"in",basis:"scenario"}]},r=>r.forecast===null],
 ["unknown HPP",{...base,nonAdCostPerPax:null},r=>r.adBudget===null],
 ["no Finance approval",{...base,financeApproved:false},r=>r.adBudget===null],
 ["below margin floor",{...base,nonAdCostPerPax:34000000},r=>r.adBudget===null&&r.marginAdHeadroom===0],
 ["cash cap",{...base,openingCash:25000000},r=>r.adBudget===5000000],
 ["zero paid pax",{...base,plannedPaidPax:0},r=>r.adBudget===null],
 ["invalid date",{...base,horizon:"2027-02-31"},r=>r.status==="HOLD"],
 ["no side effects",base,r=>r.sendPermitted===false&&r.paymentPermitted===false],
 ];
 return cases.map(([name,input,check])=>({name,pass:check(evaluateCashPlan(input))}));
}
const results=runTests();
console.log(JSON.stringify(results,null,2));
if(results.some(r=>!r.pass)) throw new Error('SQ cash control QA failed');
