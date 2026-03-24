export interface Product {
  id: string;
  productId: string; // FazerCards product ID (e.g., "steam_10_usd", "doom_eternal_cis_steam_key_523")
  title: string;
  description: string;
  price: number;
  currency: 'USD' | 'EUR';
  category: string;
  imageUrl: string;
  rating: number;
  reviewsCount: number;
  isTrending?: boolean;
  oldPrice?: number;
  discount?: number;
  platform: 'Steam' | 'PlayStation' | 'Xbox' | 'Nintendo' | 'PC' | 'Multi';
  region: string; // e.g., 'Global', 'CIS', 'ROW', 'EU', 'US'
  productType: 'game_key' | 'gift_card' | 'topup'; // determines which order endpoint to use
  stock?: number;
  faceValue?: number; // for gift cards (e.g., 10 for a $10 Steam card)
  gameId?: string; // FazerCards game_id for looking up products
  regions?: Array<{
    region: string;
    price: number;
    packageId?: number; // for Steam gifts
    oldPrice?: number;
    discount?: number;
  }>;
  customFields?: Record<string, string>;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface User {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
}
