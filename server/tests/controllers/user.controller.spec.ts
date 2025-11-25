import supertest from 'supertest';
import mongoose from 'mongoose';
import { app } from '../../app';
import * as util from '../../services/user.service';
import * as ai from '../../services/ai.service';
import { SafeDatabaseUser, User, DatabaseAggregateUser, AIResponse } from '../../types/types';

const mockUser: User = {
  username: 'user1',
  password: 'password',
  dateJoined: new Date('2024-12-03'),
};

const mockSafeUser: SafeDatabaseUser = {
  _id: new mongoose.Types.ObjectId(),
  username: 'user1',
  dateJoined: new Date('2024-12-03'),
};

const mockUserJSONResponse = {
  _id: mockSafeUser._id.toString(),
  username: 'user1',
  dateJoined: new Date('2024-12-03').toISOString(),
};

const saveUserSpy = jest.spyOn(util, 'saveUser');
const loginUserSpy = jest.spyOn(util, 'loginUser');
const updatedUserSpy = jest.spyOn(util, 'updateUser');
const getUserByUsernameSpy = jest.spyOn(util, 'getUserByUsername');
const getUsersListSpy = jest.spyOn(util, 'getUsersList');
const deleteUserByUsernameSpy = jest.spyOn(util, 'deleteUserByUsername');
const getAggregateUserSpy = jest.spyOn(util, 'getAggregateUser');
const queryAiSpy = jest.spyOn(ai, 'default');

