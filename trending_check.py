import os
import re
import json
import time
import requests
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configuration
FAZERCARDS_API_KEY = os.getenv("FAZERCARDS_API_KEY")
FAZERCARDS_BASE    = "https://api.fazercards.com/api/v1"
STEAM_STORE_URL    = "https://store.steampowered.com/api/featuredcategories/?cc=US&l=english"
CACHE_FILE         = "trending_cache.json"

HEADERS_FAZER = {
    "X-API-Key": FAZERCARDS_API_KEY,
    "Content-Type": "application/json",
}

# ── Helper: Clean Names for Better Matching ────────────────

def clean_name(name):
    """Removes symbols like ®, ™, © and extra spaces for matching."""
    if not name: return ""
    name = re.sub(r'[®™©]', '', name)
    return " ".join(name.lower().split())

# ── Step 1: Fetch and De-duplicate Steam Trends ─────────────

def get_steam_market_trends():
    print("📡 Fetching real-time Steam market trends (Global/English)...")
    try:
        resp = requests.get(STEAM_STORE_URL, timeout=15)
        resp.raise_for_status()
        data = resp.json()

        def filter_unique(game_list):
            seen_ids = set()
            unique = []
            for g in game_list:
                gid = g.get('id')
                if gid and gid not in seen_ids:
                    unique.append({
                        "id": int(gid),
                        "name": g.get('name', 'Unknown'),
                        "price": g.get('final_price', 0) / 100,
                        "currency": g.get('currency', 'USD')
                    })
                    seen_ids.add(gid)
            return unique

        top = filter_unique(data.get('top_sellers', {}).get('items', []))
        new = filter_unique(data.get('new_releases', {}).get('items', []))
        
        return top, new
    except Exception as e:
        print(f"❌ Error fetching Steam trends: {e}")
        return [], []

# ── Step 2: Fetch FazerCards Inventory ─────────────────────

def fetch_fazer_inventory():
    print("📦 Syncing FazerCards inventory...")
    
    endpoints = {
        "Steam Gifts": ("/steamgifts/games", "steam_gift"),
        "Game Keys": ("/gamekeys", "game_key"),
        "Gift Cards": ("/giftcards/products", "gift_card")
    }
    
    # map to store: { appid_or_clean_name: { game_id, name, type } }
    inventory_map = {"ids": {}, "names": {}}

    for label, (ep, p_type) in endpoints.items():
        try:
            r = requests.get(f"{FAZERCARDS_BASE}{ep}", headers=HEADERS_FAZER, timeout=20)
            if r.status_code == 200:
                data = r.json()
                items = data.get("games", []) or data.get("items", []) or data.get("products", [])
                
                for item in items:
                    name = item.get("name", "")
                    
                    # BLOCK RU/CIS: Skip if name contains Russian region markers
                    if any(x in name.upper() for x in [" RU ", " RU/", "/RU", " CIS", "RUSSIA"]):
                        continue

                    # Determine Fazer game_id
                    # Steam gifts use appid as id, Game Keys use game_id, Gift Cards use id
                    f_id = item.get("game_id") or item.get("appid") or item.get("id")
                    
                    if not f_id: continue

                    entry = {
                        "game_id": str(f_id),
                        "name": name,
                        "fazer_name": name,
                        "type": item.get("type") or p_type
                    }

                    # Sync by AppID
                    appid = item.get("appid")
                    if appid and str(appid).isdigit():
                        inventory_map["ids"][int(appid)] = entry
                    
                    # Sync by Clean Name
                    c_name = clean_name(name)
                    if c_name:
                        inventory_map["names"][c_name] = entry
                        
        except Exception as e:
            print(f"  ⚠️ Warning: Could not sync {label}: {e}")
            
    return inventory_map

# ── Step 3: Match and Collect ──────────────────────────────

def get_matches(steam_list, inventory):
    matched_games = []
    for game in steam_list:
        name_for_match = clean_name(game['name'])
        
        # Match by ID or Clean Name
        f_entry = inventory['ids'].get(game['id']) or inventory['names'].get(name_for_match)
        
        if f_entry:
            # Create a combined entry for the frontend
            matched_games.append({
                "game_id": f_entry["game_id"],
                "name": game["name"],
                "fazer_name": f_entry["name"],
                "type": f_entry["type"]
            })
    
    return matched_games

# ── Execution ──────────────────────────────────────────────

if __name__ == "__main__":
    if not FAZERCARDS_API_KEY:
        print("❌ Error: FAZERCARDS_API_KEY not found in .env file!")
        exit(1)

    # 1. Get Steam Trends
    top_sellers_steam, new_releases_steam = get_steam_market_trends()

    # 2. Get Fazer Inventory
    my_stock = fetch_fazer_inventory()

    # 3. Match
    top_sellers_matched = get_matches(top_sellers_steam[:30], my_stock)
    
    # Exclude games already in top sellers from new releases for variety
    top_ids = {g["game_id"] for g in top_sellers_matched}
    new_releases_potential = [g for g in new_releases_steam[:30] if str(g["id"]) not in top_ids]
    new_releases_matched = get_matches(new_releases_potential, my_stock)

    # 4. Save to Cache
    cache_data = {
        "fetchedAt": int(time.time()),
        "top_sellers": top_sellers_matched,
        "new_releases": new_releases_matched,
        # Backward compatibility for old "games" key if needed
        "games": top_sellers_matched 
    }

    try:
        with open(CACHE_FILE, "w", encoding="utf-8") as f:
            json.dump(cache_data, f, indent=2)
        print(f"✅ Saved results to {CACHE_FILE}")
        print(f"   🔥 Top Sellers: {len(top_sellers_matched)} matched")
        print(f"   🚀 New Releases: {len(new_releases_matched)} matched")
    except Exception as e:
        print(f"❌ Error saving cache: {e}")