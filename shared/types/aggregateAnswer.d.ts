import { Request } from 'express';
import { ObjectId } from 'mongodb';

/**
 * Represents aggregate data of answers.
 * - `newAnswers`: the number of new answers on the given date
 * - `date`: the date
 */
export interface AggregateAnswer {
  newAnswers: number;
  date: Date;
}
/**
 * Represents an aggregate answer entry stored in the database.
 * - `_id`: The unique identifier of the aggregate entry.
 * - `newAnswers`: The number of new answers on the given date
 * - `date`: The date for this aggregate.
 */
export interface DatabaseAggregateAnswer extends AggregateAnswer {
  _id: ObjectId;
}

/**
 * Interface extending the request body for adding or updating daily answer stats.
 * - `newAnswers`: The number of new answers recorded on the given date
 * - `date`: The date
 */
export interface AddAggregateAnswerRequest extends Request {
  body: {
    newAnswers: number;
    date: Date;
  };
}

/**
 * Type representing possible responses for an answer aggregate operation.
 * - Either a `DatabaseAggregateAnswer` object or an error message.
 */
export type AggregateAnswerResponse = DatabaseAggregateAnswer | { error: string };
