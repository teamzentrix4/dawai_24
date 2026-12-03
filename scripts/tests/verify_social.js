const http = require('http');

http.get('http://localhost:3000', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('STATUS:', res.statusCode);
    const socialUrls = [
      'https://www.facebook.com/',
      'https://www.instagram.com/',
      'https://www.youtube.com/',
      'https://www.linkedin.com/',
      'https://x.com/'
    ];

    socialUrls.forEach(url => {
      const found = data.includes(url);
      console.log(`URL ${url}:`, found ? 'PRESENT' : 'MISSING');
    });

    const targetBlankCount = (data.match(/target="_blank"/g) || []).length;
    const relCount = (data.match(/rel="noopener noreferrer"/g) || []).length;
    console.log(`target="_blank" count: ${targetBlankCount}`);
    console.log(`rel="noopener noreferrer" count: ${relCount}`);
  });
}).on('error', err => console.error(err));
