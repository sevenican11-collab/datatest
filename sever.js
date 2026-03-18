const express = require('express');
const puppeteer = require('puppeteer');

const app = express();

app.get('/search', async (req, res) => {
  const q = req.query.q || 'iphone';

  const browser = await puppeteer.launch({
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  await page.goto(`https://shopee.co.th/search?keyword=${q}`, {
    waitUntil: 'networkidle2'
  });

  const data = await page.evaluate(() => {
    const items = document.querySelectorAll('[data-sqe="item"]');

    return Array.from(items).slice(0, 10).map(el => {
      const name = el.innerText;
      const link = el.querySelector('a')?.href;
      const img = el.querySelector('img')?.src;

      return { name, link, image: img };
    });
  });

  await browser.close();
  res.json(data);
});

app.listen(3000, () => console.log('Server running'));