import axios from 'axios';
import { Product } from '../types';

const PROXY_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3002') + '/api/fazer';

const MARGIN = 1.10; // 10% margin

// ─── Frontend Persistent Cache ────────────────────────────────────────

const CACHE_TTL = 15 * 60 * 1000; // 15 minutes

function getSavedCache(key: string) {
  try {
    const item = localStorage.getItem(key);
    if (!item) return null;
    const parsed = JSON.parse(item);
    if (Date.now() - parsed.ts < CACHE_TTL) return parsed.data;
  } catch (e) {}
  return null;
}

function setSavedCache(key: string, data: any) {
  try {
    localStorage.setItem(key, JSON.stringify({ data, ts: Date.now() }));
  } catch (e) {}
}

async function cachedGet(url: string, params?: any) {
  const key = `fazer_GET_${url}_${JSON.stringify(params || {})}`;
  const saved = getSavedCache(key);
  if (saved) {
    // Silently update cache in background
    axios.get(url, { params }).then(r => setSavedCache(key, r.data)).catch(() => {});
    return saved;
  }
  const resp = await axios.get(url, { params });
  setSavedCache(key, resp.data);
  return resp.data;
}

async function cachedPost(url: string, body?: any) {
  const key = `fazer_POST_${url}_${JSON.stringify(body || {})}`;
  const saved = getSavedCache(key);
  if (saved) {
    // Silently update cache in background
    axios.post(url, body).then(r => setSavedCache(key, r.data)).catch(() => {});
    return saved;
  }
  const resp = await axios.post(url, body);
  setSavedCache(key, resp.data);
  return resp.data;
}

// ─── Mappers ───────────────────────────────────────────────────────

/** Map a FazerCards game key category entry to our Product interface */
const mapGameKeyCategory = (gk: any): Product => {
  const hash = Array.from(String(gk.game_id)).reduce((a, c) => a + c.charCodeAt(0), 0) || 100;
  return {
    id: gk.game_id,
    productId: gk.game_id,
    title: gk.name,
    description: `${gk.name} — digital game key.`,
    price: Number(gk.min_price || 0) * MARGIN,
    currency: 'USD',
    category: gk.type === 'steamkeys' ? 'Steam' : gk.type === 'xboxkeys' ? 'Xbox' : 'Games',
    imageUrl: gk.icon_url || (gk.appid ? `https://steamcdn-a.akamaihd.net/steam/apps/${gk.appid}/header.jpg` : 'https://images.igdb.com/igdb/image/upload/t_cover_big/nocover.png'),
    rating: 4.0 + ((hash % 10) / 10),
    reviewsCount: 50 + (hash % 500),
    isTrending: false,
    platform: gk.type === 'steamkeys' ? 'Steam' : gk.type === 'xboxkeys' ? 'Xbox' : 'PC',
    region: 'Global',
    productType: 'game_key',
    gameId: gk.game_id,
  };
};

/** Map a FazerCards game key product (from POST /gamekeys/products) */
const mapGameKeyProduct = (prod: any): Product => {
  const hash = Array.from(String(prod.product_id)).reduce((a, c) => a + c.charCodeAt(0), 0) || 100;
  return {
    id: prod.product_id,
    productId: prod.product_id,
    title: prod.display_name || prod.name,
    description: `${prod.display_name || prod.name} — digital game key.`,
    price: Number(prod.price || 0) * MARGIN,
    currency: (prod.currency as 'USD' | 'EUR') || 'USD',
    category: 'Games',
    imageUrl: prod.icon_url || (prod.appid ? `https://steamcdn-a.akamaihd.net/steam/apps/${prod.appid}/header.jpg` : 'https://images.igdb.com/igdb/image/upload/t_cover_big/nocover.png'),
    rating: 4.0 + ((hash % 10) / 10),
    reviewsCount: 50 + (hash % 500),
    isTrending: false,
    platform: 'PC',
    region: prod.region || 'Global',
    productType: 'game_key',
    stock: prod.in_stock,
    gameId: prod.game_id,
  };
};

/** Map a FazerCards gift card product */
const mapGiftCardProduct = (gc: any): Product => {
  const hash = Array.from(String(gc.id)).reduce((a, c) => a + c.charCodeAt(0), 0) || 100;
  const name = gc.display_name || gc.name;
  const platform = detectPlatform(name);
  return {
    id: gc.id,
    productId: gc.id,
    title: name,
    description: `${name} gift card — instant digital delivery.`,
    price: Number(gc.price || 0) * MARGIN,
    currency: (gc.face_currency as 'USD' | 'EUR') || 'USD',
    category: 'Gift Cards',
    imageUrl: gc.icon_url || 'https://images.igdb.com/igdb/image/upload/t_cover_big/nocover.png',
    rating: 4.5 + ((hash % 5) / 10),
    reviewsCount: 100 + (hash % 400),
    isTrending: false,
    platform,
    region: 'Global',
    productType: 'gift_card',
    stock: gc.stock,
    faceValue: gc.face_value,
    oldPrice: gc.face_value && gc.price < gc.face_value ? gc.face_value : undefined,
    discount: gc.face_value && gc.price < gc.face_value
      ? Math.floor(((gc.face_value - gc.price) / gc.face_value) * 100)
      : undefined,
  };
};

