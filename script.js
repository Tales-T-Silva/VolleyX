document.addEventListener('DOMContentLoaded', () => {
      const form = document.getElementById('contactForm');
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const nome = document.getElementById('nome').value;
        showMsg(`Obrigado, ${nome}! Mensagem enviada.`);
        form.reset();
      });
    });

  function showMsg(msg) 
  {
    const t = document.getElementById('successToast');
    t.textContent = msg;
    t.style.display = 'block';
    setTimeout(()=>{ t.style.opacity = '0'; setTimeout(()=> t.style.display='none',300); }, 2200);
  }


const STORAGE_KEY = 'volleyx_cart_v1';
let cart = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');

const q = sel => document.querySelector(sel);
const qa = sel => Array.from(document.querySelectorAll(sel));
const formatMoney = v => v.toFixed(2).replace('.', ',');

function saveCart() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  updateCartBadge();
}

function addToCart(name, price) {
  cart.push({ name, price });
  saveCart();
  showToast(`${name} adicionado ao carrinho`);
}

function removeFromCart(index) {
  cart.splice(index, 1);
  saveCart();
  renderCartModal();
  renderCartPage();
}

function getCartTotal() {
  return cart.reduce((s, item) => s + Number(item.price || 0), 0);
}

function updateCartBadge() {
  const badge = q('#cartCountBadge');
  if (badge) badge.textContent = cart.length;
}

function openCartModal() {
  renderCartModal();
  q('#cartModal').style.display = 'flex';
}

function closeCartModal() {
  q('#cartModal').style.display = 'none';
}

function openPaymentModal() {
  closeCartModal();
  renderCartModal(); 
  q('#paymentModal').style.display = 'flex';
}

function closePaymentModal() {
  q('#paymentModal').style.display = 'none';
}

function renderCartModal() {
  const list = q('#cartItems');
  const total = q('#cartTotal');
  if (!list || !total) return;
  list.innerHTML = '';
  if (cart.length === 0) {
    list.innerHTML = '<li style="padding:12px;color:var(--muted)">Seu carrinho está vazio.</li>';
  } else {
    cart.forEach((it, i) => {
      const li = document.createElement('li');
      li.innerHTML = `<span>${it.name} - R$ ${formatMoney(Number(it.price))}</span>
                      <button class="remove" onclick="removeFromCart(${i})" title="Remover"><i class="fa fa-trash"></i></button>`;
      list.appendChild(li);
    });
  }
  total.textContent = `Total: R$ ${formatMoney(getCartTotal())}`;
}

function renderCartPage() {
  const cartContainer = q('#cart');
  const cartTotalBox = q('#cart-total');
  if (!cartContainer) return;
  cartContainer.innerHTML = '';

  if (cart.length === 0) {
    cartContainer.innerHTML = '<p style="color:var(--muted);padding:16px">Seu carrinho está vazio.</p>';
  } else {
    cart.forEach((it, i) => {
      const div = document.createElement('div');
      div.className = 'cart-item';
      div.innerHTML = `<span>${it.name} - R$ ${formatMoney(Number(it.price))}</span>
                       <div>
                         <button onclick="removeFromCart(${i})" class="btn ghost">Remover</button>
                       </div>`;
      cartContainer.appendChild(div);
    });
  }
  if (cartTotalBox) cartTotalBox.textContent = `Total: R$ ${formatMoney(getCartTotal())}`;
}

function confirmPayment() {
  const method = document.querySelector('input[name="payMethod"]:checked')?.value || 'card';
  closePaymentModal();
  showToast('Processando pagamento...');
  setTimeout(() => {
    cart = [];
    saveCart();
    renderCartModal();
    renderCartPage();
    showToast('✅ Pagamento confirmado! Obrigado pela compra.');
  }, 1200);
}

const THEME_KEY = 'volleyx_theme';
const currentTheme = localStorage.getItem(THEME_KEY) || 'dark';
function applyTheme(t) {
  if (t === 'dark') document.documentElement.classList.remove('light-mode');
  else document.documentElement.classList.add('light-mode');
  localStorage.setItem(THEME_KEY, t);
  const btn = q('#themeToggle');
  if (btn) btn.textContent = t === 'dark' ? '🌙' : '☀️';
}
q('#themeToggle')?.addEventListener('click', () => {
  const t = localStorage.getItem(THEME_KEY) === 'light' ? 'dark' : 'light';
  applyTheme(t);
});

let toastTimer = null;
function showToast(msg, duration = 2300) {
  const t = q('#successToast');
  if (!t) return;
  t.textContent = msg;
  t.style.display = 'block';
  t.style.opacity = '1';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    t.style.opacity = '0';
    setTimeout(()=> t.style.display = 'none', 400);
  }, duration);
}

const PROMO_KEY = 'volleyx_promo_end';
function startPromoCountdown(hours=3) {
  let end = Number(localStorage.getItem(PROMO_KEY) || 0);
  if (!end || end < Date.now()) {
    end = Date.now() + hours * 3600 * 1000;
    localStorage.setItem(PROMO_KEY, String(end));
  }

  const timerEl = q('#timer');
  if (!timerEl) return;

  function update() {
    const diff = end - Date.now();
    if (diff <= 0) {
      timerEl.textContent = 'Encerrado';
      clearInterval(interval);
      localStorage.removeItem(PROMO_KEY);
      return;
    }
    const h = Math.floor(diff / (1000*60*60));
    const m = Math.floor((diff % (1000*60*60)) / (1000*60));
    const s = Math.floor((diff % (1000*60)) / 1000);
    timerEl.textContent = `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  }

  update();
  const interval = setInterval(update, 1000);
}

function init() {
  updateCartBadge();
  renderCartPage();
  renderCartModal();
  startPromoCountdown(3);
  applyTheme(currentTheme);

  document.querySelectorAll('.modal').forEach(mod => {
    mod.addEventListener('click', (e) => {
      if (e.target === mod) { mod.style.display = 'none'; }
    });
  });

  const searchBtn = q('#searchBtn');
  if (searchBtn) {
    searchBtn.addEventListener('click', () => {
      const term = q('#searchInput')?.value?.toLowerCase() || '';
      qa('.card').forEach(card => {
        const txt = (card.querySelector('h3')?.textContent || '').toLowerCase();
        card.style.display = txt.includes(term) ? '' : 'none';
      });
    });
  }
}

window.addEventListener('DOMContentLoaded', init);