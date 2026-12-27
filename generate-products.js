import fs from "fs";

const TOTAL_PRODUCTS = 100000;

const categories = ["electronics", "fashion", "home", "sports", "books"];

const products = [];

for (let i = 1; i <= TOTAL_PRODUCTS; i++) {
  products.push({
    name: `Product ${i}`,
    sku: `SKU-${String(i).padStart(6, "0")}`,

    category: categories[i % categories.length],

    status: i % 10 === 0 ? "inactive" : "active",

    price: Math.floor(Math.random() * 50000) + 100,

    description: `This is sample product number ${i}`,

    createdAt: {
      $date: new Date(
        Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000,
      ).toISOString(),
    },
  });
}

fs.writeFileSync("products.json", JSON.stringify(products));

// console.log(`${TOTAL_PRODUCTS} products generated successfully!`);
