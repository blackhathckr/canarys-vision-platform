/**
 * Prisma Database Seeding
 *
 * Seeds the database with initial data for development.
 * Creates sample users with different roles.
 */

import { PrismaClient, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

/**
 * Hash password with bcrypt
 */
async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

/**
 * Main seed function
 */
async function main() {
  console.log('Starting database seeding...');

  // Create CEO user - Sheshadri Y S
  const ceo = await prisma.user.upsert({
    where: { email: 'ceo@canarys.com' },
    update: {
      firstName: 'Sheshadri',
      lastName: 'Y S',
    },
    create: {
      email: 'ceo@canarys.com',
      password: await hashPassword('password123'),
      firstName: 'Sheshadri',
      lastName: 'Y S',
      role: UserRole.CEO,
      isActive: true,
    },
  });

  console.log('Created CEO user:', ceo.email);

  // Create COO user - Lakshmi Narayana
  const coo = await prisma.user.upsert({
    where: { email: 'coo@canarys.com' },
    update: {
      firstName: 'Lakshmi',
      lastName: 'Narayana',
    },
    create: {
      email: 'coo@canarys.com',
      password: await hashPassword('password123'),
      firstName: 'Lakshmi',
      lastName: 'Narayana',
      role: UserRole.COO,
      isActive: true,
    },
  });

  console.log('Created COO user:', coo.email);

  // Create CIO user - Raghu Pavan
  const cio = await prisma.user.upsert({
    where: { email: 'cio@canarys.com' },
    update: {
      firstName: 'Raghu',
      lastName: 'Pavan',
    },
    create: {
      email: 'cio@canarys.com',
      password: await hashPassword('password123'),
      firstName: 'Raghu',
      lastName: 'Pavan',
      role: UserRole.CIO,
      isActive: true,
    },
  });

  console.log('Created CIO user:', cio.email);

  // Create CTO user - Mahesha Pandit
  const cto = await prisma.user.upsert({
    where: { email: 'cto@canarys.com' },
    update: {
      firstName: 'Mahesha',
      lastName: 'Pandit',
    },
    create: {
      email: 'cto@canarys.com',
      password: await hashPassword('password123'),
      firstName: 'Mahesha',
      lastName: 'Pandit',
      role: UserRole.CTO,
      isActive: true,
    },
  });

  console.log('Created CTO user:', cto.email);

  // Create Team Lead user - Arun Kumar
  const teamLead = await prisma.user.upsert({
    where: { email: 'lead@canarys.com' },
    update: {
      firstName: 'Arun',
      lastName: 'Kumar',
    },
    create: {
      email: 'lead@canarys.com',
      password: await hashPassword('password123'),
      firstName: 'Arun',
      lastName: 'Kumar',
      role: UserRole.TEAM_LEAD,
      isActive: true,
    },
  });

  console.log('Created Team Lead user:', teamLead.email);

  // Create Member user - Priya Sharma
  const member = await prisma.user.upsert({
    where: { email: 'member@canarys.com' },
    update: {
      firstName: 'Priya',
      lastName: 'Sharma',
    },
    create: {
      email: 'member@canarys.com',
      password: await hashPassword('password123'),
      firstName: 'Priya',
      lastName: 'Sharma',
      role: UserRole.MEMBER,
      isActive: true,
    },
  });

  console.log('Created Member user:', member.email);

  // Create Viewer user - Vikram Reddy
  const viewer = await prisma.user.upsert({
    where: { email: 'viewer@canarys.com' },
    update: {
      firstName: 'Vikram',
      lastName: 'Reddy',
    },
    create: {
      email: 'viewer@canarys.com',
      password: await hashPassword('password123'),
      firstName: 'Vikram',
      lastName: 'Reddy',
      role: UserRole.VIEWER,
      isActive: true,
    },
  });

  console.log('Created Viewer user:', viewer.email);

  console.log('\n📋 Summary:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('Default password for all users: password123');
  console.log('\nUsers created:');
  console.log(`CEO:       ${ceo.firstName} ${ceo.lastName} (${ceo.email})`);
  console.log(`COO:       ${coo.firstName} ${coo.lastName} (${coo.email})`);
  console.log(`CIO:       ${cio.firstName} ${cio.lastName} (${cio.email})`);
  console.log(`CTO:       ${cto.firstName} ${cto.lastName} (${cto.email})`);
  console.log(`Team Lead: ${teamLead.firstName} ${teamLead.lastName} (${teamLead.email})`);
  console.log(`Member:    ${member.firstName} ${member.lastName} (${member.email})`);
  console.log(`Viewer:    ${viewer.firstName} ${viewer.lastName} (${viewer.email})`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  console.log('Database seeding completed successfully!');
}

/**
 * Execute seed function
 */
main()
  .catch((error) => {
    console.error('Error seeding database:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
