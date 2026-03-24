Catalog

Catalog of games and categories aggregated from providers
GET
/games
Get aggregated games list
Parameters

No parameters
Responses
Code	Description	Links
200	

Games
Media type
Controls Accept header.

{
  "games": [
    {
      "id": "string",
      "name": "string",
      "icon_url": "string",
      "types": [
        "string"
      ],
      "is_featured": true
    }
  ]
}


Top-up

Mobile game top-ups (PUBG, Free Fire, etc.)
GET
/topup/products
Get top-up products by game
Parameters
Name	Description
game_id
string
(query)
	
Responses
Code	Description	Links
200	

Top-up products
Media type
Controls Accept header.

{
  "products": [
    {
      "id": "string",
      "game_id": "string",
      "name": "string",
      "display_name": "string",
      "region": "string",
      "currency": "string",
      "price": 0,
      "min_quantity": 0,
      "max_quantity": 0,
      "fields": [
        {
          "name": "string",
          "label": "string",
          "required": true,
          "type": "string",
          "options": [
            "string"
          ]
        }
      ]
    }
  ]
}

	No links
POST
/topup/order
Create top-up order
Parameters

No parameters
Request body

{
  "product_id": "string",
  "quantity": 0,
  "game_fields": {}
}

Responses
Code	Description	Links
201	

Order created
Media type
Controls Accept header.

{
  "id": "string",
  "type": "topup",
  "product_id": "string",
  "status": "created",
  "amount_charged": 0,
  "currency": "string",
  "payload": {},
  "created_at": "2026-03-24T08:03:19.935Z",
  "updated_at": "2026-03-24T08:03:19.935Z"
}

	

GiftCards

Gift cards and internal codes
GET
/giftcards/products
Get gift card & code products
Parameters
Name	Description
category
string
(query)
	
Responses
Code	Description	Links
200	

Gift card products
Media type
Controls Accept header.

{
  "products": [
    {
      "id": "string",
      "name": "string",
      "display_name": "string",
      "face_value": 0,
      "face_currency": "string",
      "price": 0,
      "stock": 0
    }
  ]
}

	No links
POST
/giftcards/order
Create gift card order
Parameters

No parameters
Request body

{
  "product_id": "string",
  "quantity": 0
}

Responses
Code	Description	Links
201	

Gift card order
Media type
Controls Accept header.

{
  "id": "string",
  "type": "topup",
  "product_id": "string",
  "status": "created",
  "amount_charged": 0,
  "currency": "string",
  "payload": {},
  "created_at": "2026-03-24T08:03:49.239Z",
  "updated_at": "2026-03-24T08:03:49.239Z"
}


GameKeys

Game keys (Steam/Xbox/other/gift cards)
GET
/gamekeys
List added game key categories (steam/xbox/other; gift cards excluded)
Parameters

No parameters
Responses
Code	Description	Links
200	

OK
Media type
Controls Accept header.

{
  "games": [
    {
      "game_id": "doom_eternal_cis_steam_key",
      "name": "DOOM Eternal (CIS) Steam Key",
      "type": "steamkeys"
    }
  ]
}

	No links
POST
/gamekeys/region-restriction
Get region restrictions for a game
Parameters

No parameters
Request body

{
  "game_id": "doom_eternal_cis_steam_key"
}

Responses
Code	Description	Links
200	

OK
Media type
Controls Accept header.

{
  "region_type": "string",
  "has_availability": true,
  "available": [
    {
      "code": "string",
      "name": "string"
    }
  ],
  "regional_only": true,
  "code": "string",
  "name": "string",
  "message": "string"
}

	No links
400	

game_id required
Media type

{
  "error": "string"
}

	No links
POST
/gamekeys/products
Products by game_id
Parameters

No parameters
Request body

{
  "game_id": "doom_eternal_cis_steam_key"
}

Responses
Code	Description	Links
200	

OK
Media type
Controls Accept header.

{
  "products": [
    {
      "product_id": "doom_eternal_cis_steam_key_523",
      "game_id": "string",
      "name": "DOOM Eternal",
      "display_name": "string",
      "price": 5.4292,
      "currency": "USD",
      "in_stock": 0
    }
  ]
}

	No links
400	

game_id required
Media type

{
  "error": "string"
}

	No links
POST
/gamekeys/order
Create game key order
Parameters

No parameters
Request body

{
  "product_id": "string",
  "quantity": 1
}

