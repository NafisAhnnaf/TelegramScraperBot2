import { chromium, Browser } from 'playwright';
import targets from './targets';
import dotenv from 'dotenv';

dotenv.config();
interface ProductInfo {
    price: string;
    stockStatus: string;
    name: string;
}
const isDocker = process.env.IS_DOCKER === 'true';
// Optimized function to reuse browser instances
async function getProductData(url: string, selectors: any): Promise<ProductInfo> {
    const browser = await chromium.launch({
        headless: true, args: isDocker ? [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-gpu'
        ] : []
    },);
    const page = await browser.newPage();

    try {
        // Increase timeout to 60s for slow BD internet/servers
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });

        // Wait for the price to actually appear (vital for dynamic sites)
        await page.waitForSelector(selectors.price, { timeout: 5000 });

        const name = await page.textContent(selectors.name);
        const price = await page.textContent(selectors.price);
        const stockStatus = await page.textContent(selectors.stockStatus);

        await page.close();
        return {
            name: name?.trim() || 'Not Found',
            price: price?.trim() || 'Not Found',
            stockStatus: stockStatus?.trim() || 'Not Found'
        };

    } catch (err) {
        await page.close();
        throw new Error(`Failed to scrape ${url}: ${err.message}`);
    }
    finally {
        await browser.close();
    }
}

async function runMonitor() {


    for (const target of targets) {
        try {
            const data = await getProductData(target.url, target.selectors);
            console.log(`--- Report ---`);
            console.log(`Product: ${data.name}`);
            console.log(`Price: ${data.price}`);
            console.log(`Status: ${data.stockStatus}\n`);
        } catch (error) {
            console.error(error.message);
        }
    }
}

runMonitor();

export default getProductData;