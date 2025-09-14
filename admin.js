
const ADMIN_PASSWORD = 'admin123'; // 🔒 Change-moi !
let DATA = [];

const qs = (s, el=document)=>el.querySelector(s);
const qsa = (s, el=document)=>[...el.querySelectorAll(s)];

function requireAuth(){
  const pwd = qs('#pwd').value;
  if(pwd !== ADMIN_PASSWORD){
    alert('Mot de passe incorrect.');
    return false;
  }
  qs('#auth').style.display = 'none';
  qs('#adminPanel').style.display = 'block';
  qs('#year').textContent = new Date().getFullYear();
  return true;
}

qs('#btnLogin').addEventListener('click', requireAuth);
qs('#pwd').addEventListener('keydown', e=>{if(e.key==='Enter') requireAuth();});

// Load from site
qs('#loadFromSite').addEventListener('click', async ()=>{
  try{
    const res = await fetch('products.json?ts=' + Date.now());
    if(!res.ok) throw new Error('products.json introuvable');
    DATA = await res.json();
    renderTable();
  }catch(err){
    alert('Erreur de chargement : ' + err.message);
  }
});

// Import JSON file
qs('#fileInput').addEventListener('change', async (e)=>{
  const file = e.target.files[0];
  if(!file) return;
  const text = await file.text();
  try{
    DATA = JSON.parse(text);
    renderTable();
  }catch(err){
    alert('JSON invalide.');
  }
});

// Add item
qs('#addItem').addEventListener('click', ()=>{
  const id = 'game_' + Math.random().toString(36).slice(2,9);
  DATA.push({ id, name:'Nouveau jeu', price:10, image:'images/placeholder.png', tags:['arcade'], description:'Description…' });
  renderTable();
});

function renderTable(){
  const tbody = qs('#tbody');
  tbody.innerHTML = '';
  DATA.forEach((p, idx)=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><input value="${p.image||''}" data-k="image" data-i="${idx}" style="width:160px"></td>
      <td><input value="${p.name||''}" data-k="name" data-i="${idx}" style="width:160px"></td>
      <td><input value="${p.price||0}" data-k="price" data-i="${idx}" type="number" step="0.01" style="width:90px"></td>
      <td><input value="${(p.tags||[]).join(', ')}" data-k="tags" data-i="${idx}" style="width:160px"></td>
      <td><textarea data-k="description" data-i="${idx}" rows="2" style="width:260px">${p.description||''}</textarea></td>
      <td>
        <button data-act="dup" data-i="${idx}">Dupliquer</button>
        <button data-act="up" data-i="${idx}">↑</button>
        <button data-act="down" data-i="${idx}">↓</button>
        <button data-act="del" data-i="${idx}">Suppr</button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  // Inputs change
  tbody.addEventListener('input', e=>{
    const el = e.target;
    const i = +el.dataset.i;
    const k = el.dataset.k;
    if(k==='tags'){
      DATA[i][k] = el.value.split(',').map(s=>s.trim()).filter(Boolean);
    }else if(k==='price'){
      DATA[i][k] = parseFloat(el.value||'0');
    }else{
      DATA[i][k] = el.value;
    }
  }, { once:true });

  // Actions
  tbody.addEventListener('click', e=>{
    const btn = e.target.closest('button');
    if(!btn) return;
    const act = btn.dataset.act;
    const i = +btn.dataset.i;
    if(act==='del'){ DATA.splice(i,1); }
    if(act==='dup'){ DATA.splice(i+1,0, { ...DATA[i], id: 'game_' + Math.random().toString(36).slice(2,9) }); }
    if(act==='up' && i>0){ [DATA[i-1], DATA[i]] = [DATA[i], DATA[i-1]]; }
    if(act==='down' && i<DATA.length-1){ [DATA[i+1], DATA[i]] = [DATA[i], DATA[i+1]]; }
    renderTable();
  }, { once:true });
}

// Export JSON
qs('#exportJson').addEventListener('click', ()=>{
  const blob = new Blob([JSON.stringify(DATA, null, 2)], { type:'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'products.json';
  a.click();
  URL.revokeObjectURL(url);
});