Responses
Code	Description	Links
201	

Game key order
Media type
Controls Accept header.

{
  "id": "string",
  "type": "topup",
  "product_id": "string",
  "status": "created",
  "amount_charged": 0,
  "currency": "string",
  "payload": {},
  "created_at": "2026-03-24T08:04:15.313Z",
  "updated_at": "2026-03-24T08:04:15.313Z"
}

SteamTopup

Steam wallet refills
POST
/steamtopup/check-login
Check Steam login
Parameters

No parameters
Request body

{
  "username": "string"
}

Responses
Code	Description	Links
200	

Can refill result
Media type
Controls Accept header.

{
  "can_refill": true
}

	No links
GET
/steamtopup/rates
Get Steam exchange rates
Parameters
Name	Description
currency
string
(query)
	

Optional currency (code or numeric) to fetch a single rate, e.g. RUB, UAH, KZT or 5/18/37
Responses
Code	Description	Links
200	

Rates
Media type
Controls Accept header.

{
  "rates": [
    {
      "currency": "string",
      "rate": 0
    }
  ]
}

	No links
POST
/steamtopup/order
Create Steam balance top-up order
Parameters

No parameters
Request body

{
  "username": "string",
  "amount_usd": 0
}

Responses
Code	Description	Links
201	

Steam top-up order
Media type
Controls Accept header.

{
  "id": "string",
  "type": "topup",
  "product_id": "string",
  "status": "created",
  "amount_charged": 0,
  "currency": "string",
  "payload": {},
  "created_at": "2026-03-24T08:04:38.538Z",
  "updated_at": "2026-03-24T08:04:38.538Z"
}



SteamGifts

Steam giftable games
GET
/steamgifts/games
Get Steam gift games (cached, rate-limited)

Returns cached list of Steam giftable games (sources merged, deduped by appid). Rate limited: no more than 1 request per 60 seconds per API key; response is capped to avoid huge payloads.
Parameters
Name	Description
limit
integer
(query)
	

Optional max games to return (if omitted, returns full cached list; cannot exceed total size)
Responses
Code	Description	Links
200	

Games
Media type
Controls Accept header.

{
  "games": [
    {
      "appid": 0,
      "name": "string"
    }
  ],
  "note": "string",
  "meta": {
    "total": 0,
    "truncated": true
  }
}

	No links
GET
/steamgifts/games/{appid}
Get Steam gift game editions (merged)

Returns editions/packages for a game. Data merged from cache and providers; NS-derived packages are limited to RU/KZ/UA/CIS regions where available.
Parameters
Name	Description
appid *
integer
(path)
	
Responses
Code	Description	Links
200	

Editions
Media type
Controls Accept header.

{
  "game": [
    {
      "edition": "string",
      "package_id": 0,
      "regions_info": [
        {
          "region": "string",
          "price": 0,
          "price_original": 0,
          "discount": 0
        }
      ]
    }
  ]
}

	No links
POST
/steamgifts/order
Create Steam gift order
Parameters

No parameters
Request body

{
  "appid": 0,
  "package_id": 0,
  "region": "string",
  "invite_url": "string"
}

Responses
Code	Description	Links
201	

Steam gift order
Media type
Controls Accept header.

{
  "id": "string",
  "type": "topup",
  "product_id": "string",
  "status": "created",
  "amount_charged": 0,
  "currency": "string",
  "payload": {},
  "created_at": "2026-03-24T08:05:11.628Z",
  "updated_at": "2026-03-24T08:05:11.628Z"
}


Telegram

Telegram Premium and Stars
GET
/telegram/premium
Get Telegram Premium offers
Parameters

No parameters
Responses
Code	Description	Links
200	

Premium info (placeholder)
Media type
Controls Accept header.

{
  "items": [
    {}
  ],
  "note": "string"
}

	No links
GET
/telegram/stars
Get Telegram Stars offers
Parameters

No parameters
Responses
Code	Description	Links
200	

Stars info (placeholder)
Media type
Controls Accept header.

{
  "items": [
    {}
  ],
  "note": "string"
}

	No links
POST
/telegram/premium/gift
Create Telegram Premium gift
Parameters

No parameters
Request body

{
  "username": "string",
  "months": 0
}

Responses
Code	Description	Links
201	

Premium gift created (placeholder)
Media type
Controls Accept header.

{
  "order_id": "string",
  "status": "string"
}

	No links
