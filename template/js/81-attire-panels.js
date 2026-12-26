/* ═══ ASO-EBI ORDERS: the screens ═══ */

function aoYardsPicker(){
  const y=aoState.yards;
  return `<div class="ao-yards">
      <div class="ao-yards-head">
        <span class="ao-sum-title">How Many Yards?</span>
        <span class="ao-yards-rate">${aoMoney(AO_PRICE_PER_YARD_USD)} per yard</span>
      </div>
      <div class="ao-stepper">
        <button type="button" class="ao-step-btn" onclick="aoAdjustYards(-1)"
                ${y<=AO_MIN_YARDS?'disabled':''} aria-label="Fewer yards">&minus;</button>
        <span class="ao-stepper-val"><span class="ao-stepper-n">${y}</span><span class="ao-stepper-u">yards</span></span>
        <button type="button" class="ao-step-btn" onclick="aoAdjustYards(1)"
                ${y>=AO_MAX_YARDS?'disabled':''} aria-label="More yards">+</button>
      </div>
      <p class="ao-yards-hint">Most guests order ${AO_DEFAULT_YARDS} yards — enough for iro and buba, a gown, or a kaftan. Ask your tailor if you are unsure.</p>
    </div>`;
}

function aoPriceCard(){
  const v=aoVariant();
  if(!v)return '';
  const t=aoTotals();
  const chips=AO_CURRENCIES.map(c=>{
    const on=aoState.currency===c.code;
    return `<button type="button" class="ao-cur-chip${on?' is-selected':''}" title="${aoEsc(c.label)}"
              onclick="aoSetCurrency('${c.code}')" aria-pressed="${on}">
        <span class="ao-cur-flag" aria-hidden="true">${c.flag}</span>
        <span class="ao-cur-code">${c.code}</span>
      </button>`;
  }).join('');
  const usdNote=aoState.currency!=='USD'
    ? `<p class="ao-price-note">Charged in US dollars (${new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(t.total)}). Converted amounts are indicative and move with the exchange rate.</p>`
    : '';
  return `<div class="ao-price-card" id="ao-price-card">
      <span class="ao-sum-title">Your Order</span>
      <div class="ao-cur">
        <span class="ao-cur-lbl">Show prices in</span>
        <div class="ao-cur-chips" role="group" aria-label="Display currency">${chips}</div>
      </div>
      <div class="ao-sum-row"><span>${aoEsc(v.fabric.name)} · ${aoState.yards} ${aoState.yards===1?'yard':'yards'}</span><span>${aoMoney(t.fabric)}</span></div>
      ${v.accessory?`<div class="ao-sum-row"><span>${aoEsc(v.accessory.name)}</span><span>${aoMoney(t.accessory)}</span></div>`:''}
      <div class="ao-sum-row ao-sum-row--total"><span>Total</span><span>${aoMoney(t.total)}</span></div>
      ${usdNote}
    </div>`;
}

function aoPanelFamily(){
  const cards=Object.values(AO_CATALOG).map(f=>`
    <button type="button" class="ao-card ao-card--family${aoState.family===f.id?' is-selected':''}"
            onclick="aoSelectFamily('${f.id}')" aria-pressed="${aoState.family===f.id}">
      <span class="ao-card-body">
        <span class="ao-card-swatch" style="background:linear-gradient(135deg,${f.swatch[0]},${f.swatch[1]})"></span>
        <span class="ao-card-title">${aoEsc(f.label)}</span>
        <span class="ao-card-blurb">${aoEsc(f.blurb)}</span>
      </span>
      <span class="ao-tick" aria-hidden="true">✓</span>
    </button>`).join('');
  return `<div class="ao-panel-head"><h4 class="ao-q">Who are you representing?</h4>
    <p class="ao-sub">Choose the side you are standing with — it sets your colours for the day.</p></div>
    <div class="ao-cards ao-cards--2">${cards}</div>`;
}

function aoPanelGender(){
  const fam=aoFam();
  const opt=(g,label,blurb)=>`
    <button type="button" class="ao-card ao-card--gender${aoState.gender===g?' is-selected':''}"
            onclick="aoSelectGender('${g}')" aria-pressed="${aoState.gender===g}">
      <span class="ao-card-media"><img src="${fam.variants[g].fabric.image}" alt="${aoEsc(label)} aso-ebi" decoding="async"/></span>
      <span class="ao-card-body">
        <span class="ao-card-title">${label}</span>
        <span class="ao-card-blurb">${blurb}</span>
      </span>
      <span class="ao-tick" aria-hidden="true">✓</span>
    </button>`;
  return `<div class="ao-panel-head"><h4 class="ao-q">Select Your Attire</h4>
    <p class="ao-sub">${aoEsc(fam.label)}</p></div>
    <div class="ao-cards ao-cards--2">
      ${opt('male','Male','Fabric with a matching cap.')}
      ${opt('female','Female','Fabric with a matching gele.')}
    </div>
    <div class="ao-nav"><button type="button" class="ao-back" onclick="aoGo(1)">← Change family</button></div>`;
}

