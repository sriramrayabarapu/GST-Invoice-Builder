// JavaScript Logic for GST Invoice Calculator

let gstMode = 'intra';
let items = [];
let itemCounter = 0;

// Onload Initialization
window.onload = () => {
  // Load Theme
  const savedTheme = localStorage.getItem('gst_invoice_theme') || 'default';
  setTheme(savedTheme);

  // Set default invoice dates
  const today = new Date();
  const fmt = d => d.toISOString().split('T')[0];
  document.getElementById('invDate').value = fmt(today);
  
  const due = new Date(today);
  due.setDate(due.getDate() + 30);
  document.getElementById('dueDate').value = fmt(due);
  document.getElementById('invNumber').value = 'INV-001';

  // Load Saved Seller Profile & Bank details
  loadProfile();

  // Add initial item
  addItem();
  update();

  // Initialize Splash Screen Animations
  initSplashScreen();
};

// Theme Toggle
function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('gst_invoice_theme', theme);
  
  // Highlight active theme dot
  document.querySelectorAll('.theme-dot').forEach(dot => {
    dot.classList.toggle('active', dot.classList.contains(theme));
  });
}

// GST Mode toggle and State sync
function setGSTMode(mode) {
  gstMode = mode;
  document.getElementById('intraBtn').classList.toggle('active', mode === 'intra');
  document.getElementById('interBtn').classList.toggle('active', mode === 'inter');
  
  // Sync state selector dropdown
  const buyerState = document.getElementById('buyerState');
  if (buyerState) {
    buyerState.value = (mode === 'intra') ? 'same' : 'diff';
  }
  update();
}

function handleBuyerStateChange() {
  const val = document.getElementById('buyerState').value;
  setGSTMode(val === 'same' ? 'intra' : 'inter');
}

// LocalStorage Profile management
function saveProfile() {
  const profile = {
    sellerName: v('sellerName'),
    sellerAddress: v('sellerAddress'),
    sellerGSTIN: v('sellerGSTIN'),
    sellerPhone: v('sellerPhone'),
    bankDetails: v('bankDetails'),
    notes: v('notes')
  };
  localStorage.setItem('gst_invoice_profile', JSON.stringify(profile));
}

function loadProfile() {
  try {
    const raw = localStorage.getItem('gst_invoice_profile');
    if (!raw) return;
    const profile = JSON.parse(raw);
    ['sellerName', 'sellerAddress', 'sellerGSTIN', 'sellerPhone', 'bankDetails', 'notes'].forEach(id => {
      const el = document.getElementById(id);
      if (el && profile[id]) el.value = profile[id];
    });
  } catch (e) {
    console.error("Failed to load seller profile", e);
  }
}

// Clear profile cache
function clearSavedProfile() {
  if (confirm('Clear saved business profile and banking details from browser memory?')) {
    localStorage.removeItem('gst_invoice_profile');
    ['sellerName','sellerAddress','sellerGSTIN','sellerPhone','bankDetails','notes'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });
    update();
  }
}

// Dynamic Row addition & removal
function addItem() {
  itemCounter++;
  const id = itemCounter;
  items.push(id);

  const row = document.createElement('div');
  row.className = 'item-row';
  row.id = `item-${id}`;
  row.innerHTML = `
    <input type="text" placeholder="Item/Service Description" oninput="update()" id="desc-${id}">
    <input type="text" placeholder="HSN/SAC" oninput="update()" id="hsn-${id}" style="font-family:var(--font-title)">
    <input type="number" placeholder="1" min="0" value="1" oninput="update()" id="qty-${id}">
    <input type="number" placeholder="0.00" min="0" step="0.01" oninput="update()" id="rate-${id}">
    <select oninput="update()" id="gst-${id}">
      <option value="0">0%</option>
      <option value="5">5%</option>
      <option value="12">12%</option>
      <option value="18" selected>18%</option>
      <option value="28">28%</option>
    </select>
    <div class="item-amount" id="amt-${id}">₹0.00</div>
    <button class="btn-remove" onclick="removeItem(${id})" title="Remove">✕</button>
  `;
  document.getElementById('itemsContainer').appendChild(row);
  update();
}

function removeItem(id) {
  items = items.filter(i => i !== id);
  document.getElementById(`item-${id}`)?.remove();
  update();
}

