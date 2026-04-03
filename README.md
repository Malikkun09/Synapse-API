# Synapse API - Personal Knowledge Graph

[![GraphQL](https://img.shields.io/badge/GraphQL-E10098?style=for-the-badge&logo=graphql)](https://graphql.org)
[![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma)](https://prisma.io)
[![Apollo](https://img.shields.io/badge/Apollo-311C87?style=for-the-badge&logo=apollo-graphql)](https://apollographql.com)

Synapse API is a GraphQL-based Personal Knowledge Graph for building your "Second Brain". Store notes, tasks, contacts, and link them all together in a semantic web.

## Features

- **Graph-Oriented**: Everything is a "Node". A Task can be linked to a Person, a Note to a Project.
- **Bidirectional Linking**: Connect any entity to any other entity with relationship types.
- **AI-Ready**: Schema includes fields for vector embeddings and AI-generated summaries.
- **Type-Safe**: Built with Prisma ORM and GraphQL.
- **Search & Analytics**: Full-text search and graph statistics.

## Tech Stack

- **Runtime**: Node.js (ES Modules)
- **GraphQL Server**: Apollo Server
- **Database**: PostgreSQL + Prisma ORM
- **API**: GraphQL with queries, mutations

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Database

Make sure PostgreSQL is running, then configure `.env`:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/synapse_db"
```

### 3. Initialize Database

```bash
# Generate Prisma client
npm run prisma:generate

# Push schema to database
npm run prisma:push

# Seed with sample data (optional)
npm run prisma:seed
```

### 4. Start Server

```bash
# Development mode (auto-restart)
npm run dev

# Production
npm start
```

Server akan berjalan di `http://localhost:4000/`

## GraphQL Playground

Buka `http://localhost:4000/` untuk mengakses GraphQL Playground.

## API Reference

### Queries

```graphql
# Get all notes
query GetNotes {
  notes(limit: 10) {
    id
    createdAt
    note {
      title
      content
    }
    tags {
      name
      color
    }
  }
}

# Search entities
query Search {
  search(term: "graphql") {
    totalCount
    entities {
      id
      note { title content }
      tags { name }
    }
  }
}

# Get graph statistics
query Stats {
  graphStats {
    totalEntities
    totalLinks
    typeBreakdown
    topTags {
      tag { name }
      count
    }
  }
}
```

### Mutations

```graphql
# Create a note with tags
mutation CreateNote {
  createNote(input: {
    title: "My First Note"
    content: "This is the content of my note"
    tags: ["ideas", "tech"]
  }) {
    id
    createdAt
    note { title content }
    tags { name color }
  }
}

# Create a link between entities
mutation CreateLink {
  createLink(input: {
    fromId: "entity-id-1"
    toId: "entity-id-2"
    type: REFERENCES
  }) {
    id
    type
    from { id note { title } }
    to { id note { title } }
  }
}

# Generate AI summary
mutation GenerateSummary {
  generateSummary(id: "entity-id") {
    id
    summary
  }
}
```

## Schema Overview

### Entity Types

| Type | Description |
|------|-------------|
| `NOTE` | A text note or document |
| `TASK` | A task or todo item |
| `CONTACT` | A person or organization |
| `PROJECT` | A project container |
| `BOOKMARK` | A saved link or resource |
| `IDEA` | A quick idea capture |

### Link Types

| Type | Description |
|------|-------------|
| `REFERENCES` | A mentions B |
| `DEPENDS_ON` | A needs B to complete |
| `PART_OF` | A is part of B |
| `RELATED_TO` | A is related to B |
| `BLOCKED_BY` | A is blocked by B |
| `PARENT_OF` | A is parent of B |

## Project Structure

```
graphql-api/
├── src/
│   ├── index.js        # Apollo Server entry point
│   ├── typeDefs.js     # GraphQL schema definitions
│   └── resolvers.js    # Query & mutation resolvers
├── prisma/
│   ├── schema.prisma   # Database schema
│   └── seed.js         # Sample data seeder
├── .env                # Environment variables
├── package.json
└── README.md
```

## Future Roadmap

- [ ] AI Integration (OpenAI/Anthropic) for auto-summarization
- [ ] Vector database (Pinecone/Weaviate) for semantic search
- [ ] User authentication & multi-tenancy
- [ ] Graph visualization endpoint
- [ ] REST API fallback

## License

MIT