function aoPanelFabric(){
  const fam=aoFam(),v=aoVariant();
  if(!v)return aoPanelFamily();
  const acc=v.accessory;

  const accBlock=acc?`
    <div class="ao-item ao-item--acc">
      <div class="ao-item-media"><img src="${acc.image}" alt="${aoEsc(acc.name)}" decoding="async"/></div>
      <div class="ao-item-body">
        <span class="ao-item-tag">Included with your attire</span>
        <h5 class="ao-item-name">${aoEsc(acc.name)}</h5>
        <p class="ao-item-desc">${aoEsc(acc.blurb)}</p>
      </div>
    </div>`:'';

  return `<div class="ao-panel-head"><h4 class="ao-q">${aoEsc(fam.label)}</h4>
      <p class="ao-sub">${fam.askGender?(aoState.gender==='male'?'Male attire':'Female attire'):'Female attire'}</p></div>
    ${aoDeadlineBanner()}
    <div class="ao-item">
      <div class="ao-item-media"><img src="${v.fabric.image}" alt="${aoEsc(v.fabric.name)} fabric" decoding="async"/></div>
      <div class="ao-item-body">
        <span class="ao-item-tag">Your fabric</span>
        <h5 class="ao-item-name">${aoEsc(v.fabric.name)}</h5>
        <p class="ao-item-colour">${aoEsc(v.fabric.colour)}</p>
        <p class="ao-item-desc">${aoEsc(v.fabric.detail)}</p>
      </div>
    </div>
    ${accBlock}
    ${aoYardsPicker()}
    ${aoSummaryCard()}
    ${aoPriceCard()}
    <div class="ao-nav">
      <button type="button" class="ao-back" onclick="aoGo(${fam.askGender?2:1})">← Change selection</button>
      <button type="button" class="ao-next" onclick="aoGo(${fam.askGender?4:3})">Continue</button>
    </div>`;
}

function aoSummaryCard(){
  const fam=aoFam(),v=aoVariant();
  if(!fam||!v)return '';
  const row=(k,val)=>`<div class="ao-sum-row"><span>${k}</span><span>${aoEsc(val)}</span></div>`;
  return `<div class="ao-summary">
    <span class="ao-sum-title">Your Attire Selection</span>
    ${row('Family',fam.label)}
    ${fam.askGender?row('Attire',aoState.gender==='male'?'Male':'Female'):''}
    ${row('Fabric',`${v.fabric.name} · ${aoState.yards} ${aoState.yards===1?'yard':'yards'}`)}
    ${v.accessory?row(v.accessory.type==='cap'?'Matching Cap':'Matching Gele',v.accessory.name):''}
  </div>`;
}

function aoPanelDetails(){
  const fam=aoFam();
  const fields=AO_FIELDS.map(f=>{
    const val=aoState.guest[f.id]||'';
    return `<div class="ao-f${f.half?' ao-f--half':''}">
      <label class="ao-f-lbl" for="aof-${f.id}">${f.label}${f.required?'':' <span class="ao-opt">(optional)</span>'}</label>
      <input class="ao-f-in" id="aof-${f.id}" type="${f.type}" autocomplete="${f.auto}"
             value="${aoEsc(val)}" oninput="aoField('${f.id}',this.value)"/>
      ${f.hint?`<span class="ao-f-hint">${f.hint}</span>`:''}
    </div>`;
  }).join('');
  return `<div class="ao-panel-head"><h4 class="ao-q">Your Details</h4>
      <p class="ao-sub">Where your aso-ebi should be sent, and how we reach you.</p></div>
    ${aoSummaryCard()}
    <div class="ao-form">${fields}</div>
    <div class="ao-err" id="ao-err-details" hidden></div>
    <div class="ao-nav">
      <button type="button" class="ao-back" onclick="aoGo(${fam.askGender?3:2})">← Back</button>
      <button type="button" class="ao-next" onclick="aoValidateDetails()">Continue to Payment</button>
    </div>`;
}

