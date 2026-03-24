import express from 'express';
import axios from 'axios';
import cors from 'cors';
import dotenv from 'dotenv';
import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3002;
const FAZER_BASE = 'https://api.fazercards.com/api/v1';
const FAZER_KEY = process.env.FAZERCARDS_API_KEY;

if (!FAZER_KEY) {
  console.error('FATAL: FAZERCARDS_API_KEY is not set in .env');
  process.exit(1);
}

const fazerHeaders = {
  'X-API-Key': FAZER_KEY,
  'Content-Type': 'application/json',
  'Accept': 'application/json',
};

// ─── In-memory cache & Request Coalescing ──────────────────────────
let cache = {};
let fetchPromises = {};
const CACHE_TTL = 15 * 60 * 1000; // 15 minutes

function getCached(key) {
  const entry = cache[key];
  if (entry && Date.now() - entry.ts < CACHE_TTL) return entry.data;
  return null;
}
function setCache(key, data) {
  cache[key] = { data, ts: Date.now() };
}

// Helper to prevent simultaneous identical requests from triggering rate limits
function getWithCoalescence(key, url, params = {}, customTimeout = 15000) {
  const cached = getCached(key);
  if (cached) return Promise.resolve(cached);

  if (!fetchPromises[key]) {
    fetchPromises[key] = axios.get(url, { headers: fazerHeaders, params, timeout: customTimeout })
      .then(resp => {
        setCache(key, resp.data);
        delete fetchPromises[key];
        return resp.data;
      })
      .catch(err => {
        delete fetchPromises[key];
        throw err;
      });
  }
  return fetchPromises[key];
}

// ─── Games (for top-ups / featured) ────────────────────────────────
app.get('/api/fazer/games', async (req, res) => {
  try {
    const data = await getWithCoalescence('games', `${FAZER_BASE}/games`);
    res.json(data);
  } catch (err) {
    console.error('GET /games error:', err.response?.status, err.response?.data || err.message);
    res.status(err.response?.status || 500).json({ error: 'Failed to fetch games' });
  }
});

// ─── Game Keys — categories ────────────────────────────────────────
app.get('/api/fazer/gamekeys', async (req, res) => {
  try {
    const data = await getWithCoalescence('gamekeys', `${FAZER_BASE}/gamekeys`);
    res.json(data);
  } catch (err) {
    console.error('GET /gamekeys error:', err.response?.status, err.response?.data || err.message);
    res.status(err.response?.status || 500).json({ error: 'Failed to fetch game keys' });
  }
});

// ─── Game Keys — products for a specific game ──────────────────────
app.post('/api/fazer/gamekeys/products', async (req, res) => {
  try {
    const resp = await axios.post(`${FAZER_BASE}/gamekeys/products`, req.body, { headers: fazerHeaders, timeout: 15000 });
    res.json(resp.data);
  } catch (err) {
    console.error('POST /gamekeys/products error:', err.response?.status, err.response?.data || err.message);
    res.status(err.response?.status || 500).json({ error: 'Failed to fetch game key products' });
  }
});

// ─── Game Keys — region restriction check ──────────────────────────
app.post('/api/fazer/gamekeys/region-restriction', async (req, res) => {
  try {
    const resp = await axios.post(`${FAZER_BASE}/gamekeys/region-restriction`, req.body, { headers: fazerHeaders, timeout: 15000 });
    res.json(resp.data);
  } catch (err) {
    console.error('POST /gamekeys/region-restriction error:', err.response?.status, err.response?.data || err.message);
    res.status(err.response?.status || 500).json({ error: 'Failed to check region restriction' });
  }
});

// ─── Game Keys — place order ───────────────────────────────────────
app.post('/api/fazer/gamekeys/order', async (req, res) => {
  try {
    const resp = await axios.post(`${FAZER_BASE}/gamekeys/order`, req.body, { headers: fazerHeaders, timeout: 30000 });
    res.json(resp.data);
  } catch (err) {
    console.error('POST /gamekeys/order error:', err.response?.status, err.response?.data || err.message);
    res.status(err.response?.status || 500).json({ error: 'Failed to place game key order' });
  }
});

// ─── Gift Cards — list products ────────────────────────────────────
app.get('/api/fazer/giftcards/products', async (req, res) => {
  try {
    const category = req.query.category || '';
    const cacheKey = `giftcards_${category}`;
    const params = category ? { category } : {};
    
    // Gift cards API is absurdly slow (takes ~20s), so we use a 35s timeout
    const data = await getWithCoalescence(cacheKey, `${FAZER_BASE}/giftcards/products`, params, 35000);
    res.json(data);
  } catch (err) {
    console.error('GET /giftcards/products error:', err.response?.status, err.response?.data || err.message);
    res.status(err.response?.status || 500).json({ error: 'Failed to fetch gift card products' });
  }
});

// ─── Gift Cards — place order ──────────────────────────────────────
app.post('/api/fazer/giftcards/order', async (req, res) => {
  try {
    const resp = await axios.post(`${FAZER_BASE}/giftcards/order`, req.body, { headers: fazerHeaders, timeout: 30000 });
    res.json(resp.data);
  } catch (err) {
    console.error('POST /giftcards/order error:', err.response?.status, err.response?.data || err.message);
    res.status(err.response?.status || 500).json({ error: 'Failed to place gift card order' });
  }
});

