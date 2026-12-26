/* ═══ ASO-EBI ORDERS: state, prices and submission ═══
   Fabrics, photos and payment accounts come from the site's own config. The
   attire-order function keeps its own copy and works out every name and total
   itself, so a new fabric must be added there too before it can be ordered. */
const AO_CATALOG=SITE.attire?SITE.attire.catalog:{};
const AO_PAYMENT=SITE.attire?SITE.attire.payment:[];

function aoPaymentRegions(){
  const matched=AO_PAYMENT.filter(r=>r.currencies.includes(aoState.currency));
  return matched.length?matched:AO_PAYMENT;
}

function aoVisiblePaymentIds(){
  return aoPaymentRegions().reduce((ids,r)=>ids.concat(r.methods.map(m=>m.id)),[]);
}

const AO_FIELDS=[
  {id:'firstName',label:'First Name',type:'text',auto:'given-name',required:true,half:true},
  {id:'lastName',label:'Last Name',type:'text',auto:'family-name',required:true,half:true},
  {id:'email',label:'Email Address',type:'email',auto:'email',required:true,
    hint:'Your order confirmation is sent here.'},
  {id:'phone',label:'Phone Number',type:'tel',auto:'tel',required:true},
  {id:'shippingAddress',label:'Shipping Address',type:'text',auto:'street-address',required:true},
  {id:'city',label:'City',type:'text',auto:'address-level2',required:true,half:true},
  {id:'state',label:'State / Region',type:'text',auto:'address-level1',required:false,half:true},
  {id:'postalCode',label:'ZIP / Postal Code',type:'text',auto:'postal-code',required:false,half:true},
  {id:'country',label:'Country',type:'text',auto:'country-name',required:true,half:true}
];

/* Pricing. USD is the currency of record — every other figure shown is a
   live conversion for the guest's convenience, and the server recomputes the
   total from its own copy of these numbers rather than trusting the client. */
const AO_PRICE_PER_YARD_USD=9;      // $45 for the standard 5 yards
const AO_DEFAULT_YARDS=5;
const AO_MIN_YARDS=1;
const AO_MAX_YARDS=20;
const AO_ACCESSORY_PRICE_USD=5;     // flat, regardless of yardage

const AO_CURRENCIES=[
  {code:'USD',label:'US Dollar',flag:'🇺🇸'},
  {code:'NGN',label:'Nigerian Naira',flag:'🇳🇬'},
  {code:'GBP',label:'British Pound',flag:'🇬🇧'},
  {code:'EUR',label:'Euro',flag:'🇪🇺'},
  {code:'CAD',label:'Canadian Dollar',flag:'🇨🇦'}
];

/* The first guess comes from the device's own time zone, so no visitor's
   address is sent to a lookup service. The guest can always change it. */
const AO_ZONE_CURRENCY={'Africa/Lagos':'NGN','Europe/London':'GBP','America/Toronto':'CAD','America/Vancouver':'CAD',
  'America/Edmonton':'CAD','America/Winnipeg':'CAD','America/Halifax':'CAD','Europe/Dublin':'EUR','Europe/Paris':'EUR',
  'Europe/Berlin':'EUR','Europe/Madrid':'EUR','Europe/Rome':'EUR','Europe/Amsterdam':'EUR','Europe/Brussels':'EUR',
  'Europe/Lisbon':'EUR','Europe/Vienna':'EUR'};

let _aoRates=null,_aoRatesTried=false;

async function aoLoadRates(){
  if(_aoRates||_aoRatesTried)return _aoRates;
  _aoRatesTried=true;
  try{
    const r=await fetch('https://open.er-api.com/v6/latest/USD');
    const d=await r.json();
    if(d&&d.rates)_aoRates=d.rates;
  }catch(e){/* offline or blocked — prices simply stay in USD */}
  return _aoRates;
}

function aoDetectCurrency(){
  const guess=AO_ZONE_CURRENCY[Intl.DateTimeFormat().resolvedOptions().timeZone];
  if(guess&&!aoState.currencyTouched)aoState.currency=guess;
}

async function aoInitPricing(){
  aoDetectCurrency();
  await aoLoadRates();
  if(document.getElementById('ao-price-card'))aoRender();
}

function aoSetCurrency(code){
  aoState.currency=code;
  aoState.currencyTouched=true;   // stop IP detection from overriding a choice
  // Switching currency can withdraw the account a guest already picked; drop
  // it rather than letting a hidden method stay selected.
  if(aoState.paymentMethod&&aoVisiblePaymentIds().indexOf(aoState.paymentMethod)===-1){
    aoState.paymentMethod=null;
  }
  aoRender();
}

/* Formats a USD amount in the guest's chosen currency. Falls back to USD if
   the rate table has not loaded, so a price is never blank or wrong. */