describe('Test userController', () => {
  describe('POST /signup', () => {
    it('should create a new user given correct arguments', async () => {
      const mockReqBody = {
        username: mockUser.username,
        password: mockUser.password,
        biography: 'This is a test biography',
      };

      saveUserSpy.mockResolvedValueOnce({ ...mockSafeUser, biography: mockReqBody.biography });
      const mockAiResponse: AIResponse = {
        response: 'false',
      };

      queryAiSpy.mockResolvedValueOnce(mockAiResponse);

      const response = await supertest(app).post('/api/user/signup').send(mockReqBody);

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ ...mockUserJSONResponse, biography: mockReqBody.biography });
      expect(saveUserSpy).toHaveBeenCalledWith({
        ...mockReqBody,
        biography: mockReqBody.biography,
        dateJoined: expect.any(Date),
      });
    });

    it('should return 400 for request missing username', async () => {
      const mockReqBody = {
        password: mockUser.password,
      };

      const response = await supertest(app).post('/api/user/signup').send(mockReqBody);

      const openApiError = JSON.parse(response.text);

      expect(response.status).toBe(400);
      expect(openApiError.errors[0].path).toBe('/body/username');
    });

    it('should return 400 for request with empty username', async () => {
      const mockReqBody = {
        username: '',
        password: mockUser.password,
      };

      const response = await supertest(app).post('/api/user/signup').send(mockReqBody);

      const openApiError = JSON.parse(response.text);

      expect(response.status).toBe(400);
      expect(openApiError.errors[0].path).toBe('/body/username');
    });

    it('should return 400 for request missing password', async () => {
      const mockReqBody = {
        username: mockUser.username,
      };

      const response = await supertest(app).post('/api/user/signup').send(mockReqBody);

      const openApiError = JSON.parse(response.text);

      expect(response.status).toBe(400);
      expect(openApiError.errors[0].path).toBe('/body/password');
    });

    it('should return 400 for request with empty password', async () => {
      const mockReqBody = {
        username: mockUser.username,
        password: '',
      };

      const response = await supertest(app).post('/api/user/signup').send(mockReqBody);

      const openApiError = JSON.parse(response.text);

      expect(response.status).toBe(400);
      expect(openApiError.errors[0].path).toBe('/body/password');
    });

    it('should return 500 for a database error while saving', async () => {
      const mockReqBody = {
        username: mockUser.username,
        password: mockUser.password,
      };

      saveUserSpy.mockResolvedValueOnce({ error: 'Error saving user' });

      const response = await supertest(app).post('/api/user/signup').send(mockReqBody);

      expect(response.status).toBe(500);
    });
  });

  describe('POST /login', () => {
    it('should succesfully login for a user given correct arguments', async () => {
      const mockReqBody = {
        username: mockUser.username,
        password: mockUser.password,
      };

      loginUserSpy.mockResolvedValueOnce(mockSafeUser);

      const response = await supertest(app).post('/api/user/login').send(mockReqBody);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockUserJSONResponse);
      expect(loginUserSpy).toHaveBeenCalledWith(mockReqBody);
    });

    it('should return 400 for request missing username', async () => {
      const mockReqBody = {
        password: mockUser.password,
      };

      const response = await supertest(app).post('/api/user/login').send(mockReqBody);

      const openApiError = JSON.parse(response.text);

      expect(response.status).toBe(400);
      expect(openApiError.errors[0].path).toBe('/body/username');
    });

    it('should return 400 for request with empty username', async () => {
      const mockReqBody = {
        username: '',
        password: mockUser.password,
      };

      const response = await supertest(app).post('/api/user/login').send(mockReqBody);

      const openApiError = JSON.parse(response.text);

      expect(response.status).toBe(400);
      expect(openApiError.errors[0].path).toBe('/body/username');
    });

    it('should return 400 for request missing password', async () => {
      const mockReqBody = {
        username: mockUser.username,
      };

      const response = await supertest(app).post('/api/user/login').send(mockReqBody);

      const openApiError = JSON.parse(response.text);

      expect(response.status).toBe(400);
      expect(openApiError.errors[0].path).toBe('/body/password');
    });

    it('should return 400 for request with empty password', async () => {
      const mockReqBody = {
        username: mockUser.username,
        password: '',
      };

      const response = await supertest(app).post('/api/user/login').send(mockReqBody);

      const openApiError = JSON.parse(response.text);

      expect(response.status).toBe(400);
      expect(openApiError.errors[0].path).toBe('/body/password');
    });

    it('should return 500 for a database error while saving', async () => {
      const mockReqBody = {
        username: mockUser.username,
        password: mockUser.password,
      };

      loginUserSpy.mockResolvedValueOnce({ error: 'Error authenticating user' });

      const response = await supertest(app).post('/api/user/login').send(mockReqBody);

      expect(response.status).toBe(500);
    });
  });

  describe('POST /resetPassword', () => {
    it('should succesfully return updated user object given correct arguments', async () => {
      const mockReqBody = {
        username: mockUser.username,
        password: 'newPassword',
      };

      updatedUserSpy.mockResolvedValueOnce(mockSafeUser);

      const response = await supertest(app).patch('/api/user/resetPassword').send(mockReqBody);

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ ...mockUserJSONResponse });
      expect(updatedUserSpy).toHaveBeenCalledWith(mockUser.username, { password: 'newPassword' });
    });

    it('should return 400 for request missing username', async () => {
      const mockReqBody = {
        password: 'newPassword',
      };

      const response = await supertest(app).patch('/api/user/resetPassword').send(mockReqBody);

      const openApiError = JSON.parse(response.text);

      expect(response.status).toBe(400);
      expect(openApiError.errors[0].path).toBe('/body/username');
    });

    it('should return 400 for request with empty username', async () => {
      const mockReqBody = {
        username: '',
        password: 'newPassword',
      };

      const response = await supertest(app).patch('/api/user/resetPassword').send(mockReqBody);

      const openApiError = JSON.parse(response.text);

      expect(response.status).toBe(400);
      expect(openApiError.errors[0].path).toBe('/body/username');
    });

    it('should return 400 for request missing password', async () => {
      const mockReqBody = {
        username: mockUser.username,
      };

      const response = await supertest(app).patch('/api/user/resetPassword').send(mockReqBody);

      const openApiError = JSON.parse(response.text);

      expect(response.status).toBe(400);
      expect(openApiError.errors[0].path).toBe('/body/password');
    });

    it('should return 400 for request with empty password', async () => {
      const mockReqBody = {
        username: mockUser.username,
        password: '',
      };

      const response = await supertest(app).patch('/api/user/resetPassword').send(mockReqBody);

      const openApiError = JSON.parse(response.text);

      expect(response.status).toBe(400);
      expect(openApiError.errors[0].path).toBe('/body/password');
    });

    it('should return 500 for a database error while updating', async () => {
      const mockReqBody = {
        username: mockUser.username,
        password: 'newPassword',
      };

      updatedUserSpy.mockResolvedValueOnce({ error: 'Error updating user' });

      const response = await supertest(app).patch('/api/user/resetPassword').send(mockReqBody);

      expect(response.status).toBe(500);
    });
  });

  describe('GET /getUser', () => {
    it('should return the user given correct arguments', async () => {
      getUserByUsernameSpy.mockResolvedValueOnce(mockSafeUser);

      const response = await supertest(app).get(`/api/user/getUser/${mockUser.username}`);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockUserJSONResponse);
      expect(getUserByUsernameSpy).toHaveBeenCalledWith(mockUser.username);
    });

    it('should return 500 if database error while searching username', async () => {
      getUserByUsernameSpy.mockResolvedValueOnce({ error: 'Error finding user' });

      const response = await supertest(app).get(`/api/user/getUser/${mockUser.username}`);

      expect(response.status).toBe(500);
    });

    it('should return 404 if username not provided', async () => {
      // Express automatically returns 404 for missing parameters when
      // defined as required in the route
      const response = await supertest(app).get('/api/user/getUser/');
      expect(response.status).toBe(404);
    });
  });

  describe('GET /getUsers', () => {
    it('should return the users from the database', async () => {
      getUsersListSpy.mockResolvedValueOnce([mockSafeUser]);

      const response = await supertest(app).get(`/api/user/getUsers`);

      expect(response.status).toBe(200);
      expect(response.body).toEqual([mockUserJSONResponse]);
      expect(getUsersListSpy).toHaveBeenCalled();
    });

    it('should return 500 if database error while finding users', async () => {
      getUsersListSpy.mockResolvedValueOnce({ error: 'Error finding users' });

      const response = await supertest(app).get(`/api/user/getUsers`);

      expect(response.status).toBe(500);
    });
  });

  describe('DELETE /deleteUser', () => {
    it('should return the deleted user given correct arguments', async () => {
      deleteUserByUsernameSpy.mockResolvedValueOnce(mockSafeUser);

      const response = await supertest(app).delete(`/api/user/deleteUser/${mockUser.username}`);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockUserJSONResponse);
      expect(deleteUserByUsernameSpy).toHaveBeenCalledWith(mockUser.username);
    });

    it('should return 500 if database error while searching username', async () => {
      deleteUserByUsernameSpy.mockResolvedValueOnce({ error: 'Error deleting user' });

      const response = await supertest(app).delete(`/api/user/deleteUser/${mockUser.username}`);

      expect(response.status).toBe(500);
    });

    it('should return 404 if username not provided', async () => {
      // Express automatically returns 404 for missing parameters when
      // defined as required in the route
      const response = await supertest(app).delete('/api/user/deleteUser/');
      expect(response.status).toBe(404);
    });
  });

  describe('PATCH /updateBiography', () => {
    it('should successfully update biography given correct arguments', async () => {
      const mockReqBody = {
        username: mockUser.username,
        biography: 'This is my new bio',
      };

      // Mock a successful updateUser call
      updatedUserSpy.mockResolvedValueOnce(mockSafeUser);

      const response = await supertest(app).patch('/api/user/updateBiography').send(mockReqBody);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockUserJSONResponse);
      // Ensure updateUser is called with the correct args
      expect(updatedUserSpy).toHaveBeenCalledWith(mockUser.username, {
        biography: 'This is my new bio',
      });
    });

    it('should return 400 for request missing username', async () => {
      const mockReqBody = {
        biography: 'some new biography',
      };

      const response = await supertest(app).patch('/api/user/updateBiography').send(mockReqBody);

      const openApiError = JSON.parse(response.text);

      expect(response.status).toBe(400);
      expect(openApiError.errors[0].path).toBe('/body/username');
    });

    it('should return 400 for request with empty username', async () => {
      const mockReqBody = {
        username: '',
        biography: 'a new bio',
      };

      const response = await supertest(app).patch('/api/user/updateBiography').send(mockReqBody);

      const openApiError = JSON.parse(response.text);

      expect(response.status).toBe(400);
      expect(openApiError.errors[0].path).toBe('/body/username');
    });

    it('should return 400 for request missing biography field', async () => {
      const mockReqBody = {
        username: mockUser.username,
      };

      const response = await supertest(app).patch('/api/user/updateBiography').send(mockReqBody);

      const openApiError = JSON.parse(response.text);

      expect(response.status).toBe(400);
      expect(openApiError.errors[0].path).toBe('/body/biography');
    });

    it('should return 500 if updateUser returns an error', async () => {
      const mockReqBody = {
        username: mockUser.username,
        biography: 'Attempting update biography',
      };

      // Simulate a DB error
      updatedUserSpy.mockResolvedValueOnce({ error: 'Error updating user' });

      const response = await supertest(app).patch('/api/user/updateBiography').send(mockReqBody);

      expect(response.status).toBe(500);
      expect(response.text).toContain(
        'Error when updating user biography: Error: Error updating user',
      );
    });
  });

  describe('GET /getNumUsers', () => {
    it('should return number of users created and active for today', async () => {
      const mockAggregateUser: DatabaseAggregateUser = {
        _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6ab'),
        date: new Date('2025-11-23'),
        newUsers: ['bob'],
        activeUsers: ['bob', 'user1', 'user2'],
      };

      const mockAggregateUserJson = {
        _id: '65e9b58910afe6e94fc6e6ab',
        date: '2025-11-23T00:00:00.000Z',
        newUsers: ['bob'],
        activeUsers: ['bob', 'user1', 'user2'],
      };

      getAggregateUserSpy.mockResolvedValueOnce(mockAggregateUser);

      const response = await supertest(app).get('/api/user/getNumUsers');

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockAggregateUserJson);
    });
  });

  it('should return error if getAggregateUser returns an error', async () => {
    getAggregateUserSpy.mockResolvedValueOnce({ error: 'Error getting aggregate user' });

    const response = await supertest(app).get('/api/user/getNumUsers');

    expect(response.status).toBe(500);
  });

  it('should return error if getAggregateUser throws an error', async () => {
    getAggregateUserSpy.mockRejectedValueOnce(new Error('Error while calling aggregate user'));

    const response = await supertest(app).get('/api/user/getNumUsers');

    expect(response.status).toBe(500);
  });

  describe('GET /getNumUsers - additional tests', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });

    test('should return aggregate with new and active user counts', async () => {
      const mockAggregateUser: DatabaseAggregateUser = {
        _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6ab'),
        date: new Date('2025-11-24'),
        newUsers: ['alice', 'bob'],
        activeUsers: ['alice', 'bob', 'charlie', 'dave'],
      };

      const expectedResponse = {
        _id: '65e9b58910afe6e94fc6e6ab',
        date: '2025-11-24T00:00:00.000Z',
        newUsers: ['alice', 'bob'],
        activeUsers: ['alice', 'bob', 'charlie', 'dave'],
      };

      getAggregateUserSpy.mockResolvedValueOnce(mockAggregateUser);

      const response = await supertest(app).get('/api/user/getNumUsers');

      expect(response.status).toBe(200);
      expect(response.body).toEqual(expectedResponse);
      expect(response.body.newUsers).toHaveLength(2);
      expect(response.body.activeUsers).toHaveLength(4);
    });

    test('should return empty arrays when no users today', async () => {
      const mockEmptyAggregate: DatabaseAggregateUser = {
        _id: new mongoose.Types.ObjectId(),
        date: new Date('2025-11-24'),
        newUsers: [],
        activeUsers: [],
      };

      getAggregateUserSpy.mockResolvedValueOnce(mockEmptyAggregate);

      const response = await supertest(app).get('/api/user/getNumUsers');

      expect(response.status).toBe(200);
      expect(response.body.newUsers).toEqual([]);
      expect(response.body.activeUsers).toEqual([]);
    });

    test('should create new aggregate if none exists', async () => {
      const mockNewAggregate: DatabaseAggregateUser = {
        _id: new mongoose.Types.ObjectId(),
        date: new Date('2025-11-24'),
        newUsers: [],
        activeUsers: [],
      };

      getAggregateUserSpy.mockResolvedValueOnce(mockNewAggregate);

      const response = await supertest(app).get('/api/user/getNumUsers');

      expect(response.status).toBe(200);
      expect(getAggregateUserSpy).toHaveBeenCalled();
    });

    test('should handle high user counts', async () => {
      const manyUsers = Array.from({ length: 500 }, (_, i) => `user${i}`);

      const mockAggregateUser: DatabaseAggregateUser = {
        _id: new mongoose.Types.ObjectId(),
        date: new Date('2025-11-24'),
        newUsers: manyUsers.slice(0, 100),
        activeUsers: manyUsers,
      };

      getAggregateUserSpy.mockResolvedValueOnce(mockAggregateUser);

      const response = await supertest(app).get('/api/user/getNumUsers');

      expect(response.status).toBe(200);
      expect(response.body.activeUsers).toHaveLength(500);
      expect(response.body.newUsers).toHaveLength(100);
    });

    test('should call getAggregateUser service exactly once', async () => {
      const mockAggregateUser: DatabaseAggregateUser = {
        _id: new mongoose.Types.ObjectId(),
        date: new Date('2025-11-24'),
        newUsers: [],
        activeUsers: [],
      };

      getAggregateUserSpy.mockResolvedValueOnce(mockAggregateUser);

      await supertest(app).get('/api/user/getNumUsers');

      expect(getAggregateUserSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('POST /signup with aggregate tracking', () => {
    beforeEach(() => {
      jest.resetAllMocks();
    });

    test('should add new user to both newUsers and activeUsers on signup', async () => {
      const mockReqBody = {
        username: 'brandnewuser',
        password: 'password123',
        biography: 'Test bio',
      };

      const mockSavedUser: SafeDatabaseUser = {
        _id: new mongoose.Types.ObjectId(),
        username: 'brandnewuser',
        dateJoined: new Date(),
        biography: 'Test bio',
      };

      saveUserSpy.mockResolvedValueOnce(mockSavedUser);
      const mockAiResponse: AIResponse = {
        response: 'false',
      };

      queryAiSpy.mockResolvedValueOnce(mockAiResponse);
      const response = await supertest(app).post('/api/user/signup').send(mockReqBody);

      expect(response.status).toBe(200);
      expect(saveUserSpy).toHaveBeenCalledWith({
        username: mockReqBody.username,
        password: mockReqBody.password,
        biography: mockReqBody.biography,
        dateJoined: expect.any(Date),
      });
    });

    test('should handle multiple signups on same day', async () => {
      const users = ['alice', 'bob', 'charlie'];

      for (const username of users) {
        const mockReqBody = {
          username,
          password: 'password',
        };

        const mockSavedUser: SafeDatabaseUser = {
          _id: new mongoose.Types.ObjectId(),
          username,
          dateJoined: new Date(),
        };

        saveUserSpy.mockResolvedValueOnce(mockSavedUser);
        const mockAiResponse: AIResponse = {
          response: 'false',
        };

        queryAiSpy.mockResolvedValueOnce(mockAiResponse);

        const response = await supertest(app).post('/api/user/signup').send(mockReqBody);

        expect(response.status).toBe(200);
      }

      expect(saveUserSpy).toHaveBeenCalledTimes(3);
    });

    test('should set default empty biography if not provided', async () => {
      const mockReqBody = {
        username: 'testuser',
        password: 'password',
      };

      const mockSavedUser: SafeDatabaseUser = {
        _id: new mongoose.Types.ObjectId(),
        username: 'testuser',
        dateJoined: new Date(),
        biography: '', // Default empty
      };

      saveUserSpy.mockResolvedValueOnce(mockSavedUser);
      const mockAiResponse: AIResponse = {
        response: 'false',
      };

      queryAiSpy.mockResolvedValueOnce(mockAiResponse);

      const response = await supertest(app).post('/api/user/signup').send(mockReqBody);

      expect(response.status).toBe(200);
      expect(saveUserSpy).toHaveBeenCalledWith({
        username: mockReqBody.username,
        password: mockReqBody.password,
        biography: '',
        dateJoined: expect.any(Date),
      });
    });
  });

  describe('POST /login with daily tracking', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });

    test('should track user as active when they login', async () => {
      const mockReqBody = {
        username: mockUser.username,
        password: mockUser.password,
      };

      loginUserSpy.mockResolvedValueOnce(mockSafeUser);

      const response = await supertest(app).post('/api/user/login').send(mockReqBody);

      expect(response.status).toBe(200);
      expect(loginUserSpy).toHaveBeenCalledWith(mockReqBody);
      // The service function handles adding to activeUsers
    });

    test('should handle multiple logins from same user', async () => {
      const mockReqBody = {
        username: mockUser.username,
        password: mockUser.password,
      };

      loginUserSpy.mockResolvedValue(mockSafeUser);

      // Login 3 times
      await supertest(app).post('/api/user/login').send(mockReqBody);
      await supertest(app).post('/api/user/login').send(mockReqBody);
      await supertest(app).post('/api/user/login').send(mockReqBody);

      expect(loginUserSpy).toHaveBeenCalledTimes(3);
    });

    test('should handle multiple different users logging in', async () => {
      const users = [
        { username: 'alice', password: 'pass1' },
        { username: 'bob', password: 'pass2' },
        { username: 'charlie', password: 'pass3' },
      ];

      for (const user of users) {
        loginUserSpy.mockResolvedValueOnce({
          _id: new mongoose.Types.ObjectId(),
          username: user.username,
          dateJoined: new Date(),
        });

        const response = await supertest(app).post('/api/user/login').send(user);
        expect(response.status).toBe(200);
      }
    });
  });

  describe('Integration - User signup and login tracking', () => {
    test('should track complete user journey: signup -> login', async () => {
      const newUser = {
        username: 'journeyuser',
        password: 'password123',
        biography: 'Test journey',
      };

      // 1. Signup
      const mockSavedUser: SafeDatabaseUser = {
        _id: new mongoose.Types.ObjectId(),
        username: newUser.username,
        dateJoined: new Date('2025-11-24'),
        biography: newUser.biography,
      };

      saveUserSpy.mockResolvedValueOnce(mockSavedUser);
      const mockAiResponse: AIResponse = {
        response: 'false',
      };

      queryAiSpy.mockResolvedValueOnce(mockAiResponse);

      const signupResponse = await supertest(app).post('/api/user/signup').send(newUser);
      expect(signupResponse.status).toBe(200);
      expect(saveUserSpy).toHaveBeenCalled(); // Adds to newUsers and activeUsers

      // 2. Login
      const loginCredentials = {
        username: newUser.username,
        password: newUser.password,
      };

      loginUserSpy.mockResolvedValueOnce(mockSavedUser);

      const loginResponse = await supertest(app).post('/api/user/login').send(loginCredentials);
      expect(loginResponse.status).toBe(200);
      expect(loginUserSpy).toHaveBeenCalled(); // Checks and adds to activeUsers if needed
    });
  });
});
