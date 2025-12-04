import { GraphQLScalarType, Kind } from 'graphql';

const dateTimeScalar = new GraphQLScalarType({
  name: 'DateTime',
  description: 'Date time scalar type',
  serialize(value: any) {
    return value instanceof Date ? value.toISOString() : value;
  },
  parseValue(value: any) {
    return new Date(value);
  },
  parseLiteral(ast) {
    if (ast.kind === Kind.STRING) {
      return new Date(ast.value);
    }
    return null;
  },
});

const jsonScalar: GraphQLScalarType = new GraphQLScalarType({
  name: 'JSON',
  description: 'JSON scalar type',
  serialize(value: any) {
    return value;
  },
  parseValue(value: any) {
    return value;
  },
  parseLiteral(ast): any {
    switch (ast.kind) {
      case Kind.STRING:
      case Kind.BOOLEAN:
        return ast.value;
      case Kind.INT:
      case Kind.FLOAT:
        return parseFloat(ast.value);
      case Kind.OBJECT: {
        const value: any = Object.create(null);
        ast.fields.forEach((field) => {
          value[field.name.value] = parseLiteralJson(field.value);
        });
        return value;
      }
      case Kind.LIST:
        return ast.values.map((n) => parseLiteralJson(n));
      default:
        return null;
    }
  },
});

function parseLiteralJson(ast: any): any {
  switch (ast.kind) {
    case Kind.STRING:
    case Kind.BOOLEAN:
      return ast.value;
    case Kind.INT:
    case Kind.FLOAT:
      return parseFloat(ast.value);
    case Kind.OBJECT: {
      const value: any = Object.create(null);
      ast.fields.forEach((field: any) => {
        value[field.name.value] = parseLiteralJson(field.value);
      });
      return value;
    }
    case Kind.LIST:
      return ast.values.map((n: any) => parseLiteralJson(n));
    default:
      return null;
  }
}

export default {
  DateTime: dateTimeScalar,
  JSON: jsonScalar,
  Upload: new GraphQLScalarType({
    name: 'Upload',
    description: 'File upload scalar type'
  })
};