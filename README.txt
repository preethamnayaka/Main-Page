
VGHUB - Deployable demo (Frontend + Backend with Stripe test support)

What's included:
- backend/server.js : Express server providing /api/games and /create-checkout-session
- backend/package.json : backend dependencies
- frontend/index.html : Single-file React app (CDN) + cart + promo input + checkout
- frontend/success.html, cancel.html : Stripe redirect pages

Quick local run:
1. Install backend deps:
   cd backend
   npm install

2. Set environment variables:
   - STRIPE_SECRET_KEY : Your Stripe secret key (test) e.g. sk_test_...
   - DOMAIN : Your public domain (e.g. https://your-site.vercel.app) or http://localhost:4000 for local testing

   Example (Linux/macOS):
     export STRIPE_SECRET_KEY=sk_test_...
     export DOMAIN=http://localhost:4000

3. Start server:
   node server.js

4. Open http://localhost:4000 in your browser.

Deploying online (Vercel / Render / Heroku):
- This project is a single Node app that serves the frontend.
- On Render: create a Web Service, connect to the repository or upload the ZIP, set the STRIPE_SECRET_KEY and DOMAIN environment variables in the Render dashboard, then deploy.
- On Vercel: Vercel prefers separate frontend/backends for serverless functions; easiest is to use Render for Node server or Heroku.

Stripe testing notes:
- Use Stripe test secret key to enable actual Checkout pages (will redirect to Stripe).
- Use test card numbers from Stripe docs (e.g., 4242 4242 4242 4242).
- Promo code DISCO is implemented as a free order (skips Stripe and marks order free).

Security:
- This demo stores games in-memory. For production, use a database and secure file hosting.
- Never commit real secret keys to public repos.

