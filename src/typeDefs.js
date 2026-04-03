import { gql } from 'apollo-server';

export const typeDefs = gql`
  scalar DateTime
  scalar JSON

  # Enums
  enum EntityType {
    NOTE
    TASK
    CONTACT
    PROJECT
    BOOKMARK
    IDEA
  }

  enum LinkType {
    REFERENCES
    DEPENDS_ON
    PART_OF
    RELATED_TO
    BLOCKED_BY
    PARENT_OF
  }

  # Input types
  input CreateNoteInput {
    title: String
    content: String!
    tags: [String!]
  }

  input CreateLinkInput {
    fromId: ID!
    toId: ID!
    type: LinkType!
  }

  input UpdateEntityInput {
    title: String
    content: String
    tags: [String!]
  }

  input EntityFilter {
    type: EntityType
    tag: String
    search: String
  }

  # Types
  type Entity {
    id: ID!
    createdAt: DateTime!
    updatedAt: DateTime!
    type: EntityType!
    summary: String
    tags: [Tag!]!
    note: Note
    linksFrom: [Link!]!
    linksTo: [Link!]!
  }

  type Note {
    id: ID!
    title: String
    content: String!
  }

  type Tag {
    id: ID!
    name: String!
    color: String
    entityCount: Int!
  }

  type Link {
    id: ID!
    type: LinkType!
    createdAt: DateTime!
    from: Entity!
    to: Entity!
  }

  type FeedItem {
    entity: Entity!
    changeType: String!
    timestamp: DateTime!
  }

  type SearchResult {
    entities: [Entity!]!
    totalCount: Int!
  }

  type GraphStats {
    totalEntities: Int!
    totalLinks: Int!
    typeBreakdown: JSON!
    topTags: [TagCount!]!
  }

  type TagCount {
    tag: Tag!
    count: Int!
  }

  # Queries
  type Query {
    # Basic queries
    info: String!
    entity(id: ID!): Entity
    entities(filter: EntityFilter, limit: Int, offset: Int): [Entity!]!

    # Notes
    notes(limit: Int, offset: Int): [Entity!]!

    # Tags
    tags: [Tag!]!

    # Links
    links(fromId: ID, toId: ID, type: LinkType): [Link!]!

    # Feed & Stats
    feed(limit: Int): [FeedItem!]!
    search(term: String!): SearchResult!
    graphStats: GraphStats!
  }

  # Mutations
  type Mutation {
    # Notes
    createNote(input: CreateNoteInput!): Entity!
    updateNote(id: ID!, input: UpdateEntityInput!): Entity!
    deleteNote(id: ID!): Boolean!

    # Links
    createLink(input: CreateLinkInput!): Link!
    deleteLink(id: ID!): Boolean!

    # Tags
    createTag(name: String!, color: String): Tag!
    deleteTag(id: ID!): Boolean!

    # AI
    generateSummary(id: ID!): Entity!
  }

  # Subscriptions (WebSocket)
  type Subscription {
    entityCreated: Entity!
    entityUpdated: Entity!
    linkCreated: Link!
  }
`;
