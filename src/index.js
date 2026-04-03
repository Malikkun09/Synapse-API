import { ApolloServer } from 'apollo-server';
import { PrismaClient } from '@prisma/client';
import { typeDefs } from './typeDefs.js';
import { resolvers } from './resolvers.js';

const prisma = new PrismaClient({
  log: ['query', 'error', 'warn'],
});

const server = new ApolloServer({
  typeDefs,
  resolvers,
  context: {
    prisma,
  },
  introspection: true,
  playground: true,
});

server.listen().then(({ url }) => {
  console.log(`
╔═══════════════════════════════════════════════════════╗
║                                                       ║
║   🚀 Synapse API - Personal Knowledge Graph           ║
║                                                       ║
║   Server ready at: ${url}
║   GraphQL Playground: ${url.replace('/graphql', '')}
║                                                       ║
║   Example queries:                                    ║
║   • Query all notes:                                  ║
║     { notes { id title content tags { name } } }      ║
║                                                       ║
║   • Create a note:                                    ║
║     mutation { createNote(input: { content: "..." })  ║
║       { id title content } }                          ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝
  `);
}).catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
