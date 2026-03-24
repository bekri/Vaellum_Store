const axios = require('axios');
const FAZER_KEY = 'fc_fe24ceb9b35ed0a3bdac1afa';
const headers = { 'X-API-Key': FAZER_KEY };

async function test() {
  try {
    const games = await axios.get('https://api.fazercards.com/api/v1/games', { headers });
    console.log('GAMES_SAMPLE:', games.data.games.slice(0, 1));
    
    const gamekeys = await axios.get('https://api.fazercards.com/api/v1/gamekeys', { headers });
    console.log('GAMEKEYS_SAMPLE:', gamekeys.data.games.slice(0, 1));

    console.log('Fetching giftcards...');
    const gc = await axios.get('https://api.fazercards.com/api/v1/giftcards/products', { headers });
    console.log('GIFTCARDS_SAMPLE:', (gc.data.products || []).slice(0, 1));
  } catch(e) {
    console.error('API Error:', e.response?.data || e.message);
  }
}
test();
