// backend/server.js
// Simple Express server that serves API, sample games, and handles Stripe Checkout session creation.
// Configure with environment variables:
// STRIPE_SECRET_KEY - your Stripe secret key (test key starting with sk_test_...)
// DOMAIN - your deployed domain (e.g. https://your-site.vercel.app) used for success/cancel URLs
// PORT - optional

const express = require('express');
const cors = require('cors');
const path = require('path');
const Stripe = require('stripe');

const app = express();
app.use(cors());
app.use(express.json());

// Sample in-memory games catalogue (id, title, price in USD)
const games = [
  { id: 1, title: "Retro Pack", desc: "Pixel shaders + nostalgic UI", price: 9.49 },
  { id: 2, title: "Infinite Ammo Mod", desc: "Gives infinite ammo for selected titles", price: 4.99 },
  { id: 3, title: "Soundtrack DLC", desc: "Official OST", price: 2.99 }
];

app.get('/api/games', (req, res) => {
  res.json(games);
});

// Create checkout session
app.post('/create-checkout-session', async (req, res) => {
  try {
    const { cart, promo } = req.body;
    // promo: string, cart: array of {id, qty}
    const DISCO = (promo || '').toUpperCase() === 'DISCO';

    // If promo code DISCO -> treat as free (no Stripe)
    if (DISCO) {
      return res.json({ free: true, message: 'Promo DISCO applied — order is free in demo.' });
    }

    const stripeKey = process.env.STRIPE_SECRET_KEY;
    const domain = process.env.DOMAIN || `http://localhost:4000`;
    if (!stripeKey) return res.status(500).json({ error: 'Stripe secret key not configured on server (STRIPE_SECRET_KEY).' });

    const stripe = Stripe(stripeKey);

    const line_items = (cart || []).map(item => {
      const g = games.find(x => x.id === item.id);
      const qty = item.qty && item.qty > 0 ? item.qty : 1;
      if (!g) return null;
      return {
        price_data: {
          currency: 'usd',
          product_data: { name: g.title, description: g.desc },
          unit_amount: Math.round(g.price * 100)
        },
        quantity: qty
      };
    }).filter(Boolean);

    if (line_items.length === 0) return res.status(400).json({ error: 'Cart empty or invalid.' });

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items,
      mode: 'payment',
      success_url: `${domain}/success.html?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${domain}/cancel.html`
    });

    res.json({ url: session.url });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Serve static frontend build if exists
const buildDir = path.join(__dirname, '..', 'frontend', 'build');
if (require('fs').existsSync(buildDir)) {
  app.use(express.static(buildDir));
  app.get('*', (req, res) => {
    res.sendFile(path.join(buildDir, 'index.html'));
  });
} else {
  app.get('/', (req, res) => {
    res.send('VGHUB backend running. Frontend not built yet. Run the build step and restart server.');
  });
}

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log('Server listening on port', PORT));