POST
/telegram/stars/buy
Buy Telegram Stars
Parameters

No parameters
Request body

{
  "username": "string",
  "amount": 0
}

Responses
Code	Description	Links
201	

Stars purchase created (placeholder)
Media type
Controls Accept header.

{
  "order_id": "string",
  "status": "string"
}


RobloxPacks

Roblox packs (Robux delivery)
GET
/roblox/packages/products
Get available Roblox packs (regular + backup)
Parameters

No parameters
Responses
Code	Description	Links
200	

Product list
Media type
Controls Accept header.

{
  "products": [
    {
      "id": "roblox_pack_80",
      "name": "80 Robux",
      "price": 0.9,
      "is_backup": true
    }
  ]
}

	No links
POST
/roblox/packages/buy
Create Roblox packs order
Parameters

No parameters
Request body

{
  "product_id": "roblox_pack_80",
  "is_backup": false,
  "login": "string",
  "password": "string",
  "backup_codes": [
    "string"
  ]
}

Responses
Code	Description	Links
201	

Order created
Media type
Controls Accept header.

{
  "id": "string",
  "type": "topup",
  "product_id": "string",
  "status": "created",
  "amount_charged": 0,
  "currency": "string",
  "payload": {},
  "created_at": "2026-03-24T08:05:48.455Z",
  "updated_at": "2026-03-24T08:05:48.455Z"
}

	No links
GET
/roblox/packages/chat/{chatId}
Get chat messages for an order
Parameters
Name	Description
chatId *
string
(path)
	
Responses
Code	Description	Links
200	

Chat messages
Media type
Controls Accept header.

{
  "messages": [
    {
      "id": "string",
      "content": "string",
      "sender": "user",
      "file_url": "string",
      "created_at": "2026-03-24T08:05:48.456Z"
    }
  ]
}

	No links
POST
/roblox/packages/chat/{chatId}/send
Send a message in order chat
Parameters
Name	Description
chatId *
string
(path)
	
Request body

{
  "content": "string"
}

Responses
Code	Description	Links
200	

Message sent
Media type
Controls Accept header.

{
  "id": "string",
  "content": "string",
  "sender": "user",
  "file_url": "string",
  "created_at": "2026-03-24T08:05:48.459Z"
}

	


Orders

Orders status and details
GET
/orders
Get user orders
Parameters

No parameters
Responses
Code	Description	Links
200	

Orders
Media type
Controls Accept header.

{
  "orders": [
    {
      "id": "string",
      "type": "topup",
      "product_id": "string",
      "status": "created",
      "amount_charged": 0,
      "currency": "string",
      "payload": {},
      "created_at": "2026-03-24T08:06:09.455Z",
      "updated_at": "2026-03-24T08:06:09.455Z"
    }
  ]
}

	No links
GET
/orders/{orderId}
Get order status
Parameters
Name	Description
orderId *
string
(path)
	
Responses
Code	Description	Links
200	

Order
Media type
Controls Accept header.

{
  "id": "string",
  "type": "topup",
  "product_id": "string",
  "status": "created",
  "amount_charged": 0,
  "currency": "string",
  "payload": {},
  "created_at": "2026-03-24T08:06:09.457Z",
  "updated_at": "2026-03-24T08:06:09.457Z"
}



Account

API client info, balance and transactions
GET
/me
Get current API user
Parameters

No parameters
Responses
Code	Description	Links
200	

User
Media type
Controls Accept header.

{
  "id": "string",
  "username": "string",
  "plan": "string",
  "api_key": "string",
  "email": "bronze"
}

	No links
GET
/balance
Get user balance
Parameters

No parameters
Responses
Code	Description	Links
200	

Balance
Media type
Controls Accept header.

{
  "currency": "string",
  "available": 0
}

	No links
GET
/transactions
Get user transactions
Parameters

No parameters
Responses
Code	Description	Links
200	

Transactions
Media type
Controls Accept header.

{
  "transactions": [
    {
      "id": "string",
      "type": "add_balance",
      "amount": 0,
      "balance_before": 0,
      "balance_after": 0,
      "status": "string",
      "description": "string",
      "created_at": "2026-03-24T08:06:29.749Z",
      "updated_at": "2026-03-24T08:06:29.749Z"
    }
  ]
}

	No links
GET
/transaction/{transactionId}
Get transaction status
Parameters
Name	Description
transactionId *
string
(path)
	
