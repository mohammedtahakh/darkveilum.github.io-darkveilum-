# DARKVEILUM — Free database + admin starter

This starter connects a static GitHub Pages storefront to Supabase.

## Included
- `supabase/schema.sql`: tables, indexes, Row Level Security, admin permissions, and product image bucket
- `admin.html`, `admin.css`, `admin.js`: login-protected starter admin interface
- `supabase-config.example.js`: configuration template
- `storefront-example.js`: public product-loading example
- `SETUP.md`: setup instructions

## Important
This is a starter integration, not a deployed/activated database. You must create your own Supabase project and configure its keys. Never expose a `service_role` or secret key in browser JavaScript.

## Setup
See `SETUP.md`. Run the SQL in Supabase SQL Editor, create an admin user in Supabase Authentication, then add that user's UUID to `admin_users`.
