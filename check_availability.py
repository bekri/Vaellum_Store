import os
import requests
import json
from dotenv import load_dotenv

load_dotenv()

API_KEY = os.getenv("FAZERCARDS_API_KEY")
BASE_URL = "https://api.fazercards.com/api/v1"
HEADERS = {"X-API-Key": API_KEY, "Content-Type": "application/json"}

def search_game(query):
    print(f"🔍 Searching FazerCards for: '{query}'...\n")
    
    found_keys = []
    found_gifts = []

    # 1. Check Game Keys
    try:
        print("--- Checking Game Keys Database ---")
        r = requests.get(f"{BASE_URL}/gamekeys", headers=HEADERS)
        data = r.json()
        games = data.get("games", [])
        
        for g in games:
            if query.lower() in g.get("name", "").lower():
                found_keys.append(g)
                print(f"✅ FOUND KEY: {g['name']} (ID: {g['game_id']})")
                
        if not found_keys:
            print("❌ No Game Keys found.")
            
    except Exception as e:
        print(f"Error checking keys: {e}")

    # 2. Check Steam Gifts
    try:
        print("\n--- Checking Steam Gifts Database ---")
        # Note: Steam Gifts usually search by AppID, but we'll try to find it in the cached list
        r = requests.get(f"{BASE_URL}/steamgifts/games", headers=HEADERS)
        data = r.json()
        games = data.get("games", [])
        
        for g in games:
            if query.lower() in g.get("name", "").lower():
                found_gifts.append(g)
                print(f"✅ FOUND GIFT: {g['name']} (AppID: {g['appid']})")

        if not found_gifts:
            print("❌ No Steam Gifts found.")

    except Exception as e:
        print(f"Error checking gifts: {e}")

    return found_keys, found_gifts

if __name__ == "__main__":
    search_game("Crimson Desert")
