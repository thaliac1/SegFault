import mongoose, { Model } from 'mongoose';
import aggregateUser from './schema/aggregateUser.schema';
import { DatabaseAggregateUser } from '../types/types';

/**
 * Mongoose model for the `Aggregate Users` collection.
 *
 * This model is created using the `Aggregate Users` interface and the `aggregateUsers Schema`, representing the
 * `Aggregate Users` collection in the MongoDB database, and provides an interface for interacting with
 * the aggregate information for users.
 *
 * @type {Model<DatabaseAggregateUser>}
 */
const AggregateUserModel: Model<DatabaseAggregateUser> = mongoose.model<DatabaseAggregateUser>(
  'AggregateUser',
  aggregateUser,
);

export default AggregateUserModel;
