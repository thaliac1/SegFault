import { Request } from 'express';
import { ObjectId } from 'mongodb';

/**
 * Represents aggregate data of users.
 * - `newUsers`: the list of new users on the given date
 * - `activeUsers`: the list of active users on the given date
 * - `date`: the date
 */
export interface AggregateUser {
  newUsers: [string];
  activeUsers: [string];
  date: Date;
}
/**
 * Represents an aggregate user entry stored in the database.
 * - `_id`: The unique identifier of the aggregate entry.
 * - `newUsers`: The list of new users on the given date
 * - `activeUsers`: The list of active users on the given date
 * - `date`: The date for this aggregate.
 */
export interface DatabaseAggregateUser extends AggregateUser {
  _id: ObjectId;
}

/**
 * Interface extending the request body for updating newUser stats.
 * - `newUser`: The new user created
 * - `date`: The date
 */
export interface AddAggregateNewUserRequest extends Request {
  body: {
    newUser: string;
    date: Date;
  };
}

/**
 * Interface extending the request body for updating activeUser stats.
 * - `activeUser`: The nuser that was active
 * - `date`: The date
 */
export interface AddAggregateActiveUserRequest extends Request {
  body: {
    activeUser: string;
    date: Date;
  };
}

/**
 * Type representing possible responses for a user aggregate operation.
 * - Either a `DatabaseAggregateUser` object or an error message.
 */
export type AggregateUserResponse = DatabaseAggregateUser | { error: string };
