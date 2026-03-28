/* ==================================================
   Combined app.js — admin + user + side-menu + theme
   Replace the entire file with this.
   ================================================== */


 /* ---------------------------
    Helpers
    --------------------------- */
 function escapeHtml(s){ if(!s && s!==0) return ""; return String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#039;"); }

 function toast(msg, time=2200){
   try{
     const t = document.createElement('div');
     t.className = 'toast';
     t.style.position='fixed'; t.style.right='18px'; t.style.bottom='18px';
     t.style.padding='10px 14px'; t.style.borderRadius='8px'; t.style.background='var(--card)'; t.style.border='1px solid var(--border)';
     t.style.boxShadow='var(--shadow)'; t.innerText = msg;
     document.body.appendChild(t);
     setTimeout(()=> t.style.opacity='0', time-300);
     setTimeout(()=> t.remove(), time);
   }catch(e){ console.log(msg); }
 }

 /* ---------------------------
    THEME
    --------------------------- */
 const Theme = {
   init(){
     const saved = localStorage.getItem('theme') || 'dark';
     this.apply(saved);
     const toggle = document.getElementById('themeToggle');
     if(toggle){ toggle.innerText = saved === 'dark' ? '🌙' : '☀️'; toggle.addEventListener('click', ()=> {
       const next = document.documentElement.getAttribute('data-theme')==='dark' ? 'light' : 'dark';
       this.apply(next); toggle.innerText = next==='dark' ? '🌙':'☀️';
     });}
   },
   apply(name){ document.documentElement.setAttribute('data-theme', name==='light'?'light':'dark'); localStorage.setItem('theme', name); }
 };

 /* ---------------------------
    SIDE MENU behavior (persisted)
    --------------------------- */
 function SideMenuInit(){
   const body = document.body;
   const sideToggle = document.getElementById('sideToggle');
   const sideClose = document.querySelector('.side-close');
   const btnSmall = document.getElementById('btnAddDemoSmall');
   const btnAddDemo = document.getElementById('btnAddDemo');

   if(localStorage.getItem('sideHidden')==='true') body.classList.add('side-hidden');

   sideToggle?.addEventListener('click', ()=>{
     if(window.innerWidth <= 900){
       body.classList.toggle('side-open'); if(body.classList.contains('side-open')) body.classList.remove('side-hidden');
     } else {
       body.classList.toggle('side-hidden');
       localStorage.setItem('sideHidden', body.classList.contains('side-hidden')?'true':'false');
       body.classList.remove('side-open');
     }
   });

   sideClose?.addEventListener('click', ()=>{ body.classList.add('side-hidden'); body.classList.remove('side-open'); localStorage.setItem('sideHidden','true'); });
   btnSmall?.addEventListener('click', ()=> btnAddDemo?.click());

   window.addEventListener('resize', ()=> { if(window.innerWidth > 900) body.classList.remove('side-open'); });
 }

 /* ---------------------------
    ADMIN: Restaurants, Dishes, Orders
    --------------------------- */

 async function loadRestaurantsToSelect(){
   const sel = document.getElementById('restaurantId');
   if(!sel) return;
   sel.innerHTML = '<option>Loading...</option>';
   try{
     const res = await fetch('/api/restaurants');
     if(!res.ok) { sel.innerHTML='<option>Error</option>'; return; }
     const list = await res.json();
     sel.innerHTML = '';
     list.forEach(r=>{ const opt = document.createElement('option'); opt.value=r.id; opt.textContent = r.name + (r.address? ' — ' + r.address : ''); sel.appendChild(opt); });
     if(list.length===0) sel.innerHTML = '<option value="">No restaurants</option>';
     if(sel.value) loadDishesForRestaurant(sel.value);
   }catch(err){ console.error('loadRestaurants',err); sel.innerHTML = '<option>Error</option>'; }
 }

 async function loadDishesForRestaurant(id){
   const cont = document.getElementById('dishesContainer');
   if(!cont) return;
   cont.innerHTML = '<div class="muted small">Loading dishes…</div>';
   try{
     const res = await fetch('/api/dishes/restaurant/' + id);
     if(!res.ok){ cont.innerHTML = '<div class="muted small">Failed to load</div>'; return; }
     const list = await res.json();
     const countNode = document.getElementById('dishesCount');
     if(countNode) countNode.innerText = list.length + ' dishes';
     if(!list.length){ cont.innerHTML = '<div class="muted small">No dishes</div>'; return; }
     cont.innerHTML = '';
     list.forEach(d=>{
       const row = document.createElement('div'); row.className='dish-row';
       row.innerHTML = `${d.imagePath?`<img src="${d.imagePath}">`:''}
         <div style="flex:1">
           <div style="font-weight:700">${escapeHtml(d.name)} <span style="color:var(--muted);font-weight:400">₹${d.price}</span></div>
           <div class="muted small">${escapeHtml(d.description||'')}</div>
         </div>
         <div style="display:flex;flex-direction:column;gap:6px">
           ${d.reelPath ? `<button class="ghost small" onclick="openReel(${d.id})">Watch Reel</button>` : ''}
           <button class="ghost small" onclick="editDish(${d.id})">Edit</button>
         </div>`;
       cont.appendChild(row);
     });
   }catch(err){ console.error(err); cont.innerHTML='<div class="muted small">Error loading dishes</div>'; }
 }

 function editDish(id){ toast('Edit not implemented yet'); }

 /* ADMIN: Add Demo restaurant via API */
 async function createRestaurant(name, address){
   try{
     const res = await fetch('/api/restaurants', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({name,address}) });
     if(!res.ok) { const txt = await res.text(); toast('Create failed: ' + txt); return null; }
     const data = await res.json();
     return data;
   }catch(err){ console.error(err); toast('Create error'); return null; }
 }

 /* ADMIN: Orders */
 async function loadOrders(){
   const cont = document.getElementById('ordersList');
   if(!cont) return;
   cont.innerHTML = 'Loading…';
   try{
     const res = await fetch('/api/orders/all');
     if(!res.ok){ cont.innerText='Failed to load'; return; }
     const list = await res.json();
     cont.innerHTML = '';
     list.forEach(o=>{
       const card = document.createElement('div'); card.className='order-card';
       const left = document.createElement('div'); left.innerHTML = `<strong>#${o.id}</strong> ${escapeHtml(o.customerName)} • ${escapeHtml(o.customerPhone)}<div class="meta">Status: ${o.status || 'N/A'} ${o.eta? ' • ETA: ' + escapeHtml(o.eta):''}</div>`;
       const right = document.createElement('div');
       right.innerHTML = `<div style="display:flex;gap:6px">
         <button class="ghost small" onclick="updateOrderStatus(${o.id},'PREPARING','30-40 mins')">PREPARING</button>
         <button class="ghost small" onclick="updateOrderStatus(${o.id},'OUT_FOR_DELIVERY','20-30 mins')">OUT_FOR_DELIVERY</button>
         <button class="ghost small" onclick="updateOrderStatus(${o.id},'DELIVERED')">DELIVERED</button>
       </div>`;
       card.appendChild(left); card.appendChild(right);
       cont.appendChild(card);
     });
   }catch(err){ console.error(err); cont.innerText='Error'; }
 }

 async function updateOrderStatus(orderId, status, eta=null){
   try{
     const res = await fetch('/api/orders/' + orderId + '/status', { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify({status,eta}) });
     if(!res.ok){ toast('Update failed'); return; }
     toast('Updated order ' + orderId);
     loadOrders();
   }catch(err){ console.error(err); toast('Error updating'); }
 }

 /* ADMIN: dish upload handler (keeps old admin form behavior) */
 function initAdminForm(){
   const dishForm = document.getElementById('dishForm');
   if(!dishForm) return;
   dishForm.addEventListener('submit', async (e)=>{
     e.preventDefault();
     const name = document.getElementById('dishName')?.value || '';
     const description = document.getElementById('dishDescription')?.value || '';
     const price = document.getElementById('dishPrice')?.value || '';
     const restaurantId = document.getElementById('restaurantId')?.value || '';
     const reelInput = document.getElementById('dishReel');
     const imageInput = document.getElementById('dishImage');
     const formData = new FormData();
     formData.append('name', name); formData.append('description', description); formData.append('price', price);
     if(reelInput && reelInput.files[0]) formData.append('reel', reelInput.files[0]);
     if(imageInput && imageInput.files[0]) formData.append('image', imageInput.files[0]);
     try{
       const res = await fetch(`/api/dishes/by-restaurant/${restaurantId}`, { method:'POST', body: formData });
       const text = await res.text();
       const payload = (()=>{ try{ return JSON.parse(text);}catch(e){return text;} })();
       if(!res.ok){ document.getElementById('adminMessage').innerText = "Error: " + (payload || res.statusText); console.error(payload); }
       else { document.getElementById('adminMessage').innerText = "Success"; toast('Dish added'); loadDishesForRestaurant(restaurantId); }
     }catch(err){ console.error(err); document.getElementById('adminMessage').innerText = "Exception: " + err; }
   });
 }

 /* ---------------------------
    USER: Restaurants, Dishes, Hero, Cart, Checkout, SSE
    --------------------------- */

 let allDishesCache = [];
 let restaurantsCache = [];
 let orderItems = [];

 async function loadRestaurants(){
   const sel = document.getElementById('restaurantSelect');
   try{
     const r = await fetch('/api/restaurants');
     if(!r.ok) throw new Error('fail');
     const list = await r.json();
     restaurantsCache = list;
     if(sel){
       sel.innerHTML = '<option value="all">All restaurants</option>';
       list.forEach(rest => { const opt = document.createElement('option'); opt.value = rest.id; opt.textContent = rest.name + (rest.address? ' — ' + rest.address : ''); sel.appendChild(opt); });
       sel.addEventListener('change', ()=>{ const v=sel.value; if(v==='all') renderDishes(allDishesCache); else fetchDishesForRestaurant(v); });
     }
     // render grid if present
     const rg = document.getElementById('restaurantList');
     if(rg) renderRestaurantsGrid(list);
   }catch(err){ console.error('loadRestaurants err',err); if(sel) sel.innerHTML = '<option>Error</option>'; }
 }

 function renderRestaurantsGrid(list){
   const container = document.getElementById('restaurantList');
   if(!container) return;
   container.innerHTML = '';
   list.forEach(r=>{
     const card = document.createElement('div'); card.className='restaurant-card';
     card.innerHTML = `<img src="${r.coverImage || '/assets/placeholder-restaurant.jpg'}" alt="${escapeHtml(r.name)}"><div class="r-body"><div style="font-weight:700">${escapeHtml(r.name)}</div><div class="muted small">${escapeHtml(r.address||'')}</div><div class="r-tags">${escapeHtml(r.cuisine||'')} ${r.tags? ' · ' + escapeHtml(r.tags):''}</div></div>`;
     card.onclick = ()=>{ const sel = document.getElementById('restaurantSelect'); if(sel) sel.value = r.id; fetchDishesForRestaurant(r.id); document.querySelector('.menu')?.scrollIntoView({behavior:'smooth'}); };
     container.appendChild(card);
   });
 }

 function showDishSkeletons(count=8){
   const container = document.getElementById('dishList');
   if(!container) return;
   container.innerHTML = '';
   for(let i=0;i<count;i++){
     const s = document.createElement('div'); s.className='dish-card skeleton'; s.innerHTML = `<div class="card-media skeleton-rect"></div><div class="card-body"><div class="skeleton-line short"></div><div class="skeleton-line"></div><div class="card-row"><div class="skeleton-line tiny"></div><div style="width:120px"></div></div></div>`;
     container.appendChild(s);
   }
 }

 async function loadDishes(){
   showDishSkeletons(8);
   try{
     const res = await fetch('/api/dishes');
     console.log('loadDishes: /api/dishes status=', res.status, 'content-type=', res.headers.get('content-type'));
     const text = await res.text();
     console.log('loadDishes: raw response first 1200 chars:', text.slice(0,1200));
     if(!res.ok){ console.error('Failed to load dishes'); return; }
     const dishes = JSON.parse(text);
     allDishesCache = dishes;
     renderDishes(dishes);
     const featured = dishes.filter(d=>d.imagePath||d.reelPath).slice(0,6);
     renderHero(featured);
   }catch(err){ console.error('loadDishes err', err); }
 }

 async function fetchDishesForRestaurant(restaurantId){
   showDishSkeletons(6);
   try{
     const res = await fetch(`/api/dishes/restaurant/${restaurantId}`);
     if(!res.ok){ console.error('fail'); return; }
     const list = await res.json();
     renderDishes(list);
     const featured = list.filter(d => d.imagePath||d.reelPath).slice(0,6);
     renderHero(featured);
   }catch(err){ console.error(err); }
 }

 function renderDishes(dishes){
   const container = document.getElementById('dishList');
   if(!container) return;
   container.innerHTML = '';
   dishes.forEach(d=>{
     const card = document.createElement('div'); card.className='dish-card animate-pop';
     card.innerHTML = `<div class="card-media">${d.imagePath?`<img src="${d.imagePath}" alt="${escapeHtml(d.name)}">`:(d.reelPath?`<video src="${d.reelPath}" controls muted preload="metadata"></video>`:'')}</div>
       <div class="card-body"><h3>${escapeHtml(d.name)}</h3><p class="muted small">${escapeHtml(d.description||'')}</p>
       <div class="card-row"><div class="price">₹${d.price}</div>
       <div class="card-actions">${d.reelPath?`<button class="small ghost" onclick="openReel(${d.id})">Watch Reel</button>`:''}<button class="small" onclick="openModal(${d.id})">Details</button><button class="primary small" onclick="addToOrder(${d.id})">Add</button></div></div></div>`;
     container.appendChild(card);
   });
   document.querySelectorAll('.dish-card.animate-pop').forEach((c,i)=> setTimeout(()=> c.classList.add('pop-in'), i*60));
 }

 /* HERO */
 let heroIndex=0, heroTimer=null;
 function renderHero(items){
   const heroInner = document.getElementById('heroInner');
   if(!heroInner) return;
   if(!items || !items.length){ heroInner.innerHTML = `<div class="hero-empty">No featured dishes yet</div>`; return; }
   heroInner.innerHTML = items.map((d,i)=>`<div class="hero-slide ${i===0?'active':''}" data-id="${d.id}"><img src="${d.imagePath||d.reelPath||'/assets/placeholder-restaurant.jpg'}" alt="${escapeHtml(d.name)}"><div class="hero-caption"><h2>${escapeHtml(d.name)}</h2><p>${escapeHtml(d.description||'')}</p><div class="hero-cta"><button onclick="openModal(${d.id})">Details</button><button class="primary" onclick="addToOrder(${d.id})">Add to cart</button></div></div></div>`).join('');
   heroIndex=0; startHeroAuto();
 }
 function startHeroAuto(){ stopHeroAuto(); heroTimer = setInterval(()=> heroNext(), 4500); }
 function stopHeroAuto(){ if(heroTimer){ clearInterval(heroTimer); heroTimer = null; } }
 function heroNext(){ const slides = Array.from(document.querySelectorAll('#heroInner .hero-slide')); if(!slides.length) return; slides[heroIndex].classList.remove('active'); heroIndex=(heroIndex+1)%slides.length; slides[heroIndex].classList.add('active'); }
 function heroPrev(){ const slides = Array.from(document.querySelectorAll('#heroInner .hero-slide')); if(!slides.length) return; slides[heroIndex].classList.remove('active'); heroIndex=(heroIndex-1+slides.length)%slides.length; slides[heroIndex].classList.add('active'); }

 /* MODAL / REEL */
 function openModal(dishId){
   const d = allDishesCache.find(x=>x.id===dishId);
   if(!d) return;
   const body = document.getElementById('modalBody');
   if(!body) return;
   body.innerHTML = `<div class="modal-card"><h2>${escapeHtml(d.name)}</h2><div class="media">${d.imagePath?`<img src="${d.imagePath}">`:(d.reelPath?`<video src="${d.reelPath}" controls></video>`:'')}</div><p>${escapeHtml(d.description||'')}</p><div class="modal-row"><div class="price">₹${d.price}</div><div class="qty-controls"><button onclick="modalChangeQty(-1)">−</button><span id="modalQty">1</span><button onclick="modalChangeQty(1)">＋</button></div></div><div style="margin-top:12px"><button class="primary" onclick="modalAdd(${d.id})">Add to Cart</button></div></div>`;
   window._modalQty = 1; document.getElementById('modalQty').innerText = 1;
   const modal = document.getElementById('dishModal'); if(modal){ modal.style.display='flex'; modal.setAttribute('aria-hidden','false'); }
 }
 function openReel(dishId){
   const d = allDishesCache.find(x=>x.id===dishId); if(!d || !d.reelPath) return;
   const body = document.getElementById('modalBody'); if(!body) return;
   body.innerHTML = `<div class="modal-card"><h2>${escapeHtml(d.name)}</h2><div class="media"><video src="${d.reelPath}" controls autoplay style="width:100%;border-radius:10px"></video></div></div>`;
   const modal = document.getElementById('dishModal'); if(modal){ modal.style.display='flex'; modal.setAttribute('aria-hidden','false'); }
 }
 function closeModal(){ const modal = document.getElementById('dishModal'); if(modal){ modal.style.display='none'; modal.setAttribute('aria-hidden','true'); document.getElementById('modalBody').innerHTML=''; } }
 function modalChangeQty(delta){ window._modalQty = Math.max(1,(window._modalQty||1)+delta); document.getElementById('modalQty').innerText = window._modalQty; }
 function modalAdd(dishId){ const qty = window._modalQty||1; const existing = orderItems.find(i=>i.dishId===dishId); if(existing) existing.quantity += qty; else orderItems.push({dishId,quantity:qty}); closeModal(); updateCartUI(); }

 /* CART */
 function addToOrder(dishId){ const existing = orderItems.find(i=>i.dishId===dishId); if(existing) existing.quantity += 1; else orderItems.push({dishId,quantity:1}); updateCartUI(); toast('Added to cart'); }
 function updateCartUI(){ const badge = document.getElementById('cartCount'); if(badge) badge.innerText = orderItems.reduce((s,i)=>s+i.quantity,0); const panel = document.getElementById('cartItems'); if(!panel) return; panel.innerHTML=''; let total=0; orderItems.forEach(it=>{ const d = allDishesCache.find(x=>x.id===it.dishId); if(!d) return; const row=document.createElement('div'); row.className='cart-row'; row.innerHTML=`<div class="cart-left">${d.imagePath?`<img src="${d.imagePath}">`:''}</div><div class="cart-mid"><div class="cart-title">${escapeHtml(d.name)}</div><div class="cart-qty"><button onclick="changeQty(${d.id}, -1)">−</button><span>${it.quantity}</span><button onclick="changeQty(${d.id}, 1)">＋</button><button onclick="removeItem(${d.id})" style="margin-left:8px;background:#eee">Remove</button></div></div><div class="cart-right">₹${(d.price*it.quantity).toFixed(2)}</div>`; panel.appendChild(row); total += d.price * it.quantity; }); const totalNode=document.getElementById('cartTotal'); if(totalNode) totalNode.innerText = 'Total: ₹' + total.toFixed(2); }
 function changeQty(dishId,delta){ const it = orderItems.find(i=>i.dishId===dishId); if(!it) return; it.quantity = Math.max(0,it.quantity + delta); if(it.quantity===0) orderItems = orderItems.filter(x=>x.dishId!==dishId); updateCartUI(); }
 function removeItem(dishId){ orderItems = orderItems.filter(x=>x.dishId!==dishId); updateCartUI(); }
 function openCart(){ const panel = document.getElementById('cartPanel'); if(panel){ panel.style.right = '0'; panel.setAttribute('aria-hidden','false'); updateCartUI(); } }
 function closeCart(){ const panel = document.getElementById('cartPanel'); if(panel){ panel.style.right = '-420px'; panel.setAttribute('aria-hidden','true'); } }

 /* CHECKOUT & PAYMENT (fake) */
 function startCheckout(){ if(!orderItems.length){ alert('Add items first'); return; } const name = document.getElementById('customerName')?.value || ''; const phone = document.getElementById('customerPhone')?.value || ''; if(!name || !phone){ document.getElementById('orderMessage').innerText='Enter name & phone'; return; } const dishes = orderItems.map(i=>{ const d = allDishesCache.find(x=>x.id===i.dishId); return {name:d.name,qty:i.quantity,price:d.price,subtotal:d.price*i.quantity}; }); const total = dishes.reduce((s,x)=>s+x.subtotal,0); document.getElementById('paymentSummary').innerHTML = `<div>Items: ${dishes.length}</div><div>Total: ₹${total.toFixed(2)}</div>`; document.getElementById('payAmount').innerText = total.toFixed(2); document.getElementById('paymentModal').style.display='flex'; document.getElementById('paymentModal').setAttribute('aria-hidden','false'); document.getElementById('paymentMessage').innerText=''; }
 function closePayment(){ document.getElementById('paymentModal').style.display='none'; document.getElementById('paymentModal').setAttribute('aria-hidden','true'); }
 async function simulatePayment(){ const cname = document.getElementById('cardName')?.value || ''; if(!cname){ document.getElementById('paymentMessage').innerText='Enter cardholder name'; return; } document.getElementById('paymentMessage').innerText='Processing…'; await new Promise(r=>setTimeout(r,1200)); document.getElementById('paymentMessage').innerText='Payment successful — placing order...'; await placeOrderAfterPayment(); closePayment(); closeCart(); }
 async function placeOrderAfterPayment(){
   const customerName = document.getElementById('customerName')?.value || '';
   const customerPhone = document.getElementById('customerPhone')?.value || '';
   if(!customerName || !customerPhone){ alert('Missing name/phone'); return; }
   const order = { customerName, customerPhone, items: orderItems.map(i=>({dishId:i.dishId,quantity:i.quantity})) };
   try{
     const res = await fetch('/api/orders', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(order) });
     const data = await res.json();
     if(!res.ok) alert('Order failed: ' + (data || res.statusText));
     else { toast('Order placed! ID: ' + (data.id || 'n/a')); subscribeOrderStatus(data.id); orderItems = []; document.getElementById('customerName').value=''; document.getElementById('customerPhone').value=''; updateCartUI(); }
   }catch(err){ console.error(err); alert('Exception placing order: ' + err); }
 }

 /* SSE subscribe for order events */
 function subscribeOrderStatus(orderId){
   if(!orderId) return null;
   try{
     const evt = new EventSource('/api/orders/subscribe/' + orderId);
     evt.addEventListener('status', (e)=>{
       try{ const payload = JSON.parse(e.data); console.log('order status', payload); showOrderStatusToast(orderId,payload); }catch(err){ console.error(err); }
     });
     evt.onerror = (err)=>{ console.error('SSE error', err); evt.close(); };
     return evt;
   }catch(err){ console.error('subscribe SSE failed', err); return null; }
 }
 function showOrderStatusToast(orderId, payload){
   toast('Order ' + orderId + ' status: ' + payload.status + (payload.eta? ' • ETA: ' + payload.eta : ''), 3500);
 }

 /* Ratings (basic) */
 async function loadRatingsForDish(dishId){
   const container = document.getElementById('ratingsList');
   if(!container) return;
   container.innerText = 'Loading…';
   try{
     const res = await fetch('/api/ratings/dish/' + dishId);
     if(!res.ok){ container.innerText='Error'; return; }
     const data = await res.json();
     container.innerHTML = `<div>Average: ${data.average.toFixed(1)} (${data.count})</div>` + data.items.map(it=>`<div style="margin-top:8px"><strong>${escapeHtml(it.author||'Anon')}</strong> — ${it.stars}★<div class="muted small">${escapeHtml(it.comment||'')}</div></div>`).join('');
   }catch(err){ console.error(err); container.innerText='Error'; }
 }
 async function submitRating(targetId,type){
   const stars = parseInt(document.getElementById('ratingStars').value,10);
   const author = document.getElementById('ratingAuthor').value;
   const comment = document.getElementById('ratingComment').value;
   const payload = { stars, comment, author };
   if(type==='dish') payload.dishId = targetId; else payload.restaurantId = targetId;
   try{
     const res = await fetch('/api/ratings', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) });
     if(!res.ok){ alert('Failed to submit rating'); return; }
     alert('Thanks for your rating!'); if(type==='dish') loadRatingsForDish(targetId);
   }catch(err){ console.error(err); alert('Error'); }
 }
