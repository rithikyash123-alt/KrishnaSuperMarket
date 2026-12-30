// prisma/seed.js
// Safe database seed script for Sri Krishna Super Market

const prisma = require("../config/db");

// 1. All 9 Confirmed Categories
const categoriesData = [
  { name: "Cool Drinks / Beverages" },
  { name: "Rice Varieties" },
  { name: "Mop Varieties" },
  { name: "Brooms Varieties" },
  { name: "Dairy" },
  { name: "Dals / Pulses" },
  { name: "Edible Oils" },
  { name: "Personal Care" },
  { name: "Soups" },
];

// 2. Confirmed Products (Exact 26 items)
const productsData = [
  // Cool Drinks / Beverages
  { name: "Mirinda 2 Litres",   price: 100.0, categoryName: "Cool Drinks / Beverages" },
  { name: "Pepsi 2 Litres",     price: 100.0, categoryName: "Cool Drinks / Beverages" },
  { name: "Coca-Cola 2 Litres", price: 100.0, categoryName: "Cool Drinks / Beverages" },
  { name: "Sprite 2 Litres",    price: 100.0, categoryName: "Cool Drinks / Beverages" },
  { name: "Mirinda 500 ml",     price: 40.0,  categoryName: "Cool Drinks / Beverages" },
  { name: "Pepsi 500 ml",       price: 40.0,  categoryName: "Cool Drinks / Beverages" },
  { name: "Coca-Cola 500 ml",   price: 40.0,  categoryName: "Cool Drinks / Beverages" },
  { name: "Tilo Lemon",         price: 10.0,  categoryName: "Cool Drinks / Beverages" },
  { name: "Tilo Orange",        price: 10.0,  categoryName: "Cool Drinks / Beverages" },
  { name: "Tilo Soda",          price: 10.0,  categoryName: "Cool Drinks / Beverages" },
  { name: "Tilo Black Soda",    price: 10.0,  categoryName: "Cool Drinks / Beverages" },
  { name: "7UP",                price: 40.0,  categoryName: "Cool Drinks / Beverages" },
  { name: "Water",              price: 20.0,  categoryName: "Cool Drinks / Beverages" },

  // Rice Varieties
  { name: "Sappatu Rice 5 kg",  price: 350.0,  categoryName: "Rice Varieties" },
  { name: "Sappatu Rice 26 kg", price: 1650.0, categoryName: "Rice Varieties" },
  { name: "Idli Rice 5 kg",     price: 250.0,  categoryName: "Rice Varieties" },
  { name: "Idli Rice 26 kg",    price: 1150.0, categoryName: "Rice Varieties" },
  { name: "Biryani Rice 1 kg",  price: 80.0,   categoryName: "Rice Varieties" },

  // Mop Varieties
  { name: "Smart Mop", price: 180.0, categoryName: "Mop Varieties" },
  { name: "Steel Mop", price: 150.0, categoryName: "Mop Varieties" },
  { name: "Wood Mop",  price: 120.0, categoryName: "Mop Varieties" },

  // Brooms Varieties
  { name: "Broom Type 1", price: 100.0, categoryName: "Brooms Varieties" },
  { name: "Broom Type 2", price: 120.0, categoryName: "Brooms Varieties" },
  { name: "Broom Type 3", price: 150.0, categoryName: "Brooms Varieties" },

  // Dairy
  { name: "Paneer", price: 120.0, categoryName: "Dairy" },
  { name: "Curd",   price: 10.0,  categoryName: "Dairy" },
];

async function main() {
  console.log("=== Sri Krishna Super Market - Database Seeding ===\n");

  // Step A: Seed all 9 confirmed categories using upsert
  console.log("1. Seeding Categories (9 categories)...");
  const categoryMap = new Map();

  for (const cat of categoriesData) {
    const savedCategory = await prisma.category.upsert({
      where: { name: cat.name },
      update: {},
      create: { name: cat.name },
    });
    categoryMap.set(savedCategory.name, savedCategory.id);
    console.log(`   [Category Ready] ID: ${savedCategory.id} | ${savedCategory.name}`);
  }

  // Step B: Seed confirmed products (Duplicate prevention via findFirst)
  console.log(`\n2. Seeding Confirmed Products (${productsData.length} items)...`);
  for (const prod of productsData) {
    const categoryId = categoryMap.get(prod.categoryName);

    if (!categoryId) {
      console.warn(`   [Warning] Category not found for: ${prod.name}`);
      continue;
    }

    // Check if product already exists under this category
    const existing = await prisma.product.findFirst({
      where: {
        name: prod.name,
        categoryId: categoryId,
      },
    });

    if (existing) {
      // Update price if already exists
      await prisma.product.update({
        where: { id: existing.id },
        data: { price: prod.price },
      });
      console.log(`   [Updated] ${prod.name} (ID: ${existing.id}) -> ₹${prod.price}`);
    } else {
      // Insert new product record
      const created = await prisma.product.create({
        data: {
          name: prod.name,
          price: prod.price,
          categoryId: categoryId,
        },
      });
      console.log(`   [Created] ${created.name} (ID: ${created.id}) -> ₹${created.price}`);
    }
  }

  console.log("\nSeeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("Seeding error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
