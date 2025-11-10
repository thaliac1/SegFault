import { Schema } from 'mongoose';
/**
 * Mongoose schema for the Agreggate User collection.
 *
 * This schema defines the structure for storing number of users in the database, 
 * both active and newly created.
 * Each aggeregate document includes the following fields:
 * - `newUsers`: The list of users created today
 * - `activeUsers`: The list of active users for the day.
 */
const aggregateUser: Schema = new Schema(
  {
    date: { type: String, required: true },
    newUsers: { type: [String], default: [] },
    activeUsers: { type: [String], default: [] },
  },
  { collection: 'AggregateUsers' },
);

export default aggregateUser;