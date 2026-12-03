const http = require('http');

http.get('http://localhost:3000', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('HTTP STATUS:', res.statusCode);
    const hasSlot = data.includes('data-slot="banner-carousel"');
    console.log('HAS BANNER CAROUSEL:', hasSlot);
    const banners = data.match(/\/products\/[a-zA-Z0-9-]+/g);
    console.log('BANNER PRODUCT LINKS FOUND:', Array.from(new Set(banners || [])));
  });
}).on('error', err => console.error(err));
