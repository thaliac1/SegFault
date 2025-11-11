import { Schema } from 'mongoose';

/**
 * Mongoose schema for the Aggregate Question collection.
 *
 * This schema defines the structure for storing aggregate data on questions in the database.
 * Each aggregate document includes the following fields:
 * - `newQuestions`: The number of new questions.
 * - `date`: The date.
 */
const aggregateQuestion: Schema = new Schema(
  {
    date: { type: String, required: true },
    newQuestions: { type: Number, default: 0 },
  },
  { collection: 'AggregateQuestion' },
);

export default aggregateQuestion;