function aoMoney(usd){
  const cur=aoState.currency;
  if(cur==='USD'||!_aoRates||!_aoRates[cur]){
    return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(usd);
  }
  const amount=usd*_aoRates[cur];
  // narrowSymbol only for NGN — it renders the bare code otherwise. Leaving
  // the other currencies on the default keeps CA$ distinct from US $.
  const opts={style:'currency',currency:cur,maximumFractionDigits:cur==='NGN'?0:2};
  if(cur==='NGN')opts.currencyDisplay='narrowSymbol';
  try{
    return new Intl.NumberFormat('en-US',opts).format(amount);
  }catch(e){
    return `${cur} ${amount.toFixed(2)}`;
  }
}

function aoTotals(){
  const v=aoVariant();
  const accessory=v&&v.accessory?AO_ACCESSORY_PRICE_USD:0;
  const fabric=aoState.yards*AO_PRICE_PER_YARD_USD;
  return {fabric,accessory,total:fabric+accessory};
}

function aoAdjustYards(delta){
  const next=Math.min(AO_MAX_YARDS,Math.max(AO_MIN_YARDS,aoState.yards+delta));
  if(next===aoState.yards)return;
  aoState.yards=next;
  aoRender();
}

const AO_MAX_PROOF_BYTES=10*1024*1024;
const AO_PROOF_TYPES=['image/jpeg','image/png','image/webp','image/heic','application/pdf'];

const aoState={
  step:1,
  family:null,
  gender:null,
  guest:{},
  yards:AO_DEFAULT_YARDS,
  currency:'USD',
  currencyTouched:false,
  paymentMethod:null,
  proofFile:null,
  submitting:false,
  order:null
};

function aoFam(){return aoState.family?AO_CATALOG[aoState.family]:null}
function aoVariant(){
  const fam=aoFam();
  return fam&&aoState.gender?fam.variants[aoState.gender]:null;
}

/* The bride's side has no gender step, so the indicator is built from the
   chosen flow rather than a fixed list. */
function aoSteps(){
  const fam=aoFam();
  const withGender=!fam||fam.askGender;
  return withGender
    ? ['Family','Attire','Fabric','Details','Payment','Confirmation']
    : ['Family','Fabric','Details','Payment','Confirmation'];
}

function aoEsc(s){
  return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function aoRenderSteps(){
  const el=document.getElementById('ao-steps');
  if(!el)return;
  const steps=aoSteps();
  el.innerHTML=steps.map((label,i)=>{
    const n=i+1;
    const cls=n===aoState.step?'ao-step is-current':n<aoState.step?'ao-step is-done':'ao-step';
    return `<li class="${cls}"><span class="ao-step-n">${String(n).padStart(2,'0')}</span><span class="ao-step-l">${label}</span></li>`;
  }).join('');
  el.setAttribute('aria-label',`Step ${aoState.step} of ${steps.length}: ${steps[aoState.step-1]||''}`);
}

function aoGo(step){
  aoState.step=step;
  aoRender();
  const wrap=document.getElementById('attire-order');
  if(wrap&&step>1)wrap.scrollIntoView({behavior:'smooth',block:'start'});
}

function aoSelectFamily(id){
  if(aoState.family!==id){
    aoState.family=id;
    const fam=AO_CATALOG[id];
    // Bride's side is female-only, so the gender step is skipped entirely.
    aoState.gender=fam.askGender?null:fam.implicitGender;
  }
  aoGo(2);
}

function aoSelectGender(g){
  aoState.gender=g;
  aoGo(3);
}

function aoField(id,val){aoState.guest[id]=val}

function aoValidateDetails(){
  const err=document.getElementById('ao-err-details');
  for(const f of AO_FIELDS){
    if(f.required&&!(aoState.guest[f.id]||'').trim()){
      if(err){err.textContent=`${f.label} is required.`;err.hidden=false}
      const el=document.getElementById('aof-'+f.id);
      if(el){el.classList.add('is-bad');el.focus()}
      return;
    }
  }
  const email=(aoState.guest.email||'').trim();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)){
    if(err){err.textContent='Please enter a valid email address.';err.hidden=false}
    const el=document.getElementById('aof-email');
    if(el){el.classList.add('is-bad');el.focus()}
    return;
  }
  if(err)err.hidden=true;
  aoGo(aoFam().askGender?5:4);
}

function aoSetPayment(id){
  aoState.paymentMethod=id;
  document.querySelectorAll('.ao-pay-method').forEach(l=>{
    l.classList.toggle('is-selected',l.querySelector('input').value===id);
  });
}

function aoPickFile(input){
  const f=input.files&&input.files[0];
  const err=document.getElementById('ao-err-pay');
  if(!f)return;
  if(!AO_PROOF_TYPES.includes(f.type)){
    if(err){err.textContent='Please upload a PNG, JPG, WebP, HEIC or PDF.';err.hidden=false}
    input.value='';return;
  }
  if(f.size>AO_MAX_PROOF_BYTES){
    if(err){err.textContent='That file is over 10MB. Please upload a smaller one.';err.hidden=false}
    input.value='';return;
  }
  if(err)err.hidden=true;
  aoState.proofFile=f;
  aoRender();
}

