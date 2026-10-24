import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const IMAGE_BY_CATEGORY: Record<string, string> = {
  Dress: '/dressBG-removebg-preview.png',
  Shoes: '/shoesBG-removebg-preview.png',
  Bag: '/bagBG-removebg-preview.png',
  Accessories: '/earringsBG-removebg-preview.png',
  Acc: '/earringsBG-removebg-preview.png',
};

// Last known real price list from the Svara repository history (INR).
const KNOWN_PRICES: Record<string, number> = {
  'Amara wrap dress': 4200,
  'Noor slip dress': 3600,
  'Meher bias gown': 5400,
  'Ira midi dress': 2900,
  'Zara satin dress': 4800,
  'Kali strap heel': 2200,
  'Vera block heel': 1900,
  'Nila flat mule': 1500,
  'Suri pointed pump': 2600,
  'Tana leather tote': 3400,
  'Meera mini bag': 2800,
  'Lila woven clutch': 2400,
  'Anya saddle bag': 3100,
  'Thread drop earrings': 900,
  'Layered gold chain': 1200,
  'Silk hair scarf': 600,
  'Pearl bracelet': 1290,
};

const priceFor = (name: string, fallback: number): number => {
  const known = KNOWN_PRICES[name];
  return known ?? fallback;
};

const productSeed = (name: string, slug: string, category: string, fallbackPrice: number, stock: number) => ({
  name,
  slug,
  category,
  price: priceFor(name, fallbackPrice),
  salePrice: null as number | null,
  imageUrl: IMAGE_BY_CATEGORY[category] ?? IMAGE_BY_CATEGORY.Dress,
  stock,
  status: 'PUBLISHED' as const,
  description: `${name} — curated by Svara. Built to wear your voice.`,
});

const catalog: Array<ReturnType<typeof productSeed>> = [
  productSeed('Amara wrap dress', 'amara-wrap-dress', 'Dress', 4200, 3),
  productSeed('Outfit Dress 1', 'outfit-dress-1', 'Dress', 4200, 2),
  productSeed('Outfit Dress 2', 'outfit-dress-2', 'Dress', 4200, 2),
  productSeed('Outfit Dress 3', 'outfit-dress-3', 'Dress', 4200, 2),
  productSeed('Outfit Dress 4', 'outfit-dress-4', 'Dress', 4200, 2),
  productSeed('Outfit Dress 5', 'outfit-dress-5', 'Dress', 4200, 2),
  productSeed('Outfit Dress 6', 'outfit-dress-6', 'Dress', 4200, 2),
  productSeed('Kali strap heel', 'kali-strap-heel', 'Shoes', 2200, 4),
  productSeed('Vera block heel', 'vera-block-heel', 'Shoes', 1900, 3),
  productSeed('Nila flat mule', 'nila-flat-mule', 'Shoes', 1500, 5),
  productSeed('Suri pointed pump', 'suri-pointed-pump', 'Shoes', 2600, 2),
  productSeed('Svara heel 4', 'svara-heel-4', 'Shoes', 2600, 2),
  productSeed('Svara heel 5', 'svara-heel-5', 'Shoes', 2600, 2),
  productSeed('Svara heel 6', 'svara-heel-6', 'Shoes', 2600, 2),
  productSeed('Outfit Footwear 1', 'outfit-footwear-1', 'Shoes', 2600, 2),
  productSeed('Outfit Footwear 2', 'outfit-footwear-2', 'Shoes', 2600, 2),
  productSeed('Outfit Footwear 3', 'outfit-footwear-3', 'Shoes', 2600, 2),
  productSeed('Outfit Footwear 4', 'outfit-footwear-4', 'Shoes', 2600, 2),
  productSeed('Outfit Footwear 5', 'outfit-footwear-5', 'Shoes', 2600, 2),
  productSeed('Outfit Footwear 6', 'outfit-footwear-6', 'Shoes', 2600, 2),
  productSeed('Tana leather tote', 'tana-leather-tote', 'Bag', 3400, 3),
  productSeed('Meera mini bag', 'meera-mini-bag', 'Bag', 2800, 4),
  productSeed('Lila woven clutch', 'lila-woven-clutch', 'Bag', 2400, 3),
  productSeed('Anya saddle bag', 'anya-saddle-bag', 'Bag', 3100, 2),
  productSeed('Svara bag 4', 'svara-bag-4', 'Bag', 3100, 2),
  productSeed('Svara bag 5', 'svara-bag-5', 'Bag', 3100, 2),
  productSeed('Svara bag 6', 'svara-bag-6', 'Bag', 3100, 2),
  productSeed('Outfit Bag 1', 'outfit-bag-1', 'Bag', 3400, 2),
  productSeed('Outfit Bag 2', 'outfit-bag-2', 'Bag', 3400, 2),
  productSeed('Outfit Bag 3', 'outfit-bag-3', 'Bag', 3400, 2),
  productSeed('Outfit Bag 4', 'outfit-bag-4', 'Bag', 3400, 2),
  productSeed('Outfit Bag 5', 'outfit-bag-5', 'Bag', 3400, 2),
  productSeed('Thread drop earrings', 'thread-drop-earrings', 'Accessories', 900, 6),
  productSeed('Gold rings', 'gold-rings', 'Accessories', 1200, 5),
  productSeed('Outfit Accessory 1', 'outfit-accessory-1', 'Accessories', 1200, 4),
  productSeed('Outfit Accessory 2', 'outfit-accessory-2', 'Accessories', 1200, 4),
  productSeed('Outfit Accessory 3', 'outfit-accessory-3', 'Accessories', 1200, 4),
  productSeed('Outfit Accessory 4', 'outfit-accessory-4', 'Accessories', 1200, 4),
];

const run = async () => {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
    if (!existingAdmin) {
      await prisma.user.create({
        data: {
          name: 'Svara Admin',
          email: adminEmail,
          password: await bcrypt.hash(adminPassword, 12),
          role: 'ADMIN',
        },
      });
    }
  }

  for (const product of catalog) {
    const existing = await prisma.product.findUnique({ where: { slug: product.slug } });
    if (!existing) {
      await prisma.product.create({
        data: {
          name: product.name,
          slug: product.slug,
          category: product.category,
          price: product.price,
          salePrice: product.salePrice,
          imageUrl: product.imageUrl,
          stock: product.stock,
          status: product.status,
          description: product.description,
        },
      });
    }
  }

  console.log('Svara database seed completed.');
};

const main = async () => {
  await run();
  await prisma.$disconnect();
};

main().catch(async (error) => {
  console.error(error);
  await prisma.$disconnect();
  process.exit(1);
});