// show logged-in user in topbar and set admin menu behavior
(function showLoggedInUser() {
  document.addEventListener('DOMContentLoaded', () => {
    try {
      const raw = localStorage.getItem('foodie_user');
      if (!raw) return;
      const me = JSON.parse(raw);
      if (!me) return;
      // show in .brand if exists
      const brand = document.querySelector('.brand');
      if (brand) brand.innerText = '🍽️ DishView — ' + (me.username || 'User');

      // admin vs user menu state
      if (me.role && me.role.toUpperCase() === 'ADMIN') {
        document.body.classList.add('side-visible'); // push content; admin sees rail
        document.body.classList.remove('side-hidden');
      } else {
        document.body.classList.add('side-hidden'); // hide rail for normal users
        document.body.classList.remove('side-visible');
      }
    } catch(e) { /* ignore */ }
  });
})();

 /* INIT on DOMContentLoaded */
 document.addEventListener('DOMContentLoaded', ()=>{
   Theme.init();
   SideMenuInit();
   initAdminForm();

   // admin specific
   loadRestaurantsToSelect().then(()=>{ /* nothing */ });
   if(document.getElementById('restaurantId')){ document.getElementById('restaurantId').addEventListener('change',(e)=>{ if(e.target.value) loadDishesForRestaurant(e.target.value); }); }
   document.getElementById('btnReloadRests')?.addEventListener('click', ()=> loadRestaurantsToSelect());
   document.getElementById('btnReloadRestsSmall')?.addEventListener('click', ()=> loadRestaurantsToSelect());
   document.getElementById('btnAddDemo')?.addEventListener('click', async ()=>{
     const name = prompt('Enter demo restaurant name', 'Demo Resto ' + Math.floor(Math.random()*99));
     if(!name) return; const address = prompt('Address (optional)','Somewhere');
     const created = await createRestaurant(name, address); if(created){ toast('Created ' + created.name); await loadRestaurantsToSelect(); const sel = document.getElementById('restaurantId'); if(sel) sel.value = created.id; loadDishesForRestaurant(created.id); }
   });

   // user-specific
   loadRestaurants().then(()=> loadDishes());

   // hero controls if present
   document.querySelector('.hero-prev')?.addEventListener('click', ()=> heroPrev());
   document.querySelector('.hero-next')?.addEventListener('click', ()=> heroNext());
   const hero = document.getElementById('hero');
   if(hero){ hero.addEventListener('mouseenter', stopHeroAuto); hero.addEventListener('mouseleave', startHeroAuto); }

   // orders admin load if admin page
   if(document.getElementById('ordersList')) loadOrders();

   // wire cart toggle
   document.getElementById('cartToggle')?.addEventListener('click', ()=> openCart());
 });