function aoRemoveFile(){
  aoState.proofFile=null;
  aoRender();
}

async function aoSubmit(){
  const err=document.getElementById('ao-err-pay');
  const btn=document.getElementById('ao-submit');
  const show=m=>{if(err){err.textContent=m;err.hidden=false}};

  if(aoState.submitting)return;            // guards against a double tap
  if(!attireGuest){show('Please open this page from your private invitation link.');return}
  if(!aoState.paymentMethod){show('Please choose a payment method.');return}
  if(!aoState.proofFile){show('Please upload a screenshot or receipt of your payment.');return}

  aoState.submitting=true;
  if(err)err.hidden=true;
  if(btn){btn.disabled=true;btn.textContent='Placing your order…'}

  try{
    const f=aoState.proofFile;
    const ext=(f.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,5)||'jpg';
    const path=`proofs/${Date.now()}-${Math.random().toString(36).slice(2,10)}.${ext}`;

    const up=await uploadFile('payment-proofs',path,f);
    if(!up)throw new Error('We could not upload your screenshot. Please try again.');

    const {data}=await callFunction('attire-order',{
        token:guestToken,
        family:aoState.family,
        gender:aoState.gender,
        guest:aoState.guest,
        yards:aoState.yards,
        currency:aoState.currency,
        paymentMethod:aoState.paymentMethod,
        paymentProofPath:path
      });
    if(!data.ok)throw new Error(data.error||'We could not place your order. Please try again.');

    aoState.order=data;
    store.set('wdg_attire_order_done','1');
    aoGo(aoFam().askGender?6:5);
  }catch(e){
    show(e.message||'Something went wrong. Please try again.');
    if(btn){btn.disabled=false;btn.textContent='Place My Order'}
    aoState.submitting=false;
  }
}

function aoRender(){
  const panel=document.getElementById('ao-panel');
  if(!panel)return;
  const fam=aoFam();
  const gendered=!fam||fam.askGender;
  const s=aoState.step;
  let html;
  if(s===1)html=aoPanelFamily();
  else if(gendered&&s===2)html=aoPanelGender();
  else if(s===(gendered?3:2))html=aoPanelFabric();
  else if(s===(gendered?4:3))html=aoPanelDetails();
  else if(s===(gendered?5:4))html=aoPanelPayment();
  else html=aoPanelDone();
  panel.innerHTML=html;
  aoRenderSteps();
  if(aoState.paymentMethod)aoSetPayment(aoState.paymentMethod);
}

/* ── Opening the portal for a confirmed guest ─────────────────────────── */

/** The deadline is only stated while it is still ahead. */
function aoDeadlineBanner(){
  const iso=SITE.attire.orderDeadline;
  if(!iso||Date.now()>new Date(`${iso}T23:59:59`).getTime())return '';
  const day=new Intl.DateTimeFormat('en-GB',{dateStyle:'long',timeZone:'UTC'}).format(new Date(iso));
  return `<div class="ao-deadline">Orders close&nbsp;<strong>${day}</strong>. The cloth has to be cut, shipped and sewn in time for the day.</div>`;
}

/** Colour names come from the catalogue, so this can never disagree with the order form. */
function aoAnnouncement(){
  const sides=Object.values(AO_CATALOG).map(f=>
    `<li><span class="ao-card-swatch" style="background:linear-gradient(135deg,${f.swatch[0]},${f.swatch[1]})"></span>
      <strong>${Object.values(f.variants).map(v=>aoEsc(v.fabric.name)).join(' and ')}</strong><span>${aoEsc(f.label)}</span></li>`).join('');
  return `<ul class="ao-sides">${sides}</ul>`;
}

function openAttire({guest,unlocked}){
  if(!unlocked.includes('attire')||!SITE.attire)return;
  document.getElementById('attire-content').innerHTML=aoAnnouncement();
  if(guest.attending!=='yes')return;
  const portal=document.getElementById('attire-order');
  portal.hidden=false;
  if(!SITE.attire.ordersOpen){
    document.getElementById('ao-portal-body').innerHTML='<h2 class="ao-heading">Aso-ebi orders are now closed</h2><p class="ao-sub">Please wear anything in our colours. If you have a question, reply to any email from us.</p>';
    return;
  }
  attireGuest=guest;
  // Seeded from the RSVP so the guest retypes as little as possible.
  Object.assign(aoState.guest,{firstName:guest.first_name||'',lastName:guest.last_name||'',email:guest.email||''});
  aoRender();
  aoInitPricing();
  if(store.get('wdg_attire_order_done')==='1')aoShowPriorNote();
}

/* Someone who has ordered may order again: for a partner, or for more yards. */
function aoShowPriorNote(){
  const note=document.createElement('p');
  note.className='ao-prior-note';
  note.innerHTML='<strong>You have already placed an order.</strong> You are welcome to place another, for a partner or for extra yards.';
  document.getElementById('ao-portal-body').prepend(note);
}