/** Map a FazerCards featured game (from GET /games) */
const mapFeaturedGame = (game: any): Product => {
  const hash = Array.from(String(game.id)).reduce((a, c) => a + c.charCodeAt(0), 0) || 100;
  const types = game.types || [];
  const productType: Product['productType'] = types.includes('gift_card') ? 'gift_card' : types.includes('topup') ? 'topup' : 'game_key';
  return {
    id: game.id,
    productId: game.id,
    title: game.name,
    description: `${game.name} — available on Vaellum.`,
    price: 0,
    currency: 'USD',
    category: types.join(', ') || 'Games',
    imageUrl: game.icon_url || (game.appid ? `https://steamcdn-a.akamaihd.net/steam/apps/${game.appid}/header.jpg` : 'https://images.igdb.com/igdb/image/upload/t_cover_big/nocover.png'),
    rating: 4.2 + ((hash % 8) / 10),
    reviewsCount: 80 + (hash % 600),
    isTrending: game.featured === true || game.is_featured === true,
    platform: 'PC',
    region: 'Global',
    productType,
    gameId: game.id,
  };
};

function detectPlatform(name: string): Product['platform'] {
  const n = name.toLowerCase();
  if (n.includes('steam')) return 'Steam';
  if (n.includes('xbox')) return 'Xbox';
  if (n.includes('playstation') || n.includes('psn') || n.includes('ps5') || n.includes('ps4')) return 'PlayStation';
  if (n.includes('nintendo') || n.includes('eshop')) return 'Nintendo';
  return 'PC';
}

/** Map a FazerCards Steam gift (from /steamgifts/games/:appid) */
const mapSteamGiftGame = (appid: number, data: any): Product => {
  const editions = data.game || [];
  const ed = editions[0] || {};
  const allRegions = ed.regions_info || [];
  
  // Default region: US or the first available
  const defaultReg = allRegions.find((r: any) => r.region === 'US') || allRegions[0] || {};
  
  return {
    id: `steam_gift_${appid}`,
    productId: String(ed.package_id || ''),
    title: ed.edition || 'Steam Gift',
    description: `Steam Digital Gift — ${ed.edition}. Requires Steam invite URL.`,
    price: (defaultReg.price || 0) * MARGIN,
    currency: 'USD',
    category: 'Steam',
    imageUrl: `https://steamcdn-a.akamaihd.net/steam/apps/${appid}/header.jpg`,
    rating: 4.8,
    reviewsCount: 1200,
    platform: 'Steam',
    region: defaultReg.region || 'Global',
    productType: 'topup',
    gameId: String(appid),
    regions: allRegions.map((r: any) => ({
      region: r.region,
      price: r.price * MARGIN,
      packageId: ed.package_id,
      oldPrice: r.price_original ? r.price_original * MARGIN : undefined,
      discount: r.discount
    }))
  };
};

// ─── Service ───────────────────────────────────────────────────────

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:3002');