Responses
Code	Description	Links
200	

Transaction
Media type
Controls Accept header.

{
  "id": "string",
  "type": "add_balance",
  "amount": 0,
  "balance_before": 0,
  "balance_after": 0,
  "status": "string",
  "description": "string",
  "created_at": "2026-03-24T08:06:29.751Z",
  "updated_at": "2026-03-24T08:06:29.751Z"
}

	No links
GET
/balance/topup/methods
Get available topup payment methods
Parameters

No parameters
Responses
Code	Description	Links
200	

Methods
Media type
Controls Accept header.

{
  "methods": [
    {
      "id": "string",
      "title": "string",
      "network": "string",
      "available": true,
      "min_amount": 0,
      "max_amount": 0,
      "requires_memo": true
    }
  ]
}

	No links
POST
/balance/topup
Create topup request by payment method
Parameters

No parameters
Request body

{
  "amount": 0,
  "method_id": "string"
}

Responses
Code	Description	Links
201	

Topup reservation
Media type
Controls Accept header.

{
  "transaction_id": "string",
  "method_id": "string",
  "address": "string",
  "amount": 0,
  "unique_amount": 0,
  "network": "string",
  "binance_id": "string",
  "currency": "string",
  "expires_at": "2026-03-24T08:06:29.756Z"
}

	No links
POST
/balance/topup/verify-binance-pay
Verify Binance Pay payment

Submit Binance Order ID to verify a Binance Pay topup. Use after creating a topup with method_id=binancepay and user has sent USDT via Binance Pay.
Parameters

No parameters
Request body

{
  "transaction_id": "string",
  "binance_order_id": "string",
  "order_id": "string"
}

Responses
Code	Description	Links
200	

Verification result
Media type
Controls Accept header.

{
  "verified": true,
  "reason": "string"
}


Webhooks

Reseller outbound webhook configuration and events
GET
/me/webhook
Get webhook config
Parameters

No parameters
Responses
Code	Description	Links
200	

Webhook configuration
Media type
Controls Accept header.

{
  "configured": true,
  "webhook_url": "string",
  "enabled": true
}

	No links
POST
/me/webhook
Set webhook URL

Creates or replaces webhook. Returns secret once — store it for signature verification.
Parameters

No parameters
Request body

{
  "webhook_url": "string"
}

Responses
Code	Description	Links
200	

Webhook configured
Media type
Controls Accept header.

{
  "configured": true,
  "webhook_url": "string",
  "secret": "string",
  "enabled": true
}

	No links
DELETE
/me/webhook
Remove webhook
Parameters

No parameters
Responses
Code	Description	Links
200	

Webhook removed
Media type
Controls Accept header.

{
  "ok": true
}

	No links
PUT
/me/webhook/settings
Update webhook URL
Parameters

No parameters
Request body

{
  "webhook_url": "string"
}

Responses
Code	Description	Links
200	

URL updated
	No links
POST
/me/webhook/regenerate
Regenerate webhook secret

Returns new secret once. Update your integration.
Parameters

No parameters
Responses
Code	Description	Links
200	

New secret (shown once)
Media type
Controls Accept header.

{
  "configured": true,
  "webhook_url": "string",
  "secret": "string",
  "enabled": true
}

	No links
POST
/me/webhook/test
Send test webhook

Sends a test order.status_changed event to verify your endpoint.
Parameters

No parameters
Responses
Code	Description	Links
200	

Test webhook sent
Media type
Controls Accept header.

{
  "ok": true
}



Subscriptions
GET
/subscription
Get subscription info
Parameters

No parameters
Responses
Code	Description	Links
200	

Subscription info
Media type
Controls Accept header.

{
  "subscription": {
    "plan": "bronze",
    "plan_months": 1,
    "expires_at": "2026-03-24T08:07:32.870Z",
    "auto_renew": true,
    "status": "active",
    "charged": 0
  }
}

	No links
POST
/subscription/renew
Renew subscription (charges from balance)
Parameters

No parameters
Request body

{
  "plan": "bronze",
  "months": 1,
  "auto_renew": true
}

Responses
Code	Description	Links
200	

Renewed
Media type
Controls Accept header.

{
  "subscription": {
    "plan": "bronze",
    "plan_months": 1,
    "expires_at": "2026-03-24T08:07:32.872Z",
    "auto_renew": true,
    "status": "active",
    "charged": 0
  }
}

	No links
