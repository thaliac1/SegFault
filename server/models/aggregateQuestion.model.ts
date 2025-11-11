import mongoose, { Model } from 'mongoose';
import aggregateQuestion from './schema/aggregateQuestion.schema';
import { DatabaseAggregateQuestion } from '../types/types';

/**
 * Mongoose model for the `Aggregate Question` collection.
 *
 * This model is created using the `Aggregate Question` interface and the `aggregateQuestionSchema`, representing the
 * `Aggregate Question` collection in the MongoDB database, and provides an interface for interacting with
 * the aggregate information for questions.
 *
 * @type {Model<DatabaseAggregateQuestion>}
 */
const AggregateQuestionModel: Model<DatabaseAggregateQuestion> =
  mongoose.model<DatabaseAggregateQuestion>('AggregateQuestion', aggregateQuestion);

export default AggregateQuestionModel;
