# Butter & Banana

A bakery web app where customers order fresh baked goods, and the owner runs the menu, orders and messages from her own admin area.

**Live site:** https://butter-banana-react.vercel.app

I built this App for my friend that started their own bakery business to help them run their business from a nice all in one full-stack application that would not only allow customers to order but them to manage the necessary facets of their company.

## Features

**Customers**
- Browse the menu by category, with live stock
- Create an account, and save favorites and a cart that's still there next time
- Check out with delivery details, then follow the order's status
- Reorder a past order, or send the bakery a message

**Bakery owner (admin)**
- Add, edit and remove treats, including prices, stock and photos
- Choose the Baker's Pick
- Update order status, and choose what happens to the stock when an order is cancelled
- Read and track customer messages
- Edit the About page

## Built with

- React 19 and TypeScript, with Vite
- React Router
- Tailwind CSS
- Supabase: Postgres database, accounts and photo storage
- Vercel for hosting

## How it works

- **Two people can't buy the last treat.** Orders are placed by a database function that checks and subtracts the stock in one step. If anything is sold out, nothing is saved.
- **Prices come from the database.** The browser only sends treat IDs and quantities, so a customer can't change what they pay.
- **The database enforces the rules.** Row Level Security lets customers see only their own orders, cart and favorites, and lets only admins change the menu. Hiding the admin pages isn't what protects them.
- **A cancelled order can't return its stock twice.** The database checks the order's current status first, so a double click or a second admin can't repeat it.

See [API.md](API.md) for every endpoint, what it receives and what it returns.

## Run it yourself

You need Node.js and a free Supabase project.

1. Install the packages:
   ```bash
   npm install
   ```
2. In Supabase, create a **public** Storage bucket named `treat-images`.
3. In the Supabase SQL Editor, run the files in the `supabase` folder in this order:
   `schema.sql`, `seed.sql`, `place_order.sql`, `admin.sql`, `about.sql`, `contact_info.sql`, `order_status.sql`, `messages.sql`
4. Copy `.env.example` to `.env.local` and fill in your project's URL and publishable key. Never use the secret key here.
5. Start the app:
   ```bash
   npm run dev
   ```
6. To use the admin area, sign up in the app, then set your `role` to `admin` in the `profiles` table.

## What I learned

The hardest part has been the scale and understanding what needs to be added for everything to function properly, connecting it to vercel and supabase to handle the front and back-ends. I am most proud of seeing it develop, change and being able to test it and see the things I have implemented function properly as expected.

## What's next

- Forgot password
- Guest checkout
- Online payment
