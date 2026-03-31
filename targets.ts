const targets = [
    {
        url: 'https://www.startech.com.bd/koorui-e2721h-monitor',
        selectors: { price: '.product-price', name: '.product-name', stockStatus: '.product-status' }
    },
    {
        url: 'https://vibegaming.com.bd/product/koorui-e2721h-27%E2%80%B3-120hz-qhd-ips-gaming-monitor/',
        selectors: { price: 'bdi', name: '.product_title', stockStatus: '.availability-text' }
    }
];
export default targets;