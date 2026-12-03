# Deqa & Etqan Store

React + TypeScript + Vite + Tailwind on Supabase (project `tlwsvehfvqxnghksgyua`).

## Run
    cp .env.example .env.local   # public URL + publishable key only
    npm install && npm run dev

## First administrator
Register at /register, confirm the email, then run `supabase/first-admin.sql` in the Supabase SQL editor.
There is no public admin signup and roles cannot be changed from the client (RLS has no write policy on `user_roles`).

## Status
See the project conversation for what is built and tested. Payment gateway, email and WhatsApp-API integrations need external credentials.
