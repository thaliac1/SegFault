import mongoose from 'mongoose';
import UserModel from '../models/users.model';
import AggregateUserModel from '../models/aggregateUser.model';
import {
  DatabaseUser,
  SafeDatabaseUser,
  User,
  UserCredentials,
  UserResponse,
  UsersResponse,
  DatabaseAggregateUser,
  AggregateUserResponse,
} from '../types/types';
import dayjs from 'dayjs';

/**
 * Saves a new user to the database.
 *
 * @param {User} user - The user object to be saved, containing user details like username, password, etc.
 * @returns {Promise<UserResponse>} - Resolves with the saved user object (without the password) or an error message.
 */
export const saveUser = async (user: User): Promise<UserResponse> => {
  try {
    const result: DatabaseUser = await UserModel.create(user);

    if (!result) {
      throw Error('Failed to create user');
    }

    // Remove password field from returned object
    const safeUser: SafeDatabaseUser = {
      _id: result._id,
      username: result.username,
      dateJoined: result.dateJoined,
      biography: result.biography,
    };

    // Adds this user to list of new users & active users
    const today = dayjs().format('YYYY-MM-DD');
    let aggregateResult: DatabaseAggregateUser | null = await AggregateUserModel.findOneAndUpdate(
      { date: today },
      { $addToSet: { newUsers: result.username } },
      { upsert: true, new: true },
    );

    aggregateResult = await AggregateUserModel.findOneAndUpdate(
      { date: today },
      { $addToSet: { activeUsers: result.username } },
      { upsert: true, new: true },
    );

    if (aggregateResult === null) {
      throw new Error('Error when adding aggregate answer data');
    }

    return safeUser;
  } catch (error) {
    return { error: `Error occurred when saving user: ${error}` };
  }
};

/**
 * Retrieves a user from the database by their username.
 *
 * @param {string} username - The username of the user to find.
 * @returns {Promise<UserResponse>} - Resolves with the found user object (without the password) or an error message.
 */
export const getUserByUsername = async (username: string): Promise<UserResponse> => {
  try {
    const user: SafeDatabaseUser | null = await UserModel.findOne({ username }).select('-password');

    if (!user) {
      throw Error('User not found');
    }

    return user;
  } catch (error) {
    return { error: `Error occurred when finding user: ${error}` };
  }
};

/**
 * Retrieves all users from the database.
 * Users documents are returned in the order in which they were created, oldest to newest.
 *
 * @returns {Promise<UsersResponse>} - Resolves with the found user objects (without the passwords) or an error message.
 */
export const getUsersList = async (): Promise<UsersResponse> => {
  try {
    const users: SafeDatabaseUser[] = await UserModel.find().select('-password');

    if (!users) {
      throw Error('Users could not be retrieved');
    }

    return users;
  } catch (error) {
    return { error: `Error occurred when finding users: ${error}` };
  }
};

/**
 * Authenticates a user by verifying their username and password.
 *
 * @param {UserCredentials} loginCredentials - An object containing the username and password.
 * @returns {Promise<UserResponse>} - Resolves with the authenticated user object (without the password) or an error message.
 */
export const loginUser = async (loginCredentials: UserCredentials): Promise<UserResponse> => {
  const { username, password } = loginCredentials;

  try {
    const user: SafeDatabaseUser | null = await UserModel.findOne({ username, password }).select(
      '-password',
    );

    if (!user) {
      throw Error('Authentication failed');
    }

    // Get aggregate of active users for today's date
    const today = dayjs().format('YYYY-MM-DD');
    let aggregateResult: DatabaseAggregateUser | null = await AggregateUserModel.findOne(
      { date: today },
      { upsert: true, new: true },
    );

    if (!aggregateResult) {
      throw Error('Error while logging active users');
    }

    // if username not already in active users, add it
    if (aggregateResult.activeUsers == null || !aggregateResult.activeUsers.includes(username)) {
      aggregateResult = await AggregateUserModel.findOneAndUpdate(
        { date: today },
        { $addToSet: { activeUsers: username } },
        { upsert: true, new: true },
      );
    }

    if (!aggregateResult) {
      throw Error('Error while logging active users');
    }

    return user;
  } catch (error) {
    return { error: `Error occurred when authenticating user: ${error}` };
  }
};

/**
 * Deletes a user from the database by their username.
 *
 * @param {string} username - The username of the user to delete.
 * @returns {Promise<UserResponse>} - Resolves with the deleted user object (without the password) or an error message.
 */
export const deleteUserByUsername = async (username: string): Promise<UserResponse> => {
  try {
    const deletedUser: SafeDatabaseUser | null = await UserModel.findOneAndDelete({
      username,
    }).select('-password');

    if (!deletedUser) {
      throw Error('Error deleting user');
    }

    return deletedUser;
  } catch (error) {
    return { error: `Error occurred when finding user: ${error}` };
  }
};

/**
 * Updates user information in the database.
 *
 * @param {string} username - The username of the user to update.
 * @param {Partial<User>} updates - An object containing the fields to update and their new values.
 * @returns {Promise<UserResponse>} - Resolves with the updated user object (without the password) or an error message.
 */
export const updateUser = async (
  username: string,
  updates: Partial<User>,
): Promise<UserResponse> => {
  try {
    const updatedUser: SafeDatabaseUser | null = await UserModel.findOneAndUpdate(
      { username },
      { $set: updates },
      { new: true },
    ).select('-password');

    if (!updatedUser) {
      throw Error('Error updating user');
    }

    return updatedUser;
  } catch (error) {
    return { error: `Error occurred when updating user: ${error}` };
  }
};

/**
 * Returns the new users and active users for today
 * 
 * @returns {Promise<AggregateUserResponse>} - Response with the Aggregate User object for today
 */
export const getAggregateUser = async (
): Promise<AggregateUserResponse> => {
  try {
    const today = dayjs().format('YYYY-MM-DD');
    
      const aggregateResult: DatabaseAggregateUser | null = await AggregateUserModel.findOne({
        date: today,
      });
  
      // If there are no results, return an empty array for newUsers and activeUsers
      if (aggregateResult === null) {
        const emptyResult: DatabaseAggregateUser = await AggregateUserModel.create({
          date: new Date(today),
          newUsers: [],
          activeUsers: [],
        })

        return emptyResult;
      }

      return aggregateResult;
  } catch (error) {
    return { error: `Error occurred when fetching Aggregate user data for today: ${error}`};
  }
}
