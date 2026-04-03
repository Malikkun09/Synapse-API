export const resolvers = {
  // Custom scalars
  DateTime: {
    serialize: (value) => value instanceof Date ? value.toISOString() : value,
    parseValue: (value) => new Date(value),
    parseLiteral: (ast) => new Date(ast.value),
  },

  JSON: {
    serialize: (value) => value,
    parseValue: (value) => value,
    parseLiteral: (ast) => JSON.parse(ast.value),
  },

  // Type resolution for polymorphic Entity
  Entity: {
    __resolveType(obj) {
      if (obj.type === 'NOTE' || obj.note) return 'Entity';
      return null;
    },
  },

  // Query resolvers
  Query: {
    info: () => 'Synapse API - Personal Knowledge Graph',

    entity: async (_, { id }, { prisma }) => {
      return prisma.entity.findUnique({
        where: { id },
        include: {
          note: true,
          tags: true,
          linksFrom: { include: { to: true } },
          linksTo: { include: { from: true } },
        },
      });
    },

    entities: async (_, { filter, limit = 50, offset = 0 }, { prisma }) => {
      const where = {};

      if (filter?.type) {
        where.type = filter.type;
      }

      if (filter?.tag) {
        where.tags = { some: { name: filter.tag } };
      }

      if (filter?.search) {
        where.OR = [
          { note: { title: { contains: filter.search, mode: 'insensitive' } } },
          { note: { content: { contains: filter.search, mode: 'insensitive' } } },
        ];
      }

      return prisma.entity.findMany({
        where,
        include: {
          note: true,
          tags: true,
        },
        take: limit,
        skip: offset,
        orderBy: { updatedAt: 'desc' },
      });
    },

    notes: async (_, { limit = 50, offset = 0 }, { prisma }) => {
      return prisma.entity.findMany({
        where: { type: 'NOTE' },
        include: {
          note: true,
          tags: true,
        },
        take: limit,
        skip: offset,
        orderBy: { updatedAt: 'desc' },
      });
    },

    tags: async (_, __, { prisma }) => {
      return prisma.tag.findMany({
        include: {
          _count: { select: { entities: true } },
        },
        orderBy: { name: 'asc' },
      });
    },

    links: async (_, { fromId, toId, type }, { prisma }) => {
      return prisma.link.findMany({
        where: {
          ...(fromId && { fromId }),
          ...(toId && { toId }),
          ...(type && { type }),
        },
        include: {
          from: { include: { note: true, tags: true } },
          to: { include: { note: true, tags: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
    },

    feed: async (_, { limit = 20 }, { prisma }) => {
      const entities = await prisma.entity.findMany({
        include: {
          note: true,
          tags: true,
        },
        take: limit,
        orderBy: { updatedAt: 'desc' },
      });

      return entities.map((entity) => ({
        entity,
        changeType: 'UPDATE',
        timestamp: entity.updatedAt,
      }));
    },

    search: async (_, { term }, { prisma }) => {
      const entities = await prisma.entity.findMany({
        where: {
          OR: [
            { note: { title: { contains: term, mode: 'insensitive' } } },
            { note: { content: { contains: term, mode: 'insensitive' } } },
            { tags: { some: { name: { contains: term, mode: 'insensitive' } } } },
          ],
        },
        include: {
          note: true,
          tags: true,
        },
        orderBy: { updatedAt: 'desc' },
      });

      return {
        entities,
        totalCount: entities.length,
      };
    },

    graphStats: async (_, __, { prisma }) => {
      const [totalEntities, totalLinks, typeBreakdown, topTags] = await Promise.all([
        prisma.entity.count(),
        prisma.link.count(),
        prisma.entity.groupBy({
          by: ['type'],
          _count: true,
        }),
        prisma.tag.findMany({
          include: {
            _count: { select: { entities: true } },
          },
          orderBy: {
            entities: { _count: 'desc' },
          },
          take: 10,
        }),
      ]);

      return {
        totalEntities,
        totalLinks,
        typeBreakdown: typeBreakdown.reduce((acc, item) => {
          acc[item.type] = item._count;
          return acc;
        }, {}),
        topTags: topTags.map((t) => ({
          tag: { id: t.id, name: t.name, color: t.color, entityCount: t._count.entities },
          count: t._count.entities,
        })),
      };
    },
  },

  // Mutation resolvers
  Mutation: {
    createNote: async (_, { input }, { prisma }) => {
      const { tags, ...noteData } = input;

      return prisma.entity.create({
        data: {
          type: 'NOTE',
          note: {
            create: noteData,
          },
          tags: tags
            ? {
                connectOrCreate: tags.map((tag) => ({
                  where: { name: tag },
                  create: { name: tag },
                })),
              }
            : undefined,
        },
        include: {
          note: true,
          tags: true,
        },
      });
    },

    updateNote: async (_, { id, input }, { prisma }) => {
      const { tags, ...noteData } = input;

      return prisma.entity.update({
        where: { id },
        data: {
          updatedAt: new Date(),
          note: noteData.content
            ? { update: { content: noteData.content } }
            : undefined,
          tags: tags
            ? {
                set: [],
                connectOrCreate: tags.map((tag) => ({
                  where: { name: tag },
                  create: { name: tag },
                })),
              }
            : undefined,
        },
        include: {
          note: true,
          tags: true,
        },
      });
    },

    deleteNote: async (_, { id }, { prisma }) => {
      await prisma.entity.delete({ where: { id } });
      return true;
    },

    createLink: async (_, { input }, { prisma }) => {
      const { fromId, toId, type } = input;

      // Prevent self-links
      if (fromId === toId) {
        throw new Error('Cannot create link to self');
      }

      return prisma.link.create({
        data: { fromId, toId, type },
        include: {
          from: { include: { note: true, tags: true } },
          to: { include: { note: true, tags: true } },
        },
      });
    },

    deleteLink: async (_, { id }, { prisma }) => {
      await prisma.link.delete({ where: { id } });
      return true;
    },

    createTag: async (_, { name, color }, { prisma }) => {
      return prisma.tag.create({
        data: { name, color },
      });
    },

    deleteTag: async (_, { id }, { prisma }) => {
      await prisma.tag.delete({ where: { id } });
      return true;
    },

    generateSummary: async (_, { id }, { prisma }) => {
      // Placeholder for AI integration
      // In production, call OpenAI API here
      const entity = await prisma.entity.findUnique({
        where: { id },
        include: { note: true },
      });

      if (!entity || !entity.note) {
        throw new Error('Entity or note not found');
      }

      // Simulate AI summary generation
      const summary = `[AI Summary] This note discusses: ${entity.note.content.substring(0, 100)}...`;

      return prisma.entity.update({
        where: { id },
        data: { summary },
        include: {
          note: true,
          tags: true,
        },
      });
    },
  },

  // Field resolvers
  Tag: {
    entityCount: (tag) => tag._count?.entities ?? 0,
  },
};
