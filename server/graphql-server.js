import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";

const typeDefs = `#graphql
  type Author {
    id: ID!
    name: String!
    books: [Book!]!
  }

  type Book {
    id: ID!
    title: String!
    year: Int
    author: Author!
  }

  type Query {
    books: [Book!]!
    book(id: ID!): Book
    authors: [Author!]!
  }

  type Mutation {
    createAuthor(name: String!): Author!
    createBook(title: String!, year: Int, authorId: ID!): Book!
  }
`;

const authors = [
  { id: "1", name: "Лев Толстой" },
  { id: "2", name: "Федор Достоевский" }
];

const books = [
  { id: "1", title: "Война и мир", year: 1869, authorId: "1" },
  { id: "2", title: "Анна Каренина", year: 1877, authorId: "1" },
  { id: "3", title: "Преступление и наказание", year: 1866, authorId: "2" }
];

const resolvers = {
  Query: {
    books: () => books,
    book: (_, { id }) => books.find((book) => book.id === id) ?? null,
    authors: () => authors
  },
  Mutation: {
    createAuthor: (_, { name }) => {
      const newAuthor = { id: String(authors.length + 1), name };
      authors.push(newAuthor);
      return newAuthor;
    },
    createBook: (_, { title, year, authorId }) => {
      const authorExists = authors.some((author) => author.id === authorId);
      if (!authorExists) {
        throw new Error(`Author with id=${authorId} not found`);
      }

      const newBook = {
        id: String(books.length + 1),
        title,
        year: year ?? null,
        authorId
      };
      books.push(newBook);
      return newBook;
    }
  },
  Book: {
    author: (parent) => authors.find((author) => author.id === parent.authorId)
  },
  Author: {
    books: (parent) => books.filter((book) => book.authorId === parent.id)
  }
};

const server = new ApolloServer({ typeDefs, resolvers });

const { url } = await startStandaloneServer(server, {
  listen: { port: 4000 }
});

console.log(`GraphQL server ready at ${url}`);
