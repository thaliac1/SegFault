import mongoose, { Model } from 'mongoose';
import aggregateAnswer from './schema/aggregateAnswer.schema';
import { DatabaseAggregateAnswer } from '../types/types';

/**
 * Mongoose model for the `Aggregate Answer` collection.
 *
 * This model is created using the `Aggregate Answer` interface and the `aggregateAnswerSchema`, representing the
 * `Aggregate Answer` collection in the MongoDB database, and provides an interface for interacting with
 * the aggregate information for answers.
 *
 * @type {Model<DatabaseAggregateAnswer>}
 */
const AggregateAnswerModel: Model<DatabaseAggregateAnswer> =
  mongoose.model<DatabaseAggregateAnswer>('AggregateAnswer', aggregateAnswer);

export default AggregateAnswerModel;
