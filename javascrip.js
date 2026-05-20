let cart = JSON.parse(localStorage.getItem('cc-cart') || '[]');

// ─── Save & Badge ─────────────────────────────────────────
function saveCart() {
  localStorage.setItem('cc-cart', JSON.stringify(cart));
}

function updateBadge() {
  const total = cart.reduce((sum, i) => sum + i.qty, 0);
  const badge = document.getElementById('cart-badge');
  if (!badge) return;
  badge.textContent = total;
  badge.style.display = total > 0 ? 'inline-flex' : 'none';
}

// ─── Cart Actions ─────────────────────────────────────────
function changeQty(key, d) {
  const item = cart.find(i => i.key === key);
  if (!item) return;
  item.qty += d;
  if (item.qty < 1) { removeFromCart(key); return; }
  saveCart(); updateBadge(); renderCartDrawer();
}

function removeFromCart(key) {
  cart = cart.filter(i => i.key !== key);
  saveCart(); updateBadge(); renderCartDrawer();
}

// ─── Cart Drawer ──────────────────────────────────────────
function toggleCart() {
  const overlay = document.getElementById('cart-overlay');
  if (!overlay) return;
  const isOpen = overlay.style.display === 'flex';
  overlay.style.display = isOpen ? 'none' : 'flex';
  if (!isOpen) renderCartDrawer();
}

function openCart() {
  const overlay = document.getElementById('cart-overlay');
  if (overlay) { overlay.style.display = 'flex'; renderCartDrawer(); }
}

