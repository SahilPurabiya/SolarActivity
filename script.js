const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');

const app = express();
const port = 3000;

// Function to scrape image URLs from the second table within <td> elements with rowspan=8
async function scrapeImageUrlsFromRowspan(url) {
    const response = await axios.get(url);
    const $ = cheerio.load(response.data);

    const imageUrls = [];

    // Find all tables on the page
    const tables = $('table');

    // Iterate through tables
    tables.each((tableIndex, table) => {
        // Find all rows in the table
        const rows = $(table).find('tr');

        // Iterate through rows
        rows.each((rowIndex, row) => {
            // Find all <td> elements in the row
            const tds = $(row).find('td');

            // Iterate through <td> elements
            tds.each((tdIndex, td) => {
                // Check if the <td> element has rowspan=8
                const rowspanValue = $(td).attr('rowspan');
                if (rowspanValue && parseInt(rowspanValue) === 8) {
                    // Find the second table within this <td> (index 1, since lists are 0-indexed)
                    const secondTable = $(td).find('table').eq(1);

                    // Find all <a> (anchor) tags within the second table
                    const anchorTags = secondTable.find('a');

                    // Iterate through anchor tags and get the image URLs from the href attribute
                    anchorTags.each((anchorIndex, anchor) => {
                        const imgUrl = $(anchor).attr('href');
                        if (imgUrl && (imgUrl.endsWith('.jpg') || imgUrl.endsWith('.png') || imgUrl.endsWith('.gif'))) {
                            imageUrls.push(imgUrl);
                        }
                    });
                }
            });
        });
    });

    return imageUrls;
}

// Route to display images on an HTML page
app.get('/', async (req, res) => {
    const websiteUrl = 'https://monitor.nso.edu/'; // Replace with the actual URL of the website
    const imageUrls = await scrapeImageUrlsFromRowspan(websiteUrl);

    // Render the HTML template with the image URLs
    res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Image Display</title>
    </head>
    <body>
      ${imageUrls.map(imgUrl => `<a href="${imgUrl}" target="_blank"><img src="${imgUrl}" alt="Image" width="962" height="962" style="display:block; margin: 10px auto;"></a>`).join('\n')}
    </body>
    </html>
  `);
});

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});