// Read inputs and calculate totals
function getItemData(discountPct) {
  return items.map(id => {
    const desc = document.getElementById(`desc-${id}`)?.value || '';
    const hsn = document.getElementById(`hsn-${id}`)?.value || '';
    const qty = parseFloat(document.getElementById(`qty-${id}`)?.value) || 0;
    const rate = parseFloat(document.getElementById(`rate-${id}`)?.value) || 0;
    const gstPct = parseFloat(document.getElementById(`gst-${id}`)?.value) || 0;

    // Apply trade discount before calculating GST
    const rawTaxable = qty * rate;
    const itemDiscount = rawTaxable * (discountPct / 100);
    const taxable = rawTaxable - itemDiscount;

    const gstAmt = taxable * gstPct / 100;
    const total = taxable + gstAmt;

    const amtEl = document.getElementById(`amt-${id}`);
    if (amtEl) amtEl.textContent = `₹${fmtNum(total)}`;

    return { desc, hsn, qty, rate, gstPct, taxable, gstAmt, total };
  });
}

function fmtNum(n) {
  return n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// Convert Number to Words (Indian Numbering system: Rupees and Paise)
function numToWords(num) {
  if (num <= 0) return 'Zero Rupees Only';
  const ones = ['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'];
  const tens = ['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];

  function helper(n) {
    if (n < 20) return ones[n];
    if (n < 100) return tens[Math.floor(n/10)] + (n%10 ? ' ' + ones[n%10] : '');
    if (n < 1000) return ones[Math.floor(n/100)] + ' Hundred' + (n%100 ? ' ' + helper(n%100) : '');
    if (n < 100000) return helper(Math.floor(n/1000)) + ' Thousand' + (n%1000 ? ' ' + helper(n%1000) : '');
    if (n < 10000000) return helper(Math.floor(n/100000)) + ' Lakh' + (n%100000 ? ' ' + helper(n%100000) : '');
    return helper(Math.floor(n/10000000)) + ' Crore' + (n%10000000 ? ' ' + helper(n%10000000) : '');
  }

  const intPart = Math.floor(num);
  const decPart = Math.round((num - intPart) * 100);
  let words = '';

  if (intPart > 0) {
    words += helper(intPart) + ' Rupees';
  }
  if (decPart > 0) {
    if (words !== '') words += ' and ';
    words += helper(decPart) + ' Paise';
  }
  return words ? words + ' Only' : 'Zero Rupees Only';
}

function v(id) {
  return (document.getElementById(id)?.value || '').trim();
}

// GSTIN Regex Verification
function validateGSTIN(id) {
  const el = document.getElementById(id);
  if (!el) return '';
  const val = el.value.trim().toUpperCase();
  if (val === '') {
    el.classList.remove('validation-success', 'validation-error');
    return '';
  }
  const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
  if (gstRegex.test(val)) {
    el.classList.add('validation-success');
    el.classList.remove('validation-error');
    return val;
  } else {
    el.classList.add('validation-error');
    el.classList.remove('validation-success');
    return val; // still return it but flag is invalid
  }
}

// Main Render Loop
function update() {
  // Validate GSTINs
  const sellerGSTIN = validateGSTIN('sellerGSTIN');
  const buyerGSTIN = validateGSTIN('buyerGSTIN');

  // Auto-Save profile details to LocalStorage
  saveProfile();

  // Read discount and shipping surcharges
  const discountPct = parseFloat(document.getElementById('discountPct').value) || 0;
  const shippingAmt = parseFloat(document.getElementById('shippingAmt').value) || 0;

  // Process items
  const itemData = getItemData(discountPct);

  // Totals calculations
  const subtotal = itemData.reduce((s, i) => s + i.taxable, 0);
  const totalGST = itemData.reduce((s, i) => s + i.gstAmt, 0);
  const grandTotal = subtotal + totalGST + shippingAmt;

  // Group GST by rate for splits summary
  const gstBreakdown = {};
  itemData.forEach(i => {
    if (!gstBreakdown[i.gstPct]) gstBreakdown[i.gstPct] = { taxable: 0, gst: 0 };
    gstBreakdown[i.gstPct].taxable += i.taxable;
    gstBreakdown[i.gstPct].gst += i.gstAmt;
  });

  // Pull field values
  const sellerName = v('sellerName') || 'Your Business Name';
  const sellerAddr = v('sellerAddress') || '';
  const sellerPhone = v('sellerPhone') || '';
  const buyerName = v('buyerName') || 'Customer Name';
  const buyerAddr = v('buyerAddress') || '';
  const invNum = v('invNumber') || 'INV-001';
  const invDate = v('invDate') ? new Date(v('invDate')).toLocaleDateString('en-IN', {day:'2-digit',month:'short',year:'numeric'}) : '—';
  const dueDate = v('dueDate') ? new Date(v('dueDate')).toLocaleDateString('en-IN', {day:'2-digit',month:'short',year:'numeric'}) : '—';
  const pos = v('placeOfSupply') || '—';
  const bankDetails = v('bankDetails').replace(/\n/g, '<br>') || '—';
  const notes = v('notes').replace(/\n/g, '<br>') || '';

  // Calculate standard item level details
  let itemRows = '';
  if (itemData.length === 0) {
    itemRows = `<tr class="empty-row"><td colspan="7">No items added yet</td></tr>`;
  } else {
    itemData.forEach((item, i) => {
      itemRows += `
        <tr>
          <td class="sno">${i+1}</td>
          <td>
            <div>${item.desc || '<span style="color:#ccc">—</span>'}</div>
            ${item.hsn ? `<div class="inv-desc-small">HSN/SAC: <span class="hsn">${item.hsn}</span></div>` : ''}
          </td>
          <td class="num">${fmtNum(item.qty)}</td>
          <td class="num">₹${fmtNum(item.rate)}</td>
          <td class="num">₹${fmtNum(item.taxable)}</td>
          <td class="num">${item.gstPct}%</td>
          <td class="num">₹${fmtNum(item.total)}</td>
        </tr>`;
    });
  }

  // GST breakdown calculations (CGST/SGST vs IGST)
  let gstRows = '';
  Object.entries(gstBreakdown).forEach(([rate, val]) => {
    if (parseFloat(rate) === 0) return;
    if (gstMode === 'intra') {
      gstRows += `
        <div class="totals-row"><span class="label">CGST @ ${parseFloat(rate)/2}%</span><span class="value">₹${fmtNum(val.gst/2)}</span></div>
        <div class="totals-row"><span class="label">SGST @ ${parseFloat(rate)/2}%</span><span class="value">₹${fmtNum(val.gst/2)}</span></div>
      `;
    } else {
      gstRows += `<div class="totals-row"><span class="label">IGST @ ${rate}%</span><span class="value">₹${fmtNum(val.gst)}</span></div>`;
    }
  });

  // Render bottom GST summary panel
  let gstSplitHTML = '';
  if (gstMode === 'intra' && totalGST > 0) {
    gstSplitHTML = `
      <div class="gst-split">
        <div class="gst-split-box"><div class="gst-split-label">CGST (Central)</div><div class="gst-split-val">₹${fmtNum(totalGST/2)}</div></div>
        <div class="gst-split-box"><div class="gst-split-label">SGST (State)</div><div class="gst-split-val">₹${fmtNum(totalGST/2)}</div></div>
        <div class="gst-split-box"><div class="gst-split-label">Total GST</div><div class="gst-split-val">₹${fmtNum(totalGST)}</div></div>
      </div>`;
  } else if (gstMode === 'inter' && totalGST > 0) {
    gstSplitHTML = `
      <div class="gst-split">
        <div class="gst-split-box"><div class="gst-split-label">IGST (Integrated)</div><div class="gst-split-val">₹${fmtNum(totalGST)}</div></div>
        <div class="gst-split-box"><div class="gst-split-label">Taxable Subtotal</div><div class="gst-split-val">₹${fmtNum(subtotal)}</div></div>
        <div class="gst-split-box"><div class="gst-split-label">Grand Total</div><div class="gst-split-val">₹${fmtNum(grandTotal)}</div></div>
      </div>`;
  }

  // Update Live Preview panel markup
  document.getElementById('invoiceDoc').innerHTML = `
    <div class="inv-header">
      <div>
        <div class="inv-company-name">${sellerName}</div>
        <div class="inv-company-details">
          ${sellerAddr.replace(/\n/g,'<br>') || ''}
          ${sellerGSTIN ? `<br>GSTIN: <strong style="color:rgba(255,255,255,0.85)">${sellerGSTIN.toUpperCase()}</strong>` : ''}
          ${sellerPhone ? `<br>Ph: ${sellerPhone}` : ''}
        </div>
      </div>
      <div class="inv-title-block">
        <div class="inv-title">TAX INVOICE</div>
        <div class="inv-meta">
          Invoice No: <strong>${invNum}</strong><br>
          Date: <strong>${invDate}</strong><br>
          Due: <strong>${dueDate}</strong>
        </div>
      </div>
    </div>

    <div class="inv-body">
      <div class="inv-parties">
        <div>
          <div class="inv-party-label">Bill From</div>
          <div class="inv-party-name">${sellerName}</div>
          <div class="inv-party-details">${sellerAddr.replace(/\n/g,'<br>') || '—'}</div>
          ${sellerGSTIN ? `<div class="gstin-badge">GSTIN: ${sellerGSTIN.toUpperCase()}</div>` : ''}
        </div>
        <div>
          <div class="inv-party-label">Bill To</div>
          <div class="inv-party-name">${buyerName}</div>
          <div class="inv-party-details">${buyerAddr.replace(/\n/g,'<br>') || '—'}</div>
          ${buyerGSTIN ? `<div class="gstin-badge">GSTIN: ${buyerGSTIN.toUpperCase()}</div>` : ''}
        </div>
      </div>

      <div style="margin-bottom:12px;font-size:0.75rem;color:#4A5568">
        Place of Supply: <strong>${pos}</strong> &nbsp;|&nbsp; GST Mode: <strong>${gstMode === 'intra' ? 'Intra-State (CGST + SGST)' : 'Inter-State (IGST)'}</strong>
      </div>

      <table class="inv-table">
        <thead>
          <tr>
            <th style="width:36px">#</th>
            <th>Item & HSN</th>
            <th style="text-align:right">Qty</th>
            <th style="text-align:right">Rate</th>
            <th style="text-align:right">Taxable</th>
            <th style="text-align:right">GST %</th>
            <th style="text-align:right">Total Amount</th>
          </tr>
        </thead>
        <tbody>${itemRows}</tbody>
      </table>

      ${grandTotal > 0 ? `<div class="inv-words"><span>Amount in Words:</span> ${numToWords(grandTotal)}</div>` : ''}

      ${gstSplitHTML}

      <div class="inv-totals-section">
        <div></div>
        <div class="inv-totals-box">
          <div class="totals-row"><span class="label">Taxable Subtotal</span><span class="value">₹${fmtNum(subtotal)}</span></div>
          ${gstRows}
          ${shippingAmt > 0 ? `<div class="totals-row"><span class="label">Shipping / Packaging</span><span class="value">₹${fmtNum(shippingAmt)}</span></div>` : ''}
          <div class="totals-row total-final"><span class="label">Grand Total</span><span class="value">₹${fmtNum(grandTotal)}</span></div>
        </div>
      </div>

      <div class="inv-footer">
        ${bankDetails !== '—' && bankDetails !== '' ? `
        <div>
          <div class="inv-footer-label">Bank Payment Details</div>
          <div class="inv-footer-text">${bankDetails}</div>
        </div>` : '<div></div>'}
        
        ${notes ? `
        <div>
          <div class="inv-footer-label">Notes & Terms</div>
          <div class="inv-footer-text">${notes}</div>
        </div>` : '<div></div>'}

        <div class="inv-signature-block">
          <div class="signature-line">Authorized Signatory</div>
        </div>
      </div>

    </div>
  `;
}

// Print command
function printInvoice() {
  window.print();
}

// Reset Form Data completely
function resetAll() {
  if (!confirm('Start a new invoice? Current data will be cleared.')) return;
  ['sellerName','sellerAddress','sellerGSTIN','sellerPhone',
   'buyerName','buyerAddress','buyerGSTIN','placeOfSupply',
   'bankDetails','notes','discountPct','shippingAmt'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  
  document.getElementById('invNumber').value = 'INV-001';
  const today = new Date();
  const fmt = d => d.toISOString().split('T')[0];
  document.getElementById('invDate').value = fmt(today);
  const due = new Date(today); due.setDate(due.getDate() + 30);
  document.getElementById('dueDate').value = fmt(due);
  document.getElementById('buyerState').value = 'same';
  
  items = [];
  itemCounter = 0;
  document.getElementById('itemsContainer').innerHTML = '';
  
  // Reset theme and layout
  setGSTMode('intra');
  addItem();
  update();
}

// Splash Screen particle generator & transition controls
function initSplashScreen() {
  const container = document.getElementById('particles-container');
  const splash = document.getElementById('splash-screen');
  if (!container || !splash) return;

  // Generate background drifting particles
  const numParticles = 22;
  for (let i = 0; i < numParticles; i++) {
    const p = document.createElement('div');
    p.className = 'splash-particle';
    
    // Random sizes, positions, and durations
    const size = Math.random() * 24 + 6; // 6px to 30px
    p.style.width = `${size}px`;
    p.style.height = `${size}px`;
    p.style.left = `${Math.random() * 100}%`;
    p.style.animationDuration = `${Math.random() * 4 + 4}s`; // 4 to 8 seconds
    p.style.animationDelay = `${Math.random() * 2.5}s`;
    
    container.appendChild(p);
  }

  // Trigger page transition fade-out after 2 seconds
  setTimeout(() => {
    splash.classList.add('fade-out');
    // Remove completely from DOM after opacity transition completes
    setTimeout(() => {
      splash.remove();
    }, 800); // matches CSS fade-out transition duration (0.8s)
  }, 2000); // plays animations for 2 seconds
}