function renderCartDrawer() {
  const el = document.getElementById('cart-items');
  const tv = document.getElementById('cart-total');
  const countEl = document.getElementById('cart-count');
  if (!el) return;

  const totalItems = cart.reduce((sum, i) => sum + i.qty, 0);
  if (countEl) countEl.textContent = totalItems > 0
    ? '(' + totalItems + ' item' + (totalItems > 1 ? 's' : '') + ')' : '';

  if (cart.length === 0) {
    el.innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;
                  justify-content:center;height:200px;gap:10px;">
        <svg width="38" height="38" viewBox="0 0 24 24" fill="none"
             stroke="#ddd" stroke-width="1.5">
          <circle cx="9" cy="21" r="1"/>
          <circle cx="20" cy="21" r="1"/>
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72
                   a2 2 0 0 0 2-1.61L23 6H6"/>
        </svg>
        <p style="font-size:13px;color:#bbb;margin:0;">Your cart is empty</p>
      </div>`;
    if (tv) tv.textContent = 'P0';
    return;
  }

  el.innerHTML = cart.map(item => `
    <div style="display:flex;gap:12px;padding:14px 0;
                border-bottom:1px solid #f5f5f5;align-items:flex-start;">

      <img src="${item.img}" alt="${item.name}"
           onerror="this.style.display='none'"
           style="width:56px;height:56px;object-fit:cover;
                  border-radius:8px;flex-shrink:0;background:#f5f5f5;">

      <div style="flex:1;min-width:0;">
        <div style="font-size:13px;font-weight:500;color:#111;
                    white-space:nowrap;overflow:hidden;
                    text-overflow:ellipsis;">${item.name}</div>
        <div style="font-size:11px;color:#aaa;margin-top:2px;">
          ${item.size}&nbsp;·&nbsp;${item.color}
        </div>
        <div style="display:flex;align-items:center;gap:7px;margin-top:8px;">
          <button onclick="changeQty('${item.key}',-1)"
            style="width:24px;height:24px;border:1px solid #e8e8e8;
                   border-radius:5px;background:#fff;cursor:pointer;
                   font-size:15px;color:#444;line-height:1;">−</button>
          <span style="font-size:13px;color:#111;min-width:16px;
                       text-align:center;">${item.qty}</span>
          <button onclick="changeQty('${item.key}',1)"
            style="width:24px;height:24px;border:1px solid #e8e8e8;
                   border-radius:5px;background:#fff;cursor:pointer;
                   font-size:15px;color:#444;line-height:1;">+</button>
          <button onclick="removeFromCart('${item.key}')"
            style="margin-left:auto;font-size:11px;color:#ccc;
                   background:none;border:none;cursor:pointer;">Remove</button>
        </div>
      </div>

      <div style="font-size:13px;font-weight:500;color:#111;
                  white-space:nowrap;flex-shrink:0;padding-top:2px;">
        P${item.price * item.qty}
      </div>
    </div>`).join('');

  const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  if (tv) tv.textContent = 'P' + total;
}

//-------------- Slideshow ────────────────────────────────────────────
let currentSlide = 0;
let autoTimer;

document.addEventListener('DOMContentLoaded', function () {

  const slides = document.querySelectorAll('.slide');
  const dots   = document.querySelectorAll('.dot');

  if (!slides.length) return;

  function showSlide(index) {
    if (index >= slides.length) index = 0;
    if (index < 0) index = slides.length - 1;

    slides.forEach(s => s.classList.remove('active'));
    // FIX 3: Only touch dots if they exist, avoiding classList errors
    if (dots.length) dots.forEach(d => d.classList.remove('active'));

    slides[index].classList.add('active');
    if (dots.length) dots[index].classList.add('active');
    currentSlide = index;
  }

  function changeSlide(direction) {
    showSlide(currentSlide + direction);
    resetTimer();
  }

  function goToSlide(index) {
    showSlide(index);
    resetTimer();
  }

  function startTimer() {
    autoTimer = setInterval(() => showSlide(currentSlide + 1), 5000);
  }

  function resetTimer() {
    clearInterval(autoTimer);
    startTimer();
  }

  // FIX 4: Expose to global scope so onclick="changeSlide()" in HTML still works
  window.changeSlide = changeSlide;
  window.goToSlide   = goToSlide;

  showSlide(0);
  startTimer();
});

// ─── Quick View ───────────────────────────────────────────
let qvItem = { name: '', price: 0, img: '' };
let qvQtyVal = 1;
let qvSelectedSize = null;
let qvSelectedColor = 'Black';

function openQuickView(name, price, img) {
  qvItem = { name, price, img };
  qvQtyVal = 1;
  qvSelectedSize = null;
  qvSelectedColor = 'Black';

  document.getElementById('qv-name').textContent = name;
  document.getElementById('qv-price').textContent = 'P' + price;
  document.getElementById('qv-img').src = img;
  document.getElementById('qv-qty').textContent = 1;
  document.getElementById('qv-error').textContent = '';
  document.getElementById('qv-success').textContent = '';

  document.querySelectorAll('.sz-btn')
    .forEach(b => b.classList.remove('selected'));
  document.querySelectorAll('.cl-btn')
    .forEach(b => b.classList.toggle('selected', b.dataset.color === 'Black'));

  document.getElementById('qv-overlay').style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function closeQuickView() {
  document.getElementById('qv-overlay').style.display = 'none';
  document.body.style.overflow = '';
}

function selectSize(btn) {
  document.querySelectorAll('.sz-btn').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  qvSelectedSize = btn.textContent;
  document.getElementById('qv-error').textContent = '';
}

function selectColor(el) {
  document.querySelectorAll('.cl-btn').forEach(b => b.classList.remove('selected'));
  el.classList.add('selected');
  qvSelectedColor = el.dataset.color;
}

function qvQty(d) {
  qvQtyVal = Math.max(1, qvQtyVal + d);
  document.getElementById('qv-qty').textContent = qvQtyVal;
}

function addFromQuickView() {
  if (!qvSelectedSize) {
    document.getElementById('qv-error').textContent = 'Please select a size.';
    return;
  }

  const key = qvItem.name + '|' + qvSelectedSize + '|' + qvSelectedColor;
  const existing = cart.find(i => i.key === key);

  if (existing) {
    existing.qty += qvQtyVal;
  } else {
    cart.push({
      key,
      name:  qvItem.name,
      price: qvItem.price,
      img:   qvItem.img,
      size:  qvSelectedSize,
      color: qvSelectedColor,
      qty:   qvQtyVal
    });
  }

  saveCart();
  updateBadge();
  renderCartDrawer();

  document.getElementById('qv-success').textContent = '✓ Added to cart!';
  setTimeout(() => { closeQuickView(); openCart(); }, 700);
}
//------------ Close Quick View on Escape-------------------------------
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeQuickView();
});

// -------------------Init -----------------------------------
updateBadge();
renderCartDrawer();

function toggleMenu() {
    const nav = document.getElementById('nav-links');
    const btn = document.getElementById('hamburger');
    nav.classList.toggle('open');
    btn.classList.toggle('open');
}