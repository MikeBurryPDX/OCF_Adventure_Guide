import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import { readFileSync } from 'fs';
import { join, resolve } from 'path';
import jwt from 'jsonwebtoken';
import resolvers from './resolvers';
import knex from '../database/db';

// Define context type
interface GraphQLContext {
  user: any;
  token: string | null;
  req: any;
  db: typeof knex;
}

// Read schema from file - try multiple paths for compatibility
let typeDefs: string;
try {
  // Try the expected path first
  typeDefs = readFileSync(
    join(__dirname, 'schema.graphql'),
    'utf-8'
  );
} catch (err) {
  // Fallback to resolve from project root
  try {
    typeDefs = readFileSync(
      resolve(process.cwd(), 'dist/graphql/schema.graphql'),
      'utf-8'
    );
  } catch (err2) {
    // Final fallback - check src directory
    typeDefs = readFileSync(
      resolve(process.cwd(), 'src/graphql/schema.graphql'),
      'utf-8'
    );
  }
}

// Context builder function
async function buildContext({ req }: any): Promise<GraphQLContext> {
  // Get the user token from headers
  const token = req.headers.authorization?.replace('Bearer ', '') || null;

  let user = null;

  if (token) {
    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;

      // Get user from database
      user = await knex('users')
        .where('id', decoded.userId)
        .first();

      // Remove sensitive data
      if (user) {
        delete user.password_hash;
        delete user.two_factor_secret;
      }
    } catch (err) {
      // Invalid token, user remains null
    }
  }

  return {
    user,
    token,
    req,
    db: knex
  };
}

// Create Apollo Server with proper typing
export const apolloServer = new ApolloServer<GraphQLContext>({
  typeDefs,
  resolvers,
  introspection: process.env.NODE_ENV !== 'production',
  formatError: (err) => {
    // Log error details in development
    if (process.env.NODE_ENV === 'development') {
      console.error('GraphQL Error:', err);
    }

    // Return user-friendly error
    return {
      message: err.message,
      code: err.extensions?.code || 'INTERNAL_ERROR',
      ...(process.env.NODE_ENV === 'development' && {
        extensions: err.extensions,
        path: err.path
      })
    };
  }
});

// Export middleware for Express integration
export async function createGraphQLMiddleware() {
  await apolloServer.start();

  return expressMiddleware(apolloServer, {
    context: buildContext
  });
}