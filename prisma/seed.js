import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create tags
  const tagIdeas = await prisma.tag.create({
    data: { name: 'ideas', color: '#FF6B6B' },
  });
  const tagTech = await prisma.tag.create({
    data: { name: 'tech', color: '#4ECDC4' },
  });
  const tagLearning = await prisma.tag.create({
    data: { name: 'learning', color: '#45B7D1' },
  });
  const tagProjects = await prisma.tag.create({
    data: { name: 'projects', color: '#96CEB4' },
  });

  // Create notes
  const note1 = await prisma.entity.create({
    data: {
      type: 'NOTE',
      summary: 'Initial concept for Synapse API',
      note: {
        create: {
          title: 'Synapse API Concept',
          content: 'A GraphQL-based personal knowledge graph for building your "second brain". Features include bidirectional linking, AI summaries, and semantic search.',
        },
      },
      tags: {
        connect: [{ id: tagIdeas.id }, { id: tagTech.id }],
      },
    },
    include: { note: true, tags: true },
  });

  const note2 = await prisma.entity.create({
    data: {
      type: 'NOTE',
      summary: 'Plan to learn GraphQL deeply',
      note: {
        create: {
          title: 'Learning GraphQL',
          content: 'Master GraphQL concepts: schemas, resolvers, queries, mutations, and subscriptions. Practice with Apollo Server and Prisma.',
        },
      },
      tags: {
        connect: [{ id: tagLearning.id }, { id: tagTech.id }],
      },
    },
    include: { note: true, tags: true },
  });

  const note3 = await prisma.entity.create({
    data: {
      type: 'NOTE',
      summary: 'Project planning document',
      note: {
        create: {
          title: 'Q1 2025 Roadmap',
          content: 'Goals for Q1: Complete Synapse API v1, add AI integration, write documentation, and launch MVP.',
        },
      },
      tags: {
        connect: [{ id: tagProjects.id }],
      },
    },
    include: { note: true, tags: true },
  });

  // Create links between notes
  await prisma.link.create({
    data: {
      fromId: note2.id,
      toId: note1.id,
      type: 'REFERENCES',
    },
  });

  await prisma.link.create({
    data: {
      fromId: note3.id,
      toId: note1.id,
      type: 'PART_OF',
    },
  });

  await prisma.link.create({
    data: {
      fromId: note3.id,
      toId: note2.id,
      type: 'DEPENDS_ON',
    },
  });

  console.log('✅ Database seeded successfully!');
  console.log(`   - Created ${4} tags`);
  console.log(`   - Created ${3} notes`);
  console.log(`   - Created ${3} links`);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