export const fazerService = {
  /**
   * Get trending games from GET /api/trending.
   */
  getTrendingGames: async (section: 'top_sellers' | 'new_releases' = 'top_sellers'): Promise<Product[]> => {
    const cacheKey = `fazer_TRENDING_${section}`;
    
    try {
      // Fetch trending games from cache written by trending_check.py
      const resp = await cachedGet(`${API_BASE}/api/trending`);
      const trendingGames: Array<{ game_id: string; name: string; fazer_name: string; type: string }> = resp[section] || [];
      
      if (!trendingGames.length) {
        // If the cache for this specific section is empty, don't show anything (or use local fallback)
        return []; 
      }

      // Check for section-specific product cache to avoid re-fetching details 15+ times on every mount
      const savedProducts = getSavedCache(cacheKey);
      if (savedProducts) {
        // Silently refresh in background
        fazerService._fetchTrendingDetails(trendingGames, cacheKey).catch(() => {});
        return savedProducts;
      }

      return await fazerService._fetchTrendingDetails(trendingGames, cacheKey);
    } catch (error) {
      console.error(`Error fetching trending games (${section}):`, error);
      return []; // Return empty instead of shared fallback to avoid "same results" bug
    }
  },

  /** Helper to fetch product details for a list of trending game entries */
  _fetchTrendingDetails: async (trendingGames: any[], cacheKey: string): Promise<Product[]> => {
    const products: Product[] = [];
    await Promise.allSettled(
      trendingGames.map(async (tg) => {
        try {
          if (tg.type === 'steam_gift') {
            const appid = parseInt(tg.game_id);
            const giftResp = await cachedGet(`${PROXY_URL}/steamgifts/games/${appid}`);
            const editions = giftResp.game || [];
            if (editions.length > 0) {
              const ed = editions[0];
              const allRegions = ed.regions_info || [];
              const region = allRegions.find((r: any) => r.region === 'US') || allRegions.find((r: any) => r.region === 'GLOBAL') || allRegions[0];
              products.push({
                id: `steam_gift_${appid}`,
                productId: String(ed.package_id),
                title: tg.name,
                description: `${tg.name} — Steam Gift. Requires Steam invite URL.`,
                price: (region?.price || 0) * MARGIN,
                currency: 'USD',
                category: 'Steam',
                imageUrl: `https://steamcdn-a.akamaihd.net/steam/apps/${appid}/header.jpg`,
                rating: 4.5,
                reviewsCount: 1000,
                isTrending: true,
                platform: 'Steam',
                region: region?.region || 'Global',
                productType: 'topup',
                gameId: String(appid),
                regions: allRegions.map((r: any) => ({
                  region: r.region,
                  price: r.price * MARGIN,
                  packageId: ed.package_id,
                  oldPrice: r.price_original ? r.price_original * MARGIN : undefined,
                  discount: r.discount
                }))
              });
              return;
            }
          }

          const prodResp = await cachedPost(`${PROXY_URL}/gamekeys/products`, { game_id: tg.game_id });
          const prods = prodResp.products || [];
          if (prods.length > 0) {
            const sorted = prods
              .filter((p: any) => p.in_stock === null || p.in_stock > 0)
              .sort((a: any, b: any) => a.price - b.price);
            const best = sorted[0] || prods[0];
            products.push(mapGameKeyProduct({ ...best, _trendingName: tg.name }));
          } else {
            products.push(mapGameKeyCategory({ game_id: tg.game_id, name: tg.fazer_name, type: tg.type }));
          }
        } catch (e) {
          products.push(mapGameKeyCategory({ game_id: tg.game_id, name: tg.fazer_name, type: tg.type }));
        }
      })
    );

    // Preserve SteamDB order
    const ordered: Product[] = [];
    for (const tg of trendingGames) {
      const match = products.find(p => p.gameId === tg.game_id || p.id === tg.game_id || p.id === `steam_gift_${tg.game_id}`);
      if (match) ordered.push(match);
    }
    
    if (ordered.length > 0) setSavedCache(cacheKey, ordered);
    return ordered;
  },

  /**
   * Alias for getTrendingGames('top_sellers')
   */
  getFeaturedGames: async (): Promise<Product[]> => {
    return fazerService.getTrendingGames('top_sellers');
  },

  /**
   * Get all available games (for browsing).
   */
  getAllGames: async (): Promise<Product[]> => {
    try {
      const resp = await cachedGet(`${PROXY_URL}/games`);
      const games = resp.games || [];
      return games.map(mapFeaturedGame);
    } catch (error) {
      console.error('Error fetching all games:', error);
      return [];
    }
  },

  /**
   * Get game key categories from GET /gamekeys.
   * Used for the "Flash Deals" and "All Products" sections.
   */
  getGameKeys: async (): Promise<Product[]> => {
    try {
      const resp = await cachedGet(`${PROXY_URL}/gamekeys`);
      const games = resp.games || [];
      return games.map(mapGameKeyCategory);
    } catch (error) {
      console.error('Error fetching game keys:', error);
      return [];
    }
  },

  /**
   * Get products for a specific game key. 
   * Returns priced products with stock info.
   */
  getGameKeyProducts: async (gameId: string): Promise<Product[]> => {
    try {
      const resp = await cachedPost(`${PROXY_URL}/gamekeys/products`, { game_id: gameId });
      const products = resp.products || [];
      return products.map(mapGameKeyProduct);
    } catch (error) {
      console.error(`Error fetching products for game ${gameId}:`, error);
      return [];
    }
  },

  /**
   * Get gift card products. Falls back to finding gamekeys of the given type 
   * since the native giftcards API is empty for this account.
   */
  getGiftCards: async (category?: string): Promise<Product[]> => {
    try {
      // Fetch all gift cards without category filter (category param values are undocumented)
      // then filter client-side by matching product name
      const resp = await cachedGet(`${PROXY_URL}/giftcards/products`);
      const products: any[] = resp.products || [];
      const filtered = category
        ? products.filter(p => (p.display_name || p.name || '').toLowerCase().includes(category.toLowerCase()))
        : products;
      return filtered.map(mapGiftCardProduct);
    } catch (error) {
      console.error(`Error fetching gift cards (${category}):`, error);
      return [];
    }
  },

  /**
   * Get all products — aggregated from game keys (with prices) and gift cards.
   * Used for the "All Products" section.
   */
  getAllProducts: async (page: number = 1, limit: number = 12): Promise<Product[]> => {
    try {
      const [gkResp, gcResp] = await Promise.allSettled([
        cachedGet(`${PROXY_URL}/gamekeys`),
        cachedGet(`${PROXY_URL}/giftcards/products`)
      ]);

      let allProducts: Product[] = [];

      if (gkResp.status === 'fulfilled' && gkResp.value && gkResp.value.games) {
        const gameCategories = (gkResp.value.games || []).slice(0, 50).map(mapGameKeyCategory);
        allProducts.push(...gameCategories);
      }

      if (gcResp.status === 'fulfilled' && gcResp.value && gcResp.value.products) {
        const giftCards = (gcResp.value.products || []).map(mapGiftCardProduct);
        allProducts.push(...giftCards);
      }

      // Gift cards - Since giftcards API is empty, we don't try to merge it here
      // Deduplicate by id
      const seen = new Set<string>();
      allProducts = allProducts.filter(p => {
        if (seen.has(p.id)) return false;
        seen.add(p.id);
        return true;
      });

      // Paginate
      const start = (page - 1) * limit;
      return allProducts.slice(start, start + limit);
    } catch (error) {
      console.error('Error fetching all products:', error);
      return [];
    }
  },

  /**
   * Get a single product by its ID.
   * Tries Steam Gifts first, then Game Keys, then Gift Cards.
   */
  getProductById: async (id: string): Promise<Product | null> => {
    try {
      // 1. Try Steam Gifts first (id pattern is steam_gift_APPID)
      if (id.startsWith('steam_gift_')) {
        const appid = parseInt(id.replace('steam_gift_', ''));
        const resp = await cachedGet(`${PROXY_URL}/steamgifts/games/${appid}`);
        if (resp && resp.game) return mapSteamGiftGame(appid, resp);
      }

      // 2. Try gift cards (flat list)
      const gcResp = await cachedGet(`${PROXY_URL}/giftcards/products`);
      const giftCards = gcResp.products || [];
      const gc = giftCards.find((p: any) => p.id === id);
      if (gc) return mapGiftCardProduct(gc);

      // 3. Try game keys — search through categories
      const gkResp = await cachedGet(`${PROXY_URL}/gamekeys`);
      const games = gkResp.games || [];
      const gameMatch = games.find((g: any) => g.game_id === id);
      if (gameMatch) {
        const prodResp = await cachedPost(`${PROXY_URL}/gamekeys/products`, { game_id: id });
        const products = prodResp.products || [];
        if (products.length > 0) {
          const best = products.sort((a: any, b: any) => a.price - b.price)[0];
          const mapped = mapGameKeyProduct(best);
          // Aggregate all products into regions array
          mapped.regions = products.map((p: any) => ({
            region: p.region || 'Global',
            price: p.price * MARGIN,
          }));
          return mapped;
        }
        return mapGameKeyCategory(gameMatch);
      }

      // 4. Check if id is a product_id within a game
      for (const game of games.slice(0, 50)) {
        try {
          const prodResp = await cachedPost(`${PROXY_URL}/gamekeys/products`, { game_id: game.game_id });
          const products = prodResp.products || [];
          const match = products.find((p: any) => p.product_id === id);
          if (match) return mapGameKeyProduct(match);
        } catch { continue; }
      }

      return null;
    } catch (error) {
      console.error(`Error fetching product ${id}:`, error);
      return null;
    }
  },

  /**
   * Place a game key order.
   */
  placeGameKeyOrder: async (productId: string, quantity: number = 1): Promise<any> => {
    const resp = await axios.post(`${PROXY_URL}/gamekeys/order`, { product_id: productId, quantity });
    return resp.data;
  },

  /**
   * Place a gift card order.
   */
  placeGiftCardOrder: async (productId: string, quantity: number = 1): Promise<any> => {
    const resp = await axios.post(`${PROXY_URL}/giftcards/order`, { product_id: productId, quantity });
    return resp.data;
  },

  /**
   * Get order status by order ID.
   */
  getOrder: async (orderId: string): Promise<any> => {
    const resp = await axios.get(`${PROXY_URL}/orders/${orderId}`);
    return resp.data;
  },
};
