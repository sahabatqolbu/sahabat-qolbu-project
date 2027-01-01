function normalize(items) {
  const seen = new Set(), accepted = [], rejected = [];
  for (let i=0; i<items.length; i++) {
    const raw=items[i].json ?? {};
    const rawId=raw.id;
    const id=typeof rawId==='string' ? rawId.trim().replace(/^l:/i,'').trim() : Number.isSafeInteger(rawId) ? String(rawId) : '';
    const truthy=v=>v===true || v===1 || /^(true|1|yes)$/i.test(String(v??'').trim());
    const name=String(raw.full_name??'').trim(), email=String(raw.email??'').trim();
    const test=truthy(raw.is_test_lead)||truthy(raw.synthetic)||String(raw.uat_marker??'').trim()!==''||/test lead|dummy data|^sq[_ -](?:qa|uat|test|synth)|^abu\s+hirozhi$/i.test(name)||/^test@meta\.com$/i.test(email);
    if(test){rejected.push({index:i,reason:'TEST_OR_INTERNAL'});continue;}
    const formId=typeof raw.form_id==='string' ? raw.form_id.trim().replace(/^f:/i,'').trim() : Number.isSafeInteger(raw.form_id) ? String(raw.form_id) : '';
    const formName=String(raw.form_name??'').trim();
    if(formId!=='1429325659329261'||formName!=='SQ_FAMILY20JAN27_HI_V2_CONTROLLED'){
      rejected.push({index:i,reason:'FORM_NOT_APPROVED'});continue;
    }
    if(raw.product_code != null && String(raw.product_code).trim() !== '' && raw.product_code!=='FAMILY20JAN27'){rejected.push({index:i,reason:'HOLD_CONFLICTING_PRODUCT_CODE'});continue;}
    if(!/^\d+$/.test(id)){rejected.push({index:i,reason:'INVALID_ID'});continue;}
    if(seen.has(id)){rejected.push({index:i,reason:'DUPLICATE_IN_BATCH'});continue;}
    seen.add(id);
    let phone=String(raw.phone??'').trim().replace(/^p:/i,'').replace(/[\s().-]/g,'');
    if(/^0\d+$/.test(phone))phone='+62'+phone.slice(1);
    else if(/^62\d+$/.test(phone))phone='+'+phone;
    if(!/^\+[1-9]\d{7,14}$/.test(phone))phone=null;
    accepted.push({json:{meta_lead_id:id,source_system:'META_INSTANT_FORM',product_code:'FAMILY20JAN27',phone_e164:phone,lead_payload:raw,is_test_lead:false,ingest_status:'pending'},pairedItem:{item:i}});
  }
  return {accepted,rejected};
}

const result=normalize($input.all());
for(const r of result.rejected) console.warn('SQ_INBOUND_REJECT',r.index,r.reason);
return result.accepted;