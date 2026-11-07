import { hash } from 'bcryptjs';
import type { PrismaClient } from '../../src/generated/prisma/client';

export async function seedAdminUser(prisma: PrismaClient) {
  const email = process.env.ADMIN_SEED_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_SEED_PASSWORD;
  const displayName = process.env.ADMIN_SEED_NAME?.trim() || 'Peeer Studio Admin';

  if (!email || !password) {
    console.log('Skipped admin user: set ADMIN_SEED_EMAIL and ADMIN_SEED_PASSWORD.');
    return false;
  }

  if (password.length < 12) {
    throw new Error('ADMIN_SEED_PASSWORD must contain at least 12 characters.');
  }

  const passwordHash = await hash(password, 12);
  await prisma.adminUser.upsert({
    where: { email },
    update: { displayName, passwordHash, isActive: true },
    create: { email, displayName, passwordHash },
  });

  return true;
}
