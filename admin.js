(() => {
  const url = window.DARKVEILUM_SUPABASE_URL;
  const key = window.DARKVEILUM_SUPABASE_ANON_KEY;
  const warning = document.getElementById('setup-warning');
  const loginPanel = document.getElementById('login-panel');
  const dashboard = document.getElementById('dashboard');
  const signout = document.getElementById('signout');
  const loginMessage = document.getElementById('login-message');
  const productMessage = document.getElementById('product-message');

  if (!url || !key || !window.supabase) {
    warning.classList.remove('hidden');
    return;
  }

  const db = window.supabase.createClient(url, key);
  const $ = id => document.getElementById(id);
  const say = (el, message, type='') => { el.textContent = message; el.className = `message ${type}`; };
  const slugify = value => value.toLowerCase().trim().normalize('NFD')
    .replace(/[\\u0300-\\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

  async function showSession() {
    const { data: { session } } = await db.auth.getSession();
    if (!session) {
      loginPanel.classList.remove('hidden'); dashboard.classList.add('hidden'); signout.classList.add('hidden');
      return;
    }
    // RLS is the actual authorization boundary; this query verifies admin membership.
    const { data, error } = await db.from('admin_users').select('user_id').eq('user_id', session.user.id).maybeSingle();
    if (error || !data) {
      await db.auth.signOut();
      loginPanel.classList.remove('hidden'); dashboard.classList.add('hidden'); signout.classList.add('hidden');
      say(loginMessage, 'This account is not an authorized DARKVEILUM admin. Add its user UUID to admin_users.', 'error');
      return;
    }
    loginPanel.classList.add('hidden'); dashboard.classList.remove('hidden'); signout.classList.remove('hidden');
    await loadDashboard();
  }

  $('login-form').addEventListener('submit', async event => {
    event.preventDefault();
    say(loginMessage, 'Signing in…');
    const { error } = await db.auth.signInWithPassword({ email: $('email').value, password: $('password').value });
    if (error) return say(loginMessage, error.message, 'error');
    say(loginMessage, '');
    await showSession();
  });

  signout.addEventListener('click', async () => { await db.auth.signOut(); await showSession(); });
  $('refresh').addEventListener('click', loadDashboard);

  async function loadDashboard() {
    const [products, active, categories] = await Promise.all([
      db.from('products').select('id,name,price_mad,stock_quantity,active,slug').order('created_at',{ascending:false}),
      db.from('products').select('id',{count:'exact',head:true}).eq('active',true),
      db.from('categories').select('id,name').eq('active',true).order('sort_order')
    ]);
    if (products.error) return say(productMessage, products.error.message, 'error');
    $('product-count').textContent = products.data.length;
    $('active-count').textContent = active.count ?? '—';
    $('category-count').textContent = categories.data?.length ?? '—';
    const select = $('product-category');
    const current = select.value;
    select.innerHTML = '<option value="">No category</option>' + (categories.data || []).map(c =>
      `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('');
    select.value = current;
    const body = $('products-body');
    body.innerHTML = products.data.length ? products.data.map(p => `
      <tr><td>${escapeHtml(p.name)}</td><td>${Number(p.price_mad).toFixed(2)} DH</td>
      <td>${p.stock_quantity}</td><td>${p.active ? 'Active' : 'Hidden'}</td>
      <td><button class="delete" data-delete="${p.id}">Delete</button></td></tr>`).join('') :
      '<tr><td colspan="5">No products yet. Add your first product above.</td></tr>';
    body.querySelectorAll('[data-delete]').forEach(button => button.addEventListener('click', () => deleteProduct(button.dataset.delete)));
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  }

  async function deleteProduct(id) {
    if (!confirm('Delete this product and its image records?')) return;
    const { error } = await db.from('products').delete().eq('id',id);
    if (error) return say(productMessage,error.message,'error');
    say(productMessage,'Product deleted.','success');
    await loadDashboard();
  }

  $('product-form').addEventListener('submit', async event => {
    event.preventDefault();
    say(productMessage,'Saving product…');
    const name = $('product-name').value.trim();
    const slug = slugify(name) + '-' + Math.random().toString(36).slice(2,7);
    const record = {
      name, slug, category_id: $('product-category').value || null,
      price_mad: Number($('product-price').value),
      stock_quantity: Number($('product-stock').value || 0),
      description: $('product-description').value.trim(),
      featured: $('product-featured').checked,
      active: $('product-active').checked
    };
    const { data, error } = await db.from('products').insert(record).select('id').single();
    if (error) return say(productMessage,error.message,'error');

    const file = $('product-image').files[0];
    if (file) {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g,'-');
      const path = `${data.id}/${Date.now()}-${safeName}`;
      const upload = await db.storage.from('product-images').upload(path,file,{upsert:false});
      if (upload.error) return say(productMessage,`Product saved, but image upload failed: ${upload.error.message}`,'error');
      const { data: publicData } = db.storage.from('product-images').getPublicUrl(path);
      const imageInsert = await db.from('product_images').insert({product_id:data.id,image_url:publicData.publicUrl,alt_text:name,sort_order:0});
      if (imageInsert.error) return say(productMessage,`Product saved, but image record failed: ${imageInsert.error.message}`,'error');
    }
    $('product-form').reset();
    $('product-stock').value = 0;
    $('product-active').checked = true;
    say(productMessage,'Product saved successfully.','success');
    await loadDashboard();
  });

  db.auth.onAuthStateChange(() => { showSession(); });
  showSession();
})();
