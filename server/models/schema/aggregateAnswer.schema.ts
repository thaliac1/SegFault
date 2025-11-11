import { Schema } from 'mongoose';
/**
 * Mongoose schema for the Agreggate Answer collection.
 *
 * This schema defines the structure for storing agreggate data on answers in the database.
 * Each aggeregate document includes the following fields:
 * - `newAnswers`: The number of new answers.
 */
const aggregateAnswer: Schema = new Schema(
  {
    date: { type: String, required: true },
    newAnswers: { type: Number, default: 0 },
  },
  { collection: 'AggregateAnswer' },
);

export default aggregateAnswer;