function aoPanelPayment(){
  const fam=aoFam();
  const regions=aoPaymentRegions().map(r=>`
    <div class="ao-pay-region">
      <div class="ao-pay-region-h">${r.flag} ${r.region}</div>
      ${r.methods.map(m=>`
        <label class="ao-pay-method${aoState.paymentMethod===m.id?' is-selected':''}">
          <input type="radio" name="ao_pay" value="${m.id}" ${aoState.paymentMethod===m.id?'checked':''}
                 onchange="aoSetPayment('${m.id}')"/>
          <span class="ao-pay-dot" aria-hidden="true"></span>
          <span class="ao-pay-body">
            <span class="ao-pay-head">
              <span class="ao-pay-logo" style="background:${m.brand}" aria-hidden="true">${m.mark}</span>
              <span class="ao-pay-name">${m.name}</span>
            </span>
            ${m.fields.map(f=>`
              <span class="ao-pay-row">
                <span class="ao-pay-k">${f.label}</span>
                <span class="ao-pay-v">${aoEsc(f.value)}</span>
                ${f.copy===false?'':`<button type="button" class="ao-copy" data-copy="${aoEsc(f.value)}">Copy</button>`}
              </span>`).join('')}
          </span>
        </label>`).join('')}
    </div>`).join('');

  const file=aoState.proofFile;
  const fileBlock=file?`
    <div class="ao-file-picked">
      <span class="ao-file-name">${aoEsc(file.name)}</span>
      <span class="ao-file-size">${(file.size/1024).toFixed(0)} KB</span>
      <button type="button" class="ao-file-x" onclick="aoRemoveFile()">Remove File</button>
    </div>`:`
    <label class="ao-file">
      <input type="file" id="ao-proof" accept="image/jpeg,image/png,image/webp,image/heic,application/pdf"
             onchange="aoPickFile(this)"/>
      <span class="ao-file-cta">Upload Payment Screenshot</span>
      <span class="ao-file-hint">PNG · JPG · WebP · HEIC · PDF · Max 10MB</span>
    </label>`;

  return `<div class="ao-panel-head"><h4 class="ao-q">Payment</h4>
      <p class="ao-sub">Follow the steps below, then upload your receipt to place your order.</p></div>
    ${aoSummaryCard()}
    ${aoPriceCard()}

    <div class="ao-instructions">
      <span class="ao-sum-title">Payment Instructions</span>
      <ol>
        <li>Select the payment method you will use.</li>
        <li>Send the payment to the account shown.</li>
        <li>Save a screenshot or receipt of the completed payment.</li>
        <li>Upload that screenshot below.</li>
        <li>Place your order.</li>
        <li>We review your payment before your order is prepared for shipping.</li>
      </ol>
    </div>

    <span class="ao-sum-title ao-pay-title">Payment Information</span>
    <p class="ao-pay-scope">Showing the account for <strong>${aoState.currency}</strong>. Change the currency above to see other options.</p>
    <div class="ao-pay">${regions}</div>

    <div class="ao-proof">
      <span class="ao-sum-title">Proof of Payment</span>
      ${fileBlock}
    </div>

    <div class="ao-notice">
      <strong>Important:</strong> once you place your order you will receive a confirmation email
      saying it has been placed. Your payment must be verified before your order can be processed
      for shipping, so please include a screenshot or receipt as proof of payment.
    </div>

    ${aoDeadlineBanner()}
    <div class="ao-err" id="ao-err-pay" hidden></div>
    <div class="ao-nav">
      <button type="button" class="ao-back" onclick="aoGo(${fam.askGender?4:3})">← Back</button>
      <button type="button" class="ao-next ao-next--go" id="ao-submit" onclick="aoSubmit()">Place My Order</button>
    </div>`;
}

function aoPanelDone(){
  const o=aoState.order||{};
  const g=aoState.guest;
  const row=(k,v)=>v?`<div class="ao-sum-row"><span>${k}</span><span>${aoEsc(v)}</span></div>`:'';
  return `<div class="ao-done">
      <span class="ao-done-mark" aria-hidden="true">✓</span>
      <h4 class="ao-q">Order Received</h4>
      <p class="ao-sub">Thank you — your Aso-Ebi order has been submitted.</p>
      <span class="ao-order-no">${aoEsc(o.orderNumber||'')}</span>
    </div>
    <div class="ao-summary ao-summary--final">
      ${row('Guest',`${g.firstName||''} ${g.lastName||''}`.trim())}
      ${row('Email',g.email)}
      ${row('Family',o.familyLabel)}
      ${aoFam()&&aoFam().askGender?row('Attire',aoState.gender==='male'?'Male':'Female'):''}
      ${row('Fabric',o.fabricName)}
      ${o.accessoryName?row(o.accessoryType==='cap'?'Matching Cap':'Matching Gele',o.accessoryName):''}
      ${row('Payment Method',o.paymentLabel)}
      ${row('Amount',o.amountLabel)}
      ${row('Payment Proof','Submitted')}
      ${row('Order Status','Order Placed')}
    </div>
    <div class="ao-track">
      ${['Order Placed','Payment Verification','Payment Confirmed','Preparing Order','Shipped','Delivered']
        .map((s,i)=>`<span class="ao-track-step${i===0?' is-current':''}">${s}</span>`).join('')}
    </div>
    <p class="ao-done-note">${o.emailSent
      ? `A confirmation has been sent to <strong>${aoEsc(g.email||'')}</strong>.`
      : `Your order is saved. If the confirmation email does not arrive, reply to any of our emails and we will resend it.`}
      Your payment will be verified before your order is prepared for shipping.</p>`;
}

