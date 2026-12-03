const puppeteer = require('puppeteer-core');

async function testCarousel() {
    const browser = await puppeteer.launch({
        executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 800 });

    console.log('Navigating to http://localhost:3000...');
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle2', timeout: 30000 });

    // Locate banner carousel
    const carousel = await page.$('[data-slot="banner-carousel"]');
    if (!carousel) {
        console.error('ERROR: data-slot="banner-carousel" not found!');
        await browser.close();
        return;
    }

    console.log('Found banner carousel!');

    // Scroll to carousel
    await page.evaluate(() => {
        const el = document.querySelector('[data-slot="banner-carousel"]');
        if (el) el.scrollIntoView({ behavior: 'instant', block: 'center' });
    });

    await new Promise(r => setTimeout(r, 500));

    // Take screenshot of initial state (Slide 1 with 2 banners)
    await page.screenshot({ path: 'Davai24_banner_slide1.png' });
    console.log('Saved Davai24_banner_slide1.png');

    // Verify links of the 2 banners on Slide 1
    const bannerLinks = await page.evaluate(() => {
        const links = Array.from(document.querySelectorAll('[data-slot="banner-carousel"] a'));
        return links.map(l => ({
            href: l.getAttribute('href'),
            img: l.querySelector('img') ? .getAttribute('src'),
            alt: l.querySelector('img') ? .getAttribute('alt')
        }));
    });
    console.log('Banner links found:', bannerLinks);

    // Wait 2.5s to see if auto-sliding transitions to Slide 2
    await new Promise(r => setTimeout(r, 2500));
    await page.screenshot({ path: 'Davai24_banner_slide2.png' });
    console.log('Saved Davai24_banner_slide2.png after 2.5s');

    // Test Pause on Hover:
    console.log('Testing pause on hover...');
    const boundingBox = await carousel.boundingBox();
    if (boundingBox) {
        await page.mouse.move(boundingBox.x + boundingBox.width / 4, boundingBox.y + boundingBox.height / 2);
        console.log('Hovered over banner 1. Waiting 3.5s to verify slide stays frozen...');
        await new Promise(r => setTimeout(r, 3500));
        await page.screenshot({ path: 'Davai24_banner_hover_paused.png' });
        console.log('Saved Davai24_banner_hover_paused.png');
    }

    await browser.close();
    console.log('Carousel test complete!');
}

testCarousel().catch(console.error);