// ─── Top-up — list products ────────────────────────────────────────
app.get('/api/fazer/topup/products', async (req, res) => {
  try {
    const gameId = req.query.game_id || '';
    const cacheKey = `topup_${gameId}`;
    const cached = getCached(cacheKey);
    if (cached) return res.json(cached);

    const resp = await axios.get(`${FAZER_BASE}/topup/products`, { headers: fazerHeaders, params: { game_id: gameId }, timeout: 15000 });
    setCache(cacheKey, resp.data);
    res.json(resp.data);
  } catch (err) {
    console.error('GET /topup/products error:', err.response?.status, err.response?.data || err.message);
    res.status(err.response?.status || 500).json({ error: 'Failed to fetch top-up products' });
  }
});

// ─── Top-up — place order ──────────────────────────────────────────
app.post('/api/fazer/topup/order', async (req, res) => {
  try {
    const resp = await axios.post(`${FAZER_BASE}/topup/order`, req.body, { headers: fazerHeaders, timeout: 30000 });
    res.json(resp.data);
  } catch (err) {
    console.error('POST /topup/order error:', err.response?.status, err.response?.data || err.message);
    res.status(err.response?.status || 500).json({ error: 'Failed to place top-up order' });
  }
});

// ─── Steam gifts — list games ──────────────────────────────────────
app.get('/api/fazer/steamgifts/games', async (req, res) => {
  try {
    const cached = getCached('steamgifts_games');
    if (cached) return res.json(cached);

    const resp = await axios.get(`${FAZER_BASE}/steamgifts/games`, { headers: fazerHeaders, params: req.query, timeout: 15000 });
    setCache('steamgifts_games', resp.data);
    res.json(resp.data);
  } catch (err) {
    console.error('GET /steamgifts/games error:', err.response?.status, err.response?.data || err.message);
    res.status(err.response?.status || 500).json({ error: 'Failed to fetch Steam giftable games' });
  }
});

// ─── Steam gifts — game editions/details ───────────────────────────
app.get('/api/fazer/steamgifts/games/:appid', async (req, res) => {
  try {
    const appid = req.params.appid;
    const cacheKey = `steamgifts_game_${appid}`;
    const cached = getCached(cacheKey);
    if (cached) return res.json(cached);

    const resp = await axios.get(`${FAZER_BASE}/steamgifts/games/${appid}`, { headers: fazerHeaders, timeout: 15000 });
    setCache(cacheKey, resp.data);
    res.json(resp.data);
  } catch (err) {
    console.error(`GET /steamgifts/games/${req.params.appid} error:`, err.response?.status, err.response?.data || err.message);
    res.status(err.response?.status || 500).json({ error: 'Failed to fetch Steam gift details' });
  }
});

// ─── Orders — get order status ─────────────────────────────────────
app.get('/api/fazer/orders/:orderId', async (req, res) => {
  try {
    const resp = await axios.get(`${FAZER_BASE}/orders/${req.params.orderId}`, { headers: fazerHeaders, timeout: 15000 });
    res.json(resp.data);
  } catch (err) {
    console.error('GET /orders/:id error:', err.response?.status, err.response?.data || err.message);
    res.status(err.response?.status || 500).json({ error: 'Failed to fetch order' });
  }
});

// ─── Account — check balance & connection ──────────────────────────
app.get('/api/fazer/me', async (req, res) => {
  try {
    const resp = await axios.get(`${FAZER_BASE}/me`, { headers: fazerHeaders, timeout: 10000 });
    res.json(resp.data);
  } catch (err) {
    console.error('GET /me error:', err.response?.status, err.response?.data || err.message);
    res.status(err.response?.status || 500).json({ error: 'Failed to fetch account info' });
  }
});

app.get('/api/fazer/balance', async (req, res) => {
  try {
    const resp = await axios.get(`${FAZER_BASE}/balance`, { headers: fazerHeaders, timeout: 10000 });
    res.json(resp.data);
  } catch (err) {
    console.error('GET /balance error:', err.response?.status, err.response?.data || err.message);
    res.status(err.response?.status || 500).json({ error: 'Failed to fetch balance' });
  }
});

// ─── Trending (served from trending_cache.json written by trending_check.py) ──
const TRENDING_CACHE_FILE = join(process.cwd(), 'trending_cache.json');
const TRENDING_CACHE_MAX_AGE = 6 * 60 * 60 * 1000; // 6 hours

app.get('/api/trending', (req, res) => {
  try {
    if (!existsSync(TRENDING_CACHE_FILE)) {
      return res.status(404).json({ error: 'Trending cache not found. Run trending_check.py first.' });
    }
    const raw = readFileSync(TRENDING_CACHE_FILE, 'utf-8');
    const cache = JSON.parse(raw);
    const age = Date.now() - (cache.fetchedAt * 1000);
    
    res.json({
      ...cache,
      stale: age > TRENDING_CACHE_MAX_AGE,
    });
  } catch (err) {
    console.error('GET /api/trending error:', err.message);
    res.status(500).json({ error: 'Failed to read trending cache' });
  }
});

// ─── Start ─────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`FazerCards Proxy Server running on http://localhost:${PORT}`);
});