POST
/subscription/upgrade
Upgrade subscription plan/term (charges from balance)
Parameters

No parameters
Request body

{
  "plan": "bronze",
  "months": 1,
  "auto_renew": true
}

Responses
Code	Description	Links
200	

Upgraded
Media type
Controls Accept header.

{
  "subscription": {
    "plan": "bronze",
    "plan_months": 1,
    "expires_at": "2026-03-24T08:07:32.874Z",
    "auto_renew": true,
    "status": "active",
    "charged": 0
  }
}

	No links
POST
/subscription/auto-renew
Enable or disable auto-renew
Parameters

No parameters
Request body

{
  "enabled": true
}

Responses
Code	Description	Links
200	

Updated
Media type
Controls Accept header.

{
  "subscription": {
    "plan": "bronze",
    "plan_months": 1,
    "expires_at": "2026-03-24T08:07:32.877Z",
    "auto_renew": true,
    "status": "active",
    "charged": 0
  }
}



Check
GET
/checkplayerid
Validate player ID for a game
Parameters
Name	Description
game *
string
(query)
	

Game code (e.g. mlbb, pubgm, undawn_global)
user_id *
string
(query)
	

Player ID / User ID
server_id
string
(query)
	

Optional server/region id if required by the game
Responses
Code	Description	Links
200	

Validation result
Media type
Controls Accept header.

{
  "valid": "valid",
  "name": "John Doe",
  "openid": "41581795132966184",
  "raw": {}
}

	No links
400	

Invalid request
Media type

{
  "error": "string"
}



Schemas
CheckPlayerResponse{
valid	string
example: valid
name	string
example: John Doe
openid	string
example: 41581795132966184
raw	{
}
}
Game{
id	string
name	string
icon_url	string($uri)
types	[string]
is_featured	boolean
}
FieldDescriptor{
name	string
label	string
required	boolean
type	string
options	[
nullable: true
[...]]
}
TopupProduct{
id	string
game_id	string
name	string
display_name	string
region	string
nullable: true
currency	string
price	number($float)
min_quantity	integer
max_quantity	integer
nullable: true
fields	[FieldDescriptor{...}]
}
GiftCardProduct{
id	string
name	string
display_name	string
face_value	number($float)
face_currency	string
price	number($float)
stock	integer
nullable: true
}
SteamRate{
currency	string
rate	number($float)
}
SteamGiftGame{
appid	integer
name	string
}
SteamGiftEdition{
edition	string
package_id	[...]
regions_info	[{
region	string
price	number($float)
price_original	number($float)
discount	number($float)
}]
}
Order{
id	string
type	stringEnum:
Array [ 7 ]
product_id	string
nullable: true
status	stringEnum:
Array [ 5 ]
amount_charged	number($float)
currency	string
payload	{
}
created_at	string($date-time)
updated_at	string($date-time)
}
Balance{
currency	string
available	number($float)
}
Transaction{
id	string
type	stringEnum:
Array [ 3 ]
amount	number($float)
balance_before	number($float)
balance_after	number($float)
status	string
description	string
created_at	string($date-time)
updated_at	string($date-time)
}
Subscription{
plan	string
example: bronze
plan_months	integer
example: 1
expires_at	string($date-time)
nullable: true
auto_renew	[...]
status	string
example: active
charged	number($float)
}
GameKey{
game_id	string
example: doom_eternal_cis_steam_key
name	string
example: DOOM Eternal (CIS) Steam Key
type	string
example: steamkeys

steamkeys/xboxkeys/otherkeys/giftcard
}
GameKeyProduct{
product_id	string
example: doom_eternal_cis_steam_key_523
game_id	string
name	string
example: DOOM Eternal
display_name	string
price	number($float)
example: 5.4292
currency	string
example: USD
in_stock	integer
nullable: true
}
RobloxPacksProduct{
id	string
example: roblox_pack_80
name	string
example: 80 Robux
price	number($float)
example: 0.9
is_backup	boolean
}
RobloxPacksBuyRequest{
product_id*	string
example: roblox_pack_80
is_backup	boolean
default: false
login*	string
password*	string
backup_codes	[

Required when is_backup is true (exactly 3 codes)
[...]]
}
RobloxPacksChatMessage{
id	string
content	string
sender	stringEnum:
Array [ 2 ]
file_url	string
nullable: true
created_at	string($date-time)
}
