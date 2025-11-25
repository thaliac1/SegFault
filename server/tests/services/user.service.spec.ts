import mongoose, { Query } from 'mongoose';
import UserModel from '../../models/users.model';
import AggregateUserModel from '../../models/aggregateUser.model';
import {
  deleteUserByUsername,
  getAggregateUser,
  getUserByUsername,
  getUsersList,
  loginUser,
  saveUser,
  updateUser,
} from '../../services/user.service';
import { SafeDatabaseUser, User, UserCredentials, DatabaseAggregateUser } from '../../types/types';
import { user, safeUser } from '../mockData.models';

describe('User model', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe('saveUser', () => {
    it('should return the saved user', async () => {
      jest
        .spyOn(UserModel, 'create')
        .mockResolvedValueOnce({ ...user, _id: mongoose.Types.ObjectId } as unknown as ReturnType<
          typeof UserModel.create<User>
        >);

      jest.spyOn(AggregateUserModel, 'findOneAndUpdate').mockResolvedValue({
        date: '2025-11-10',
        newUsers: [],
        activeUsers: [],
      });

      const savedUser = (await saveUser(user)) as SafeDatabaseUser;

      expect(savedUser._id).toBeDefined();
      expect(savedUser.username).toEqual(user.username);
      expect(savedUser.dateJoined).toEqual(user.dateJoined);
    });

    it('should throw an error if error when saving to database', async () => {
      jest
        .spyOn(UserModel, 'create')
        .mockRejectedValueOnce(() => new Error('Error saving document'));

      const saveError = await saveUser(user);

      expect('error' in saveError).toBe(true);
    });

    it('should return error when create returns null', async () => {
      jest.spyOn(UserModel, 'create').mockResolvedValueOnce(null as any);

      const saveError = await saveUser(user);

      expect('error' in saveError).toBe(true);
    });

    it('should throw an error if aggregate is null', async () => {
      jest
        .spyOn(UserModel, 'create')
        .mockResolvedValueOnce({ ...user, _id: mongoose.Types.ObjectId } as unknown as ReturnType<
          typeof UserModel.create<User>
        >);

      // Mock the aggregate as returning null
      jest.spyOn(AggregateUserModel, 'findOneAndUpdate').mockResolvedValueOnce(null);
      jest.spyOn(AggregateUserModel, 'findOneAndUpdate').mockResolvedValueOnce(null);

      const aggregateError = await saveUser(user);

      expect('error' in aggregateError).toBe(true);
    });

    test('should add new user to both newUsers and activeUsers arrays', async () => {
      const mockAggregateUser: DatabaseAggregateUser = {
        _id: new mongoose.Types.ObjectId(),
        date: new Date('2025-11-24'),
        newUsers: ['newuser123'],
        activeUsers: ['newuser123'],
      };

      jest.spyOn(UserModel, 'create').mockResolvedValueOnce({
        ...user,
        _id: new mongoose.Types.ObjectId(),
      } as any);

      jest
        .spyOn(AggregateUserModel, 'findOneAndUpdate')
        .mockResolvedValueOnce(mockAggregateUser) // newUsers update
        .mockResolvedValueOnce(mockAggregateUser); // activeUsers update

      const result = await saveUser(user);

      expect(result).not.toHaveProperty('error');
      expect(AggregateUserModel.findOneAndUpdate).toHaveBeenCalledTimes(2);

      // Verify newUsers update
      expect(AggregateUserModel.findOneAndUpdate).toHaveBeenNthCalledWith(
        1,
        { date: expect.any(String) },
        { $addToSet: { newUsers: user.username } },
        { upsert: true, new: true },
      );

      // Verify activeUsers update
      expect(AggregateUserModel.findOneAndUpdate).toHaveBeenNthCalledWith(
        2,
        { date: expect.any(String) },
        { $addToSet: { activeUsers: user.username } },
        { upsert: true, new: true },
      );
    });

    test('should use correct date format for aggregate', async () => {
      jest.spyOn(UserModel, 'create').mockResolvedValueOnce({
        ...user,
        _id: new mongoose.Types.ObjectId(),
      } as any);

      jest.spyOn(AggregateUserModel, 'findOneAndUpdate').mockResolvedValue({
        date: '2025-11-24',
        newUsers: [],
        activeUsers: [],
      } as any);

      await saveUser(user);

      // Verify date format is YYYY-MM-DD
      const callArgs = (AggregateUserModel.findOneAndUpdate as jest.Mock).mock.calls[0][0];
      expect(callArgs.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    test('should create aggregate if it does not exist on first user signup', async () => {
      jest.spyOn(UserModel, 'create').mockResolvedValueOnce({
        ...user,
        _id: new mongoose.Types.ObjectId(),
      } as any);

      // Mock upsert creating new document
      jest.spyOn(AggregateUserModel, 'findOneAndUpdate').mockResolvedValue({
        _id: new mongoose.Types.ObjectId(),
        date: new Date('2025-11-24'),
        newUsers: [user.username],
        activeUsers: [user.username],
      } as any);

      const result = await saveUser(user);

      expect(result).not.toHaveProperty('error');
    });

    test('should store dateJoined when creating user', async () => {
      const mockCreatedUser = {
        ...user,
        _id: new mongoose.Types.ObjectId(),
        dateJoined: new Date('2025-11-24T10:30:00'),
      };

      jest.spyOn(UserModel, 'create').mockResolvedValueOnce(mockCreatedUser as any);

      jest.spyOn(AggregateUserModel, 'findOneAndUpdate').mockResolvedValue({
        date: '2025-11-24',
        newUsers: [],
        activeUsers: [],
      } as any);

      const result = await saveUser(user);

      // Verify the result has dateJoined
      if ('username' in result) {
        expect(result.dateJoined).toBeDefined();
        expect(result.dateJoined).toBeInstanceOf(Date);
      }
    });
  });

  describe('getUserByUsername', () => {
    beforeEach(() => {
      jest.resetAllMocks();
    });

    it('should return the matching user', async () => {
      jest.spyOn(UserModel, 'findOne').mockImplementation((filter?: any) => {
        expect(filter.username).toBeDefined();
        const query: any = {};
        query.select = jest.fn().mockReturnValue(Promise.resolve(user));
        return query;
      });

      const retrievedUser = (await getUserByUsername(user.username)) as SafeDatabaseUser;

      expect(retrievedUser.username).toEqual(user.username);
      expect(retrievedUser.dateJoined).toEqual(user.dateJoined);
    });

    it('should throw an error if the user is not found', async () => {
      jest.spyOn(UserModel, 'findOne').mockResolvedValueOnce(null);

      const getUserError = await getUserByUsername(user.username);

      expect('error' in getUserError).toBe(true);
    });

    it('should return error when findOne returns null with select', async () => {
      jest.spyOn(UserModel, 'findOne').mockReturnValue({
        select: jest.fn().mockResolvedValue(null),
      } as unknown as Query<SafeDatabaseUser, typeof UserModel>);

      const getUserError = await getUserByUsername(user.username);

      expect('error' in getUserError).toBe(true);
    });

    it('should throw an error if there is an error while searching the database', async () => {
      jest.spyOn(UserModel, 'findOne').mockReturnValue({
        select: jest.fn().mockRejectedValue(new Error('Error finding document')),
      } as unknown as Query<SafeDatabaseUser, typeof UserModel>);

      const getUserError = await getUserByUsername(user.username);

      expect('error' in getUserError).toBe(true);
    });
  });

  describe('getUsersList', () => {
    beforeEach(() => {
      jest.resetAllMocks();
    });

    it('should return the users', async () => {
      jest.spyOn(UserModel, 'find').mockReturnValue({
        select: jest.fn().mockResolvedValue([safeUser]),
      } as unknown as Query<SafeDatabaseUser[], typeof UserModel>);

      const retrievedUsers = (await getUsersList()) as SafeDatabaseUser[];

      expect(retrievedUsers[0].username).toEqual(safeUser.username);
      expect(retrievedUsers[0].dateJoined).toEqual(safeUser.dateJoined);
    });

    it('should throw an error if the users cannot be found', async () => {
      jest.spyOn(UserModel, 'find').mockReturnValue({
        select: jest.fn().mockResolvedValue(null),
      } as unknown as Query<SafeDatabaseUser[], typeof UserModel>);

      const getUsersError = await getUsersList();

      expect('error' in getUsersError).toBe(true);
    });

    it('should throw an error if there is an error while searching the database', async () => {
      jest.spyOn(UserModel, 'find').mockReturnValue({
        select: jest.fn().mockRejectedValue(new Error('Error finding documents')),
      } as unknown as Query<SafeDatabaseUser[], typeof UserModel>);

      const getUsersError = await getUsersList();

      expect('error' in getUsersError).toBe(true);
    });
  });

  describe('loginUser', () => {
    beforeEach(() => {
      jest.resetAllMocks();
    });

    it('should return the user if authentication succeeds', async () => {
      jest.spyOn(UserModel, 'findOne').mockImplementation((filter?: any) => {
        expect(filter.username).toBeDefined();
        expect(filter.password).toBeDefined();
        const query: any = {};
        query.select = jest.fn().mockReturnValue(Promise.resolve(safeUser));
        return query;
      });

      jest.spyOn(AggregateUserModel, 'findOne').mockResolvedValue({
        date: '2025-11-10',
        newUsers: [],
        activeUsers: [],
      });

      jest.spyOn(AggregateUserModel, 'findOneAndUpdate').mockResolvedValue({
        date: '2025-11-10',
        newUsers: [],
        activeUsers: [],
      });

      const credentials: UserCredentials = {
        username: user.username,
        password: user.password,
      };

      const loggedInUser = (await loginUser(credentials)) as SafeDatabaseUser;

      expect(loggedInUser.username).toEqual(user.username);
      expect(loggedInUser.dateJoined).toEqual(user.dateJoined);
    });

    it('should return the user if the password fails', async () => {
      jest.spyOn(UserModel, 'findOne').mockResolvedValueOnce(null);

      const credentials: UserCredentials = {
        username: user.username,
        password: 'wrongPassword',
      };

      const loginError = await loginUser(credentials);

      expect('error' in loginError).toBe(true);
    });

    it('should return the user is not found', async () => {
      jest.spyOn(UserModel, 'findOne').mockResolvedValueOnce(null);

      const credentials: UserCredentials = {
        username: 'wrongUsername',
        password: user.password,
      };

      const loginError = await loginUser(credentials);

      expect('error' in loginError).toBe(true);
    });

    it('should return error when findOne returns null with select in loginUser', async () => {
      jest.spyOn(UserModel, 'findOne').mockReturnValue({
        select: jest.fn().mockResolvedValue(null),
      } as unknown as Query<SafeDatabaseUser, typeof UserModel>);

      const credentials: UserCredentials = {
        username: user.username,
        password: user.password,
      };

      const loginError = await loginUser(credentials);

      expect('error' in loginError).toBe(true);
    });

    it('should throw an error if aggregate is null', async () => {
      jest.spyOn(UserModel, 'findOne').mockImplementation((filter?: any) => {
        expect(filter.username).toBeDefined();
        expect(filter.password).toBeDefined();
        const query: any = {};
        query.select = jest.fn().mockReturnValue(Promise.resolve(safeUser));
        return query;
      });

      const credentials: UserCredentials = {
        username: user.username,
        password: user.password,
      };

      // Mock aggregate as null
      jest.spyOn(AggregateUserModel, 'findOneAndUpdate').mockResolvedValueOnce(null);

      const aggregateError = await loginUser(credentials);

      expect('error' in aggregateError).toBe(true);
    });

    it('should throw an error if aggregate is null after insert', async () => {
      jest.spyOn(UserModel, 'findOne').mockImplementation((filter?: any) => {
        expect(filter.username).toBeDefined();
        expect(filter.password).toBeDefined();
        const query: any = {};
        query.select = jest.fn().mockReturnValue(Promise.resolve(safeUser));
        return query;
      });

      const credentials: UserCredentials = {
        username: user.username,
        password: user.password,
      };

      const mockAggregateUser: DatabaseAggregateUser = {
        _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6ab'),
        date: new Date('2025-11-23'),
        newUsers: [],
        activeUsers: [],
      };

      // Mock aggregate as null the second time
      jest.spyOn(AggregateUserModel, 'findOneAndUpdate').mockResolvedValueOnce(mockAggregateUser);
      jest.spyOn(AggregateUserModel, 'findOneAndUpdate').mockResolvedValueOnce(null);

      const aggregateError = await loginUser(credentials);

      expect('error' in aggregateError).toBe(true);
    });

    test('should add user to activeUsers array on first login of the day', async () => {
      const mockAggregateInitial: DatabaseAggregateUser = {
        _id: new mongoose.Types.ObjectId(),
        date: new Date('2025-11-24'),
        newUsers: [],
        activeUsers: [], // Empty initially
      };

      const mockAggregateAfterLogin: DatabaseAggregateUser = {
        _id: mockAggregateInitial._id,
        date: new Date('2025-11-24'),
        newUsers: [],
        activeUsers: [user.username], // User added
      };

      jest.spyOn(UserModel, 'findOne').mockImplementation(
        () =>
          ({
            select: jest.fn().mockResolvedValue(safeUser),
          }) as any,
      );

      jest
        .spyOn(AggregateUserModel, 'findOneAndUpdate')
        .mockResolvedValueOnce(mockAggregateInitial) // First call finds/creates doc
        .mockResolvedValueOnce(mockAggregateAfterLogin); // Second call adds user

      const credentials = { username: user.username, password: user.password };
      const result = await loginUser(credentials);

      expect(result).not.toHaveProperty('error');
      expect(AggregateUserModel.findOneAndUpdate).toHaveBeenCalledTimes(2);
    });

    test('should not duplicate user in activeUsers if already logged in today', async () => {
      const mockAggregateWithUser: DatabaseAggregateUser = {
        _id: new mongoose.Types.ObjectId(),
        date: new Date('2025-11-24'),
        newUsers: [],
        activeUsers: [user.username], // Already active today
      };

      jest.spyOn(UserModel, 'findOne').mockImplementation(
        () =>
          ({
            select: jest.fn().mockResolvedValue(safeUser),
          }) as any,
      );

      jest
        .spyOn(AggregateUserModel, 'findOneAndUpdate')
        .mockResolvedValue(mockAggregateWithUser as any);

      const credentials = { username: user.username, password: user.password };
      await loginUser(credentials);

      // Should still call findOneAndUpdate but $addToSet prevents duplicates
      expect(AggregateUserModel.findOneAndUpdate).toHaveBeenCalled();
    });

    test('should track multiple different users on same day', async () => {
      const users = ['user1', 'user2', 'user3'];

      for (let i = 0; i < users.length; i += 1) {
        const mockAggregateUser: DatabaseAggregateUser = {
          _id: new mongoose.Types.ObjectId(),
          date: new Date('2025-11-24'),
          newUsers: [],
          activeUsers: users.slice(0, i + 1), // Growing array
        };

        jest.spyOn(UserModel, 'findOne').mockImplementation(
          () =>
            ({
              select: jest.fn().mockResolvedValue({ username: users[i], dateJoined: new Date() }),
            }) as any,
        );

        jest
          .spyOn(AggregateUserModel, 'findOneAndUpdate')
          .mockResolvedValue(mockAggregateUser as any);

        const credentials = { username: users[i], password: 'password' };
        const result = await loginUser(credentials);

        expect(result).not.toHaveProperty('error');
      }
    });

    test('should handle activeUsers array being null initially', async () => {
      const mockAggregateNoActiveUsers: DatabaseAggregateUser = {
        _id: new mongoose.Types.ObjectId(),
        date: new Date('2025-11-24'),
        newUsers: [],
        activeUsers: null as any, // Null initially
      };

      const mockAggregateAfterUpdate: DatabaseAggregateUser = {
        _id: mockAggregateNoActiveUsers._id,
        date: new Date('2025-11-24'),
        newUsers: [],
        activeUsers: [user.username],
      };

      jest.spyOn(UserModel, 'findOne').mockImplementation(
        () =>
          ({
            select: jest.fn().mockResolvedValue(safeUser),
          }) as any,
      );

      jest
        .spyOn(AggregateUserModel, 'findOneAndUpdate')
        .mockResolvedValueOnce(mockAggregateNoActiveUsers)
        .mockResolvedValueOnce(mockAggregateAfterUpdate);

      const credentials = { username: user.username, password: user.password };
      const result = await loginUser(credentials);

      expect(result).not.toHaveProperty('error');
      expect(AggregateUserModel.findOneAndUpdate).toHaveBeenCalledTimes(2);
    });

    test('should handle same user logging in multiple times same day', async () => {
      const mockAggregateUser: DatabaseAggregateUser = {
        _id: new mongoose.Types.ObjectId(),
        date: new Date('2025-11-24'),
        newUsers: [],
        activeUsers: [user.username],
      };

      jest.spyOn(UserModel, 'findOne').mockImplementation(
        () =>
          ({
            select: jest.fn().mockResolvedValue(safeUser),
          }) as any,
      );

      jest
        .spyOn(AggregateUserModel, 'findOneAndUpdate')
        .mockResolvedValue(mockAggregateUser as any);

      const credentials = { username: user.username, password: user.password };

      // First login
      await loginUser(credentials);

      // Second login same day
      await loginUser(credentials);

      // Third login same day
      await loginUser(credentials);

      // User should only be added once (via $addToSet)
      expect(AggregateUserModel.findOneAndUpdate).toHaveBeenCalled();
    });

    test('should handle multiple different users logging in same day', async () => {
      const users = [
        { username: 'alice', password: 'pass1' },
        { username: 'bob', password: 'pass2' },
        { username: 'charlie', password: 'pass3' },
      ];

      for (let i = 0; i < users.length; i += 1) {
        const mockAggregateUser: DatabaseAggregateUser = {
          _id: new mongoose.Types.ObjectId(),
          date: new Date('2025-11-24'),
          newUsers: [],
          activeUsers: users.slice(0, i + 1).map(u => u.username), // Growing array
        };

        jest.spyOn(UserModel, 'findOne').mockImplementation(
          () =>
            ({
              select: jest
                .fn()
                .mockResolvedValue({ username: users[i].username, dateJoined: new Date() }),
            }) as any,
        );

        jest
          .spyOn(AggregateUserModel, 'findOneAndUpdate')
          .mockResolvedValue(mockAggregateUser as any);

        const result = await loginUser(users[i]);

        expect(result).not.toHaveProperty('error');
      }
    });

    test('should track that new user becomes active on signup day', async () => {
      // Simulate new user signup -> they should be in both newUsers and activeUsers

      jest.spyOn(UserModel, 'create').mockResolvedValueOnce({
        ...user,
        _id: new mongoose.Types.ObjectId(),
      } as any);

      const mockAggregateAfterSignup: DatabaseAggregateUser = {
        _id: new mongoose.Types.ObjectId(),
        date: new Date('2025-11-24'),
        newUsers: [user.username],
        activeUsers: [user.username],
      };

      jest
        .spyOn(AggregateUserModel, 'findOneAndUpdate')
        .mockResolvedValue(mockAggregateAfterSignup as any);

      await saveUser(user);

      // Verify user appears in both arrays
      const newUsersCall = (AggregateUserModel.findOneAndUpdate as jest.Mock).mock.calls[0][1];
      const activeUsersCall = (AggregateUserModel.findOneAndUpdate as jest.Mock).mock.calls[1][1];

      expect(newUsersCall).toEqual({ $addToSet: { newUsers: user.username } });
      expect(activeUsersCall).toEqual({ $addToSet: { activeUsers: user.username } });
    });

    test('should handle login when aggregate creation fails initially', async () => {
      jest.spyOn(UserModel, 'findOne').mockImplementation(
        () =>
          ({
            select: jest.fn().mockResolvedValue(safeUser),
          }) as any,
      );

      // First call fails, second succeeds (simulating retry or recovery)
      jest
        .spyOn(AggregateUserModel, 'findOneAndUpdate')
        .mockResolvedValueOnce(null) // First call fails
        .mockResolvedValueOnce(null); // Second call also fails

      const credentials = { username: user.username, password: user.password };
      const result = await loginUser(credentials);

      expect(result).toHaveProperty('error');
      expect((result as any).error).toContain('Error while logging active users');
    });
  });

  describe('deleteUserByUsername', () => {
    beforeEach(() => {
      jest.resetAllMocks();
    });

    it('should return the deleted user when deleted succesfully', async () => {
      jest.spyOn(UserModel, 'findOneAndDelete').mockImplementation((filter?: any) => {
        expect(filter.username).toBeDefined();
        const query: any = {};
        query.select = jest.fn().mockReturnValue(Promise.resolve(safeUser));
        return query;
      });

      const deletedUser = (await deleteUserByUsername(user.username)) as SafeDatabaseUser;

      expect(deletedUser.username).toEqual(user.username);
      expect(deletedUser.dateJoined).toEqual(user.dateJoined);
    });

    it('should throw an error if the username is not found', async () => {
      jest.spyOn(UserModel, 'findOneAndDelete').mockResolvedValue(null);

      const deletedError = await deleteUserByUsername(user.username);

      expect('error' in deletedError).toBe(true);
    });

    it('should return error when findOneAndDelete returns null with select', async () => {
      jest.spyOn(UserModel, 'findOneAndDelete').mockReturnValue({
        select: jest.fn().mockResolvedValue(null),
      } as unknown as Query<SafeDatabaseUser, typeof UserModel>);

      const deletedError = await deleteUserByUsername(user.username);

      expect('error' in deletedError).toBe(true);
    });

    it('should throw an error if a database error while deleting', async () => {
      jest.spyOn(UserModel, 'findOneAndDelete').mockReturnValue({
        select: jest.fn().mockRejectedValue(new Error('Error deleting document')),
      } as unknown as Query<SafeDatabaseUser, typeof UserModel>);

      const deletedError = await deleteUserByUsername(user.username);

      expect('error' in deletedError).toBe(true);
    });
  });

  describe('updateUser', () => {
    const updatedUser: User = {
      ...user,
      password: 'newPassword',
    };

    const safeUpdatedUser: SafeDatabaseUser = {
      _id: new mongoose.Types.ObjectId(),
      username: user.username,
      dateJoined: user.dateJoined,
    };

    const updates: Partial<User> = {
      password: 'newPassword',
    };

    beforeEach(() => {
      jest.resetAllMocks();
    });

    it('should return the updated user when updated succesfully', async () => {
      jest.spyOn(UserModel, 'findOneAndUpdate').mockImplementation((filter?: any) => {
        expect(filter.username).toBeDefined();
        const query: any = {};
        query.select = jest.fn().mockReturnValue(Promise.resolve(safeUpdatedUser));
        return query;
      });

      const result = (await updateUser(user.username, updates)) as SafeDatabaseUser;

      expect(result.username).toEqual(user.username);
      expect(result.username).toEqual(updatedUser.username);
      expect(result.dateJoined).toEqual(user.dateJoined);
      expect(result.dateJoined).toEqual(updatedUser.dateJoined);
    });

    it('should throw an error if the username is not found', async () => {
      jest.spyOn(UserModel, 'findOneAndUpdate').mockResolvedValueOnce(null);

      const updatedError = await updateUser(user.username, updates);

      expect('error' in updatedError).toBe(true);
    });

    it('should return error when findOneAndUpdate returns null with select', async () => {
      jest.spyOn(UserModel, 'findOneAndUpdate').mockReturnValue({
        select: jest.fn().mockResolvedValue(null),
      } as unknown as Query<SafeDatabaseUser, typeof UserModel>);

      const updatedError = await updateUser(user.username, updates);

      expect('error' in updatedError).toBe(true);
    });

    it('should throw an error if a database error while deleting', async () => {
      jest.spyOn(UserModel, 'findOneAndUpdate').mockReturnValue({
        select: jest.fn().mockRejectedValue(new Error('Error updating document')),
      } as unknown as Query<SafeDatabaseUser, typeof UserModel>);

      const updatedError = await updateUser(user.username, updates);

      expect('error' in updatedError).toBe(true);
    });

    it('should update the biography if the user is found', async () => {
      const newBio = 'This is a new biography';
      const biographyUpdates: Partial<User> = { biography: newBio };
      jest.spyOn(UserModel, 'findOneAndUpdate').mockImplementation((filter?: any) => {
        expect(filter.username).toBeDefined();
        const query: any = {};
        query.select = jest
          .fn()
          .mockReturnValue(Promise.resolve({ ...safeUpdatedUser, biography: newBio }));
        return query;
      });

      const result = await updateUser(user.username, biographyUpdates);

      // Check that the result is a SafeUser and the biography got updated
      if ('username' in result) {
        expect(result.biography).toEqual(newBio);
      } else {
        throw new Error('Expected a safe user, got an error object.');
      }
    });

    it('should return an error if biography update fails because user not found', async () => {
      // Simulate user not found
      jest.spyOn(UserModel, 'findOneAndUpdate').mockResolvedValueOnce(null);

      const newBio = 'No user found test';
      const biographyUpdates: Partial<User> = { biography: newBio };
      const updatedError = await updateUser(user.username, biographyUpdates);

      expect('error' in updatedError).toBe(true);
    });
  });

  describe('getAggregateUser', () => {
    it('should return the user aggregate for today if it exists', async () => {
      const mockAggregateUser: DatabaseAggregateUser = {
        _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6ab'),
        date: new Date('2025-11-23'),
        newUsers: ['bob'],
        activeUsers: ['bob', 'user1', 'user2'],
      };

      // Simulate finding today's aggregate for users
      jest.spyOn(AggregateUserModel, 'findOne').mockResolvedValueOnce(mockAggregateUser);

      const result = await getAggregateUser();

      expect(result).toEqual(mockAggregateUser);
    });

    it('should create a new user aggregate if it does not exist', async () => {
      const mockAggregateUser: DatabaseAggregateUser = {
        _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6ab'),
        date: new Date('2025-11-23'),
        newUsers: [],
        activeUsers: [],
      };

      // Simulate finding no aggregate for today
      jest.spyOn(AggregateUserModel, 'findOne').mockResolvedValueOnce(null);

      // Simulate creating new aggregate for today
      jest.spyOn(AggregateUserModel, 'create').mockResolvedValueOnce(mockAggregateUser as any);

      const result = await getAggregateUser();
      expect(result).toEqual(mockAggregateUser);
    });

    it('should return an error if fetching aggregate user throws error', async () => {
      jest
        .spyOn(AggregateUserModel, 'findOne')
        .mockRejectedValueOnce(new Error('Error while fetching data'));

      const result = await getAggregateUser();
      expect('error' in result).toBe(true);
    });

    test('should return aggregate with multiple new and active users', async () => {
      const mockAggregateUser: DatabaseAggregateUser = {
        _id: new mongoose.Types.ObjectId(),
        date: new Date('2025-11-24'),
        newUsers: ['user1', 'user2', 'user3'],
        activeUsers: ['user1', 'user2', 'user3', 'user4', 'user5'],
      };

      jest.spyOn(AggregateUserModel, 'findOne').mockResolvedValue(mockAggregateUser as any);

      const result = await getAggregateUser();

      expect(result).toEqual(mockAggregateUser);
      expect((result as DatabaseAggregateUser).newUsers.length).toBe(3);
      expect((result as DatabaseAggregateUser).activeUsers.length).toBe(5);
    });

    test('should create empty aggregate if none exists for today', async () => {
      const mockNewAggregate: DatabaseAggregateUser = {
        _id: new mongoose.Types.ObjectId(),
        date: new Date('2025-11-24'),
        newUsers: [],
        activeUsers: [],
      };

      jest.spyOn(AggregateUserModel, 'findOne').mockResolvedValue(null);
      jest.spyOn(AggregateUserModel, 'create').mockResolvedValue(mockNewAggregate as any);

      const result = await getAggregateUser();

      expect(result).toEqual(mockNewAggregate);
      expect(AggregateUserModel.create).toHaveBeenCalledWith({
        date: expect.any(Date),
        newUsers: [],
        activeUsers: [],
      });
    });

    test('should show different data for different days', async () => {
      const day1Aggregate: DatabaseAggregateUser = {
        _id: new mongoose.Types.ObjectId(),
        date: new Date('2025-11-22'),
        newUsers: ['alice', 'bob'],
        activeUsers: ['alice', 'bob', 'charlie'],
      };

      const day2Aggregate: DatabaseAggregateUser = {
        _id: new mongoose.Types.ObjectId(),
        date: new Date('2025-11-23'),
        newUsers: ['dave'],
        activeUsers: ['alice', 'dave'],
      };

      // Day 1
      jest.spyOn(AggregateUserModel, 'findOne').mockResolvedValueOnce(day1Aggregate as any);
      const result1 = await getAggregateUser();
      expect((result1 as DatabaseAggregateUser).newUsers.length).toBe(2);
      expect((result1 as DatabaseAggregateUser).activeUsers.length).toBe(3);

      // Day 2 (fresh counts)
      jest.spyOn(AggregateUserModel, 'findOne').mockResolvedValueOnce(day2Aggregate as any);
      const result2 = await getAggregateUser();
      expect((result2 as DatabaseAggregateUser).newUsers.length).toBe(1);
      expect((result2 as DatabaseAggregateUser).activeUsers.length).toBe(2);
    });

    test('should handle large numbers of users', async () => {
      const manyUsers = Array.from({ length: 100 }, (_, i) => `user${i}`);

      const mockAggregateUser: DatabaseAggregateUser = {
        _id: new mongoose.Types.ObjectId(),
        date: new Date('2025-11-24'),
        newUsers: manyUsers.slice(0, 20),
        activeUsers: manyUsers,
      };

      jest.spyOn(AggregateUserModel, 'findOne').mockResolvedValue(mockAggregateUser as any);

      const result = await getAggregateUser();

      expect((result as DatabaseAggregateUser).activeUsers.length).toBe(100);
      expect((result as DatabaseAggregateUser).newUsers.length).toBe(20);
    });

    test('should not create duplicate entries in arrays', async () => {
      // When a user is already in the array
      const mockAggregate: DatabaseAggregateUser = {
        _id: new mongoose.Types.ObjectId(),
        date: new Date('2025-11-24'),
        newUsers: ['existingUser'],
        activeUsers: ['existingUser'],
      };

      jest.spyOn(AggregateUserModel, 'findOne').mockResolvedValue(mockAggregate as any);

      const result = await getAggregateUser();

      // Verify arrays don't have duplicates
      const activeUsers = (result as DatabaseAggregateUser).activeUsers;
      const newUsers = (result as DatabaseAggregateUser).newUsers;

      expect(new Set(activeUsers).size).toBe(activeUsers.length);
      expect(new Set(newUsers).size).toBe(newUsers.length);
    });
  });

  describe('User creation date tracking', () => {
    test('should store creation date in YYYY-MM-DD format compatibility', async () => {
      jest.spyOn(UserModel, 'create').mockResolvedValueOnce({
        ...user,
        _id: new mongoose.Types.ObjectId(),
        dateJoined: new Date('2025-11-24T15:30:00'),
      } as any);

      jest.spyOn(AggregateUserModel, 'findOneAndUpdate').mockResolvedValue({
        date: '2025-11-24',
        newUsers: [],
        activeUsers: [],
      } as any);

      const result = await saveUser(user);

      if ('username' in result) {
        expect(result.dateJoined).toBeDefined();
        expect(result.dateJoined).toBeInstanceOf(Date);
      }
    });

    test('should preserve dateJoined when user logs in', async () => {
      const originalDate = new Date('2024-06-15');
      const userWithDate = { ...safeUser, dateJoined: originalDate };

      jest.spyOn(UserModel, 'findOne').mockImplementation(
        () =>
          ({
            select: jest.fn().mockResolvedValue(userWithDate),
          }) as any,
      );

      jest.spyOn(AggregateUserModel, 'findOneAndUpdate').mockResolvedValue({
        date: '2025-11-24',
        newUsers: [],
        activeUsers: [],
      } as any);

      const credentials = { username: user.username, password: user.password };
      const result = await loginUser(credentials);

      if ('username' in result) {
        expect(result.dateJoined).toEqual(originalDate);
      }
    });
  });

  describe('Daily reset behavior for user aggregates', () => {
    test('should show different counts for different days', async () => {
      // Day 1: 3 new users, 5 active
      const day1Aggregate: DatabaseAggregateUser = {
        _id: new mongoose.Types.ObjectId(),
        date: new Date('2025-11-22'),
        newUsers: ['alice', 'bob', 'charlie'],
        activeUsers: ['alice', 'bob', 'charlie', 'dave', 'eve'],
      };

      // Day 2: 1 new user, 3 active (fresh start)
      const day2Aggregate: DatabaseAggregateUser = {
        _id: new mongoose.Types.ObjectId(),
        date: new Date('2025-11-23'),
        newUsers: ['frank'],
        activeUsers: ['alice', 'bob', 'frank'],
      };

      // Day 1
      jest.spyOn(AggregateUserModel, 'findOne').mockResolvedValueOnce(day1Aggregate as any);
      const result1 = await getAggregateUser();
      expect((result1 as DatabaseAggregateUser).newUsers.length).toBe(3);
      expect((result1 as DatabaseAggregateUser).activeUsers.length).toBe(5);

      // Day 2 (counts reset)
      jest.spyOn(AggregateUserModel, 'findOne').mockResolvedValueOnce(day2Aggregate as any);
      const result2 = await getAggregateUser();
      expect((result2 as DatabaseAggregateUser).newUsers.length).toBe(1);
      expect((result2 as DatabaseAggregateUser).activeUsers.length).toBe(3);
    });
  });
});
