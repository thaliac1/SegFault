import { Request } from 'express';
import { ObjectId } from 'mongodb';

/**
 * Represents aggregate data of questions.
 * - `newQuestions`: the number of new questions on the given date
 * - `date`: the date
 */
export interface AggregateQuestion {
  newQuestions: number;
  date: Date;
}

/**
 * Represents an aggregate question entry stored in the database.
 * - `_id`: The unique identifier of the aggregate entry.
 * - `newQuestions`: The number of new questions on the given date
 * - `date`: The date for this aggregate.
 */
export interface DatabaseAggregateQuestion extends AggregateQuestion {
  _id: ObjectId;
}

/**
 * Interface extending the request body for adding or updating daily question stats.
 * - `newQuestions`: The number of new questions recorded on the given date
 * - `date`: The date
 */
export interface AddAggregateQuestionRequest extends Request {
  body: {
    newQuestions: number;
    date: Date;
  };
}

/**
 * Type representing possible responses for a question aggregate operation.
 * - Either a `DatabaseAggregateQuestion` object or an error message.
 */
export type AggregateQuestionResponse = DatabaseAggregateQuestion | { error: string };
