/**
 * Database seed — Chah Bazaar (rare tea auction house) demo data.
 * Run with: npm run db:seed
 */
import { PrismaClient, Prisma } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const SALT_ROUNDS = 12;

const seed = async (): Promise<void> => {
  console.log('🌱 Seeding database...');

  // ── Users ────────────────────────────────────────────────────────────
  const [superAdminPassword, adminPassword, userPassword] = await Promise.all([
    bcrypt.hash('SuperAdmin@123', SALT_ROUNDS),
    bcrypt.hash('Admin@123', SALT_ROUNDS),
    bcrypt.hash('User@1234', SALT_ROUNDS),
  ]);

  const superAdmin = await prisma.user.upsert({
    where: { email: 'superadmin@example.com' },
    update: {},
    create: {
      name: 'Super Admin',
      email: 'superadmin@example.com',
      password: superAdminPassword,
      role: 'SUPER_ADMIN',
      contactNo: '+8801700000001',
    },
  });

  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      name: 'Auction House Keeper',
      email: 'admin@example.com',
      password: adminPassword,
      role: 'ADMIN',
      contactNo: '+8801700000002',
    },
  });

  const demoUser = await prisma.user.upsert({
    where: { email: 'user@example.com' },
    update: {},
    create: {
      name: 'Demo Taster',
      email: 'user@example.com',
      password: userPassword,
      role: 'USER',
      contactNo: '+8801700000003',
    },
  });

  // ── Categories (tea families) ────────────────────────────────────────
  const categoryData: Prisma.CategoryCreateInput[] = [
    { title: 'Black Tea', description: 'Bold, malty and fully oxidized hill classics' },
    { title: 'Green Tea', description: 'Fresh, grassy and minimally oxidized leaves' },
    { title: 'White Tea', description: 'Delicate silver buds, barely processed' },
    { title: 'Oolong', description: 'Partially oxidized, complex and floral' },
    { title: 'Herbal Tisane', description: 'Caffeine-free botanical infusions' },
    { title: 'Masala & Blends', description: 'Spiced blends and signature house mixes' },
  ];

  const categories: Record<string, { id: string }> = {};
  for (const data of categoryData) {
    categories[data.title] = await prisma.category.upsert({
      where: { title: data.title },
      update: {},
      create: data,
    });
  }

  // ── Products (tea lots, only when the table is empty) ───────────────
  const productCount = await prisma.product.count();
  if (productCount === 0) {
    // Note: createMany requires flat foreign keys (no nested `connect`).
    const products: Prisma.ProductCreateManyInput[] = [
      {
        name: 'Sreemangol Golden Tips',
        description:
          'Hand-plucked golden buds from the oldest gardens of Sreemangol. Notes of malt, honey and dried apricot with a long amber finish.',
        price: 42,
        stock: 12,
        categoryId: categories['Black Tea'].id,
      },
      {
        name: 'Monsoon First Flush',
        description:
          'A robust monsoon-harvest black tea that brews deep and malty — the backbone of a proper doodh cha.',
        price: 24,
        stock: 30,
        categoryId: categories['Black Tea'].id,
      },
      {
        name: 'Cloud Valley Green',
        description:
          'Tightly rolled gunpowder-style green tea grown above the cloud line. Vegetal, sweet and endlessly re-steepable.',
        price: 28,
        stock: 22,
        categoryId: categories['Green Tea'].id,
      },
      {
        name: 'Silver Needle Mist',
        description:
          'Downy silver buds picked for three mornings a year. Pale golden liquor with melon and honeysuckle aromas.',
        price: 55,
        stock: 8,
        categoryId: categories['White Tea'].id,
      },
      {
        name: 'Hillside Amber Oolong',
        description:
          'Charcoal-roasted oolong from terraced hillside plots. Stone fruit, orchid and a warm toasted finish.',
        price: 38,
        stock: 15,
        categoryId: categories['Oolong'].id,
      },
      {
        name: 'Hibiscus Sunset Tisane',
        description:
          'Ruby-red hibiscus petals with rosehips and wild mint. Caffeine-free, brilliant iced or hot.',
        price: 18,
        stock: 40,
        categoryId: categories['Herbal Tisane'].id,
      },
      {
        name: "Dadi's Masala Chai Blend",
        description:
          'Grandmother-recipe spice blend — green cardamom, cinnamon, clove and ginger — built for slow milk brewing.',
        price: 22,
        stock: 35,
        categoryId: categories['Masala & Blends'].id,
      },
      {
        name: 'Karanguni Wild Forest',
        description:
          'Wild-grown tea foraged from the Karanguni forest fringe. Rare, resinous and fiercely limited.',
        price: 48,
        stock: 0,
        status: 'OUT_OF_STOCK',
        categoryId: categories['Black Tea'].id,
      },
    ];

    await prisma.product.createMany({ data: products });
    console.log(`✅ ${products.length} tea lots created`);
  }

  // ── Reviews ──────────────────────────────────────────────────────────
  const firstProduct = await prisma.product.findFirst({ orderBy: { createdAt: 'asc' } });
  if (firstProduct) {
    const reviewExists = await prisma.review.findUnique({
      where: { userId_productId: { userId: demoUser.id, productId: firstProduct.id } },
    });
    if (!reviewExists) {
      await prisma.review.create({
        data: {
          rating: 5,
          comment: 'The golden tips brew into pure honeyed amber. Worth every taka.',
          userId: demoUser.id,
          productId: firstProduct.id,
        },
      });
    }
  }

  console.log('────────────────────────────────────────────');
  console.log('✅ Seed completed successfully!');
  console.log(' Demo accounts:');
  console.log(`   SUPER_ADMIN → superadmin@example.com / SuperAdmin@123 (id: ${superAdmin.id})`);
  console.log(`   ADMIN       → admin@example.com / Admin@123 (id: ${admin.id})`);
  console.log('   USER        → user@example.com / User@1234');
  console.log('────────────────────────────────────────────');
};

seed()
  .catch(async (error) => {
    console.error('❌ Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
