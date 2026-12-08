# Setup DARKVEILUM for free

## 1. Create the Supabase project
1. Go to https://supabase.com/ and create a free account.
2. Create a project named `DARKVEILUM`.
3. Save the database password securely.
4. In **Project Settings → API**, copy the **Project URL** and **publishable/anon key**.
   - Use only the publishable/anon key in browser code.
   - Never use the `service_role` key in GitHub or frontend files.

## 2. Create the database
1. Open **SQL Editor** in Supabase.
2. Open `supabase/schema.sql` from this package.
3. Paste the full SQL and run it.
4. The script creates categories, products, product images, customers, orders, order items, admin users, RLS policies, and a `product-images` storage bucket.

## 3. Create your admin login
1. In Supabase, open **Authentication → Users → Add user**.
2. Create your own admin email and a strong password.
3. Copy the new user's UUID.
4. In SQL Editor, run this, replacing the UUID:

```sql
insert into public.admin_users (user_id)
values ('PASTE-YOUR-AUTH-USER-UUID-HERE');
```

Only users listed in `admin_users` can use the admin data policies.

## 4. Configure the admin panel
1. The included `supabase-config.js` is already filled with the Project URL and publishable key you supplied.
2. Keep `supabase-config.js` beside `admin.html`, `admin.css`, and `admin.js`.
3. Upload these files to your GitHub repository.
4. Open `admin.html` through your GitHub Pages URL, for example:
   `https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/admin.html`

## 5. Connect your storefront
Use the example in `storefront-example.js` as a guide. Add the Supabase client library and your public project configuration to your existing storefront. Do not replace your existing website files blindly; integrate the product-loading code into your current shop page.

## 6. Product images
The SQL creates a public `product-images` bucket. Admin users can upload images through the dashboard. The dashboard stores image URLs in `product_images`.

## Current starter limitations
- The admin panel supports sign-in, product creation, product listing, and product deletion.
- Category management and order/customer tables are created in the database, but a complete checkout/payment workflow is not included.
- Do not collect card details yourself. Use a reputable payment provider if you later add online payments.
- For secure customer order creation, add a server-side Edge Function or trusted backend. Do not make order/customer tables publicly writable.
- Supabase free-plan quotas and inactivity/pause rules can change; check the current pricing page.
