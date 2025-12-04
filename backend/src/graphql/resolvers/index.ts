import { mergeResolvers } from '@graphql-tools/merge';
import userResolvers from './user.resolver';
import authResolvers from './auth.resolver';
import crewResolvers from './crew.resolver';
import boothResolvers from './booth.resolver';
import poiResolvers from './poi.resolver';
import notificationResolvers from './notification.resolver';
import scalarResolvers from './scalars';

const resolvers: any = mergeResolvers([
  scalarResolvers,
  authResolvers,
  userResolvers,
  crewResolvers,
  boothResolvers,
  poiResolvers,
  notificationResolvers
]);

export default resolvers;