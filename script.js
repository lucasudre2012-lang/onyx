
// === Config ===
const PAYPAL_ME_URL = ""; // ex: "https://paypal.me/TONPSEUDO/10"
const CURRENCY = "€";

// === State ===
let PRODUCTS = [];
let CART = JSON.parse(localStorage.getItem("cart") || "[]");

// === Helpers ===
const qs = (s, el=document)=>el.querySelector(s);
const qsa = (s, el=document)=>[...el.querySelectorAll(s)];
const fmt = n => (n).toFixed(2).replace('.', ',');

// === Load products ===
async function loadProducts(){
  try{
    const res = await fetch('products.json?ts=' + Date.now());
    if(!res.ok) throw new Error('products.json non trouvé');
    PRODUCTS = await res.json();
    renderProducts(PRODUCTS);
  }catch(e){
    console.error(e);
    qs('#products').innerHTML = '<p>Impossible de charger les jeux (products.json).</p>';
  }
}

// === Render products ===
function renderProducts(list){
  const wrap = qs('#products');
  wrap.innerHTML = '';
  list.forEach(p => {
    const card = document.createElement('article');
    card.className = 'card';
    card.innerHTML = `
      <img src="${p.image || 'images/placeholder.png'}" alt="${p.name}">
      <div class="p">
        <h3>${p.name}</h3>
        <p>${p.description || ''}</p>
        <div class="tags">${(p.tags||[]).map(t=>`<span class="tag">${t}</span>`).join('')}</div>
        <div class="price">${fmt(p.price)} ${CURRENCY}</div>
      </div>
      <div class="actions">
        <button class="btn secondary" data-id="${p.id}" data-action="details">Détails</button>
        <button class="btn" data-id="${p.id}" data-action="add">Ajouter</button>
      </div>
    `;
    wrap.appendChild(card);
  });
}

// === Search ===
qs('#searchInput').addEventListener('input', e=>{
  const term = e.target.value.toLowerCase();
  const filtered = PRODUCTS.filter(p =>
    p.name.toLowerCase().includes(term) ||
    (p.description||'').toLowerCase().includes(term) ||
    (p.tags||[]).some(t=>t.toLowerCase().includes(term))
  );
  renderProducts(filtered);
});

// === Cart UI ===
function openCart(){ qs('#cartPanel').classList.add('open'); }
function closeCart(){ qs('#cartPanel').classList.remove('open'); }

qs('#openCart').addEventListener('click', openCart);
qs('#closeCart').addEventListener('click', closeCart);

function renderCart(){
  const list = qs('#cartItems');
  list.innerHTML = '';
  let total = 0;
  CART.forEach(item => {
    total += item.price * item.qty;
    const row = document.createElement('div');
    row.className = 'cart-item';
    row.innerHTML = `
      <img src="${item.image || 'images/placeholder.png'}" alt="${item.name}">
      <div>
        <h4>${item.name}</h4>
        <div class="qty">
          <button data-id="${item.id}" data-act="dec">–</button>
          <span>${item.qty}</span>
          <button data-id="${item.id}" data-act="inc">+</button>
          <button data-id="${item.id}" data-act="rm">Retirer</button>
        </div>
      </div>
      <div><strong>${fmt(item.price * item.qty)} ${CURRENCY}</strong></div>
    `;
    list.appendChild(row);
  });
  qs('#cartTotal').textContent = fmt(total) + ' ' + CURRENCY;

  list.addEventListener('click', e=>{
    const btn = e.target.closest('button');
    if(!btn) return;
    const id = btn.dataset.id;
    const act = btn.dataset.act;
    const item = CART.find(i=>i.id===id);
    if(!item) return;
    if(act==='inc') item.qty++;
    if(act==='dec') item.qty = Math.max(1, item.qty-1);
    if(act==='rm') CART = CART.filter(i=>i.id!==id);
    localStorage.setItem('cart', JSON.stringify(CART));
    renderCart();
  }, { once:true });
}

function addToCart(prod){
  const existing = CART.find(i=>i.id===prod.id);
  if(existing) existing.qty++;
  else CART.push({ id: prod.id, name: prod.name, price: prod.price, image: prod.image, qty: 1 });
  localStorage.setItem('cart', JSON.stringify(CART));
  renderCart();
  openCart();
}

// Delegated actions
qs('#products').addEventListener('click', e=>{
  const btn = e.target.closest('button[data-action]');
  if(!btn) return;
  const id = btn.dataset.id;
  const action = btn.dataset.action;
  const prod = PRODUCTS.find(p=>p.id===id);
  if(!prod) return;
  if(action==='add') addToCart(prod);
  if(action==='details'){
    alert(`${prod.name}\n\n${prod.description || ''}\n\nPrix: ${fmt(prod.price)} ${CURRENCY}`);
  }
});

// === Checkout ===
qs('#checkoutBtn').addEventListener('click', ()=>{
  if(CART.length===0) return alert('Ton panier est vide.');
  const lines = CART.map(i=>`- ${i.name} x${i.qty} = ${fmt(i.price*i.qty)} ${CURRENCY}`).join('\n');
  const total = fmt(CART.reduce((s,i)=>s+i.price*i.qty,0)) + ' ' + CURRENCY;

  const body = encodeURIComponent(`Bonjour,\n\nJe souhaite commander :\n${lines}\n\nTotal: ${total}\n\nMon prénom :\nMes infos :\n`);
  const subject = encodeURIComponent('Commande Game Shop');

  if(PAYPAL_ME_URL){
    // Ouvre d'abord le PayPal.me dans un nouvel onglet
    window.open(PAYPAL_ME_URL, '_blank');
  }
  // Prépare un email
  window.location.href = `mailto:?subject=${subject}&body=${body}`;
});

// === Init ===
window.addEventListener('DOMContentLoaded', ()=>{
  qs('#year').textContent = new Date().getFullYear();
  loadProducts();
  renderCart();
});
