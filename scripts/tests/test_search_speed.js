const http = require('http');

const start = Date.now();
http.get('http://localhost:3000/api/medicines/search?q=fe', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    const elapsed = Date.now() - start;
    console.log(`STATUS: ${res.statusCode} in ${elapsed}ms`);
    try {
      const parsed = JSON.parse(data);
      console.log('TopTags count:', parsed.topTags?.length);
      console.log('Results count:', parsed.results?.length);
      console.log('First topTag:', parsed.topTags?.[0]);
      console.log('First result product:', parsed.results?.[0]?.masterItemData?.name || parsed.results?.[0]?.substituteItemData?.name);
    } catch (e) {
      console.error('Parse error:', e);
    }
  });
}).on('error', err => console.error('Fetch error:', err));
