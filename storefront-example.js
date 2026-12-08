// Example: load active DARKVEILUM products on your public shop page.
// Include Supabase JS v2 and supabase-config.js before this file.
(async () => {
  const db = window.supabase.createClient(
    window.DARKVEILUM_SUPABASE_URL,
    window.DARKVEILUM_SUPABASE_ANON_KEY
  );

  const { data: products, error } = await db
    .from('products')
    .select('id,name,slug,description,price_mad,featured,product_images(image_url,alt_text,sort_order)')
    .eq('active', true)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Could not load DARKVEILUM products:', error.message);
    return;
  }

  // Replace #product-grid with the ID of your existing product grid.
  const grid = document.querySelector('#product-grid');
  if (!grid) return;

  grid.innerHTML = products.map(product => {
    const firstImage = (product.product_images || []).sort((a,b) => a.sort_order-b.sort_order)[0];
    const image = firstImage?.image_url || 'images/product-placeholder.jpg';
    const safe = value => String(value ?? '').replace(/[&<>"']/g, c =>
      ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    return `<article class="product-card">
      <img src="${safe(image)}" alt="${safe(firstImage?.alt_text || product.name)}" loading="lazy">
      <h3>${safe(product.name)}</h3>
      <p>${safe(product.description || '')}</p>
      <strong>${Number(product.price_mad).toFixed(2)} DH</strong>
    </article>`;
  }).join('');
})();
