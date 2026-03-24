const axios = require('axios');

async function test() {
  try {
    console.log("Fetching plain giftcards (no category)...");
    const t0 = Date.now();
    const r1 = await axios.get('http://localhost:3002/api/fazer/giftcards/products', { timeout: 35000 });
    console.log(`Plain returned ${r1.data.products?.length} products in ${Date.now() - t0}ms`);
    
    console.log("Fetching category=steam...");
    const t1 = Date.now();
    const r2 = await axios.get('http://localhost:3002/api/fazer/giftcards/products?category=steam', { timeout: 35000 });
    console.log(`Steam returned ${r2.data.products?.length} products in ${Date.now() - t1}ms`);

    console.log("Fetching category=xbox...");
    const t2 = Date.now();
    const r3 = await axios.get('http://localhost:3002/api/fazer/giftcards/products?category=xbox', { timeout: 35000 });
    console.log(`Xbox returned ${r3.data.products?.length} products in ${Date.now() - t2}ms`);
  } catch(e) {
    console.error("Error:", e.message);
  }
}
test();
