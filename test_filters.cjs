const axios = require('axios');
const FAZER_KEY = 'fc_fe24ceb9b35ed0a3bdac1afa';
const headers = { 'X-API-Key': FAZER_KEY };

async function test() {
  try {
    const resp = await axios.get('http://localhost:3002/api/fazer/gamekeys');
    const games = resp.data.games || [];
    
    // Find featured
    const featured = games.filter(g => g.featured || g.is_featured);
    console.log(`Found ${featured.length} featured games. Example:`, featured[0]);

    // Find steam gift cards
    const steamCards = games.filter(g => g.name.toLowerCase().includes('steam card') || g.name.toLowerCase().includes('steam wallet'));
    console.log(`Found ${steamCards.length} steam cards. Example:`, steamCards[0]);

    // Find xbox gift cards
    const xboxCards = games.filter(g => g.name.toLowerCase().includes('xbox gift') || g.name.toLowerCase().includes('xbox live'));
    console.log(`Found ${xboxCards.length} xbox cards. Example:`, xboxCards[0]);

    // Check what types exist
    const types = new Set(games.map(g => g.type));
    console.log('Available types:', Array.from(types));

    // What is type === 'giftcard'?
    const giftcards = games.filter(g => g.type === 'giftcard' || g.type === 'giftcards');
    console.log(`Found ${giftcards.length} items of type 'giftcard'. Example:`, giftcards[0]);
  } catch(e) {
    console.error('API Error:', e.response?.data || e.message);
  }
}
test();
