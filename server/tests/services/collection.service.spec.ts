import mongoose from 'mongoose';
import CollectionModel from '../../models/collection.model';
import {
  createCollection,
  deleteCollection,
  getCollectionsByUsername,
  getCollectionById,
  addQuestionToCollection,
  getMostViewedCollections,
  getMostPopularCollections,
  getCollectionQuestionCountById,
} from '../../services/collection.service';
import { Collection, DatabaseCollection } from '../../types/types';
import { ObjectId } from 'mongodb';

describe('Collection Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Mock question IDs for testing
  const mockQuestionId1 = new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6aa');

  const mockCollection: DatabaseCollection = {
    _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6dd'),
    name: 'Test Collection',
    description: 'Test Description',
    username: 'test_user',
    questions: [mockQuestionId1],
    isPrivate: false,
  };

  const mockCollectionInput: Collection = {
    name: 'New Collection',
    description: 'New Description',
    username: 'new_user',
    questions: [],
    isPrivate: true,
  };

  describe('createCollection', () => {
    test('should create a new collection successfully', async () => {
      const createdCollection = {
        ...mockCollectionInput,
        _id: new mongoose.Types.ObjectId(),
      };

      jest.spyOn(CollectionModel, 'create').mockResolvedValueOnce(createdCollection as any);

      const result = await createCollection(mockCollectionInput);

      expect(result).toEqual(createdCollection);
      expect(CollectionModel.create).toHaveBeenCalledWith(mockCollectionInput);
    });

    test('should return error when creation fails', async () => {
      jest.spyOn(CollectionModel, 'create').mockResolvedValueOnce(null as any);

      const result = await createCollection(mockCollectionInput);

      expect(result).toEqual({ error: 'Failed to create collection' });
    });

    test('should return error when database throws error', async () => {
      jest.spyOn(CollectionModel, 'create').mockRejectedValueOnce(new Error('Database error'));

      const result = await createCollection(mockCollectionInput);

      expect(result).toEqual({ error: 'Database error' });
    });
  });

  describe('deleteCollection', () => {
    test('should delete collection when it exists and belongs to user', async () => {
      // Delete with matching username
      jest.spyOn(CollectionModel, 'findOneAndDelete').mockResolvedValueOnce(mockCollection);

      const result = await deleteCollection('65e9b58910afe6e94fc6e6dd', 'test_user');

      expect(result).toEqual(mockCollection);
      expect(CollectionModel.findOneAndDelete).toHaveBeenCalledWith({
        _id: '65e9b58910afe6e94fc6e6dd',
        username: 'test_user',
      });
    });

    test('should throw error when collection not found', async () => {
      jest.spyOn(CollectionModel, 'findOneAndDelete').mockResolvedValueOnce(null);

      await expect(deleteCollection('65e9b58910afe6e94fc6e6dd', 'test_user')).rejects.toThrow(
        'Failed to delete collection',
      );
    });

    test('should throw error when deletion fails', async () => {
      jest
        .spyOn(CollectionModel, 'findOneAndDelete')
        .mockRejectedValueOnce(new Error('Database error'));

      await expect(deleteCollection('65e9b58910afe6e94fc6e6dd', 'test_user')).rejects.toThrow(
        'Failed to delete collection',
      );
    });

    test('should not delete collection belonging to another user', async () => {
      jest.spyOn(CollectionModel, 'findOneAndDelete').mockResolvedValueOnce(null);

      await expect(deleteCollection('65e9b58910afe6e94fc6e6dd', 'wrong_user')).rejects.toThrow(
        'Failed to delete collection',
      );
    });
  });

  describe('getCollectionsByUsername', () => {
    test('should return all collections for owner', async () => {
      // Owner can see both public and private collections
      const publicCollection = { ...mockCollection, isPrivate: false };
      const privateCollection = { ...mockCollection, isPrivate: true, name: 'Private Collection' };
      const mockCollections = [publicCollection, privateCollection];

      jest.spyOn(CollectionModel, 'find').mockResolvedValueOnce(mockCollections);

      const result = await getCollectionsByUsername('test_user', 'test_user');

      expect(result).toEqual(mockCollections);
      expect(CollectionModel.find).toHaveBeenCalledWith({ username: 'test_user' });
    });

    test('should filter out private collections for non-owner', async () => {
      // Non-owner should only see public collections
      const publicCollection = { ...mockCollection, isPrivate: false };
      const privateCollection = { ...mockCollection, isPrivate: true, name: 'Private Collection' };
      const mockCollections = [publicCollection, privateCollection];

      jest.spyOn(CollectionModel, 'find').mockResolvedValueOnce(mockCollections);

      const result = await getCollectionsByUsername('test_user', 'another_user');

      expect(result).toEqual([publicCollection]);
    });

    test('should return empty array when no collections found', async () => {
      jest.spyOn(CollectionModel, 'find').mockResolvedValueOnce([]);

      const result = await getCollectionsByUsername('test_user', 'test_user');

      expect(result).toEqual([]);
    });

    test('should return error when find returns null', async () => {
      jest.spyOn(CollectionModel, 'find').mockResolvedValueOnce(null as any);

      const result = await getCollectionsByUsername('test_user', 'test_user');

      expect(result).toEqual({ error: 'Failed to get collections' });
    });

    test('should return error when database throws error', async () => {
      jest.spyOn(CollectionModel, 'find').mockRejectedValueOnce(new Error('Database error'));

      const result = await getCollectionsByUsername('test_user', 'test_user');

      expect(result).toEqual({ error: 'Database error' });
    });
  });

  describe('getCollectionById', () => {
    test('should return collection when it is public', async () => {
      const publicCollection = { ...mockCollection, isPrivate: false, views: ['another_user'] };
      jest.spyOn(CollectionModel, 'findOneAndUpdate').mockResolvedValueOnce(publicCollection);

      const result = await getCollectionById('65e9b58910afe6e94fc6e6dd', 'another_user');

      expect(result).toEqual(publicCollection);
      expect(CollectionModel.findOneAndUpdate).toHaveBeenCalledWith(
        { _id: new ObjectId('65e9b58910afe6e94fc6e6dd') },
        { $addToSet: { views: 'another_user' } },
        { new: true },
      );
    });

    test('should return collection when user is owner and collection is private', async () => {
      const privateCollection = { ...mockCollection, isPrivate: true };
      jest.spyOn(CollectionModel, 'findOneAndUpdate').mockResolvedValueOnce(privateCollection);

      const result = await getCollectionById('65e9b58910afe6e94fc6e6dd', 'test_user');

      expect(result).toEqual(privateCollection);
    });

    test('should return error when collection is private and user is not owner', async () => {
      const privateCollection = { ...mockCollection, isPrivate: true };
      jest.spyOn(CollectionModel, 'findOneAndUpdate').mockResolvedValueOnce(privateCollection);

      const result = await getCollectionById('65e9b58910afe6e94fc6e6dd', 'another_user');

      expect(result).toEqual({ error: 'Collection is private' });
    });

    test('should return error when collection not found', async () => {
      jest.spyOn(CollectionModel, 'findOneAndUpdate').mockResolvedValueOnce(null);

      const result = await getCollectionById('65e9b58910afe6e94fc6e6dd', 'test_user');

      expect(result).toEqual({ error: 'Failed to get collection' });
    });

    test('should return error when database throws error', async () => {
      jest
        .spyOn(CollectionModel, 'findOneAndUpdate')
        .mockRejectedValueOnce(new Error('Database error'));

      const result = await getCollectionById('65e9b58910afe6e94fc6e6dd', 'test_user');

      expect(result).toEqual({ error: 'Database error' });
    });
  });

  describe('addQuestionToCollection', () => {
    test('should add question when it is not in collection', async () => {
      // Collection starts with empty questions array
      const collectionWithoutQuestion = { ...mockCollection, questions: [] };
      const updatedCollection = { ...mockCollection, questions: [mockQuestionId1] };

      jest.spyOn(CollectionModel, 'findOne').mockResolvedValueOnce(collectionWithoutQuestion);
      jest.spyOn(CollectionModel, 'findByIdAndUpdate').mockResolvedValueOnce(updatedCollection);

      const result = await addQuestionToCollection(
        '65e9b58910afe6e94fc6e6dd',
        mockQuestionId1.toString(),
        'test_user',
      );

      expect(result).toEqual(collectionWithoutQuestion);
      expect(CollectionModel.findByIdAndUpdate).toHaveBeenCalledWith(
        '65e9b58910afe6e94fc6e6dd',
        { $addToSet: { questions: mockQuestionId1.toString() } },
        { new: true },
      );
    });

    test('should remove question when it is already in collection', async () => {
      // Mock includes() to return true for existing question
      const collectionWithQuestion = {
        ...mockCollection,
        questions: {
          includes: jest.fn().mockReturnValue(true),
        },
      };
      const updatedCollection = { ...mockCollection, questions: [] };

      jest.spyOn(CollectionModel, 'findOne').mockResolvedValueOnce(collectionWithQuestion as any);
      jest.spyOn(CollectionModel, 'findByIdAndUpdate').mockResolvedValueOnce(updatedCollection);

      const result = await addQuestionToCollection(
        '65e9b58910afe6e94fc6e6dd',
        mockQuestionId1.toString(),
        'test_user',
      );

      expect(result).toEqual(collectionWithQuestion);
      expect(CollectionModel.findByIdAndUpdate).toHaveBeenCalledWith(
        '65e9b58910afe6e94fc6e6dd',
        { $pull: { questions: mockQuestionId1.toString() } },
        { new: true },
      );
    });

    test('should return error when collection not found', async () => {
      jest.spyOn(CollectionModel, 'findOne').mockResolvedValueOnce(null);

      const result = await addQuestionToCollection(
        '65e9b58910afe6e94fc6e6dd',
        mockQuestionId1.toString(),
        'test_user',
      );

      expect(result).toEqual({ error: 'Collection not found' });
    });

    test('should return error when user does not own collection', async () => {
      jest.spyOn(CollectionModel, 'findOne').mockResolvedValueOnce(null);

      const result = await addQuestionToCollection(
        '65e9b58910afe6e94fc6e6dd',
        mockQuestionId1.toString(),
        'wrong_user',
      );

      expect(result).toEqual({ error: 'Collection not found' });
    });

    test('should return error when update fails', async () => {
      jest.spyOn(CollectionModel, 'findOne').mockResolvedValueOnce(mockCollection);
      jest.spyOn(CollectionModel, 'findByIdAndUpdate').mockResolvedValueOnce(null);

      const result = await addQuestionToCollection(
        '65e9b58910afe6e94fc6e6dd',
        mockQuestionId1.toString(),
        'test_user',
      );

      expect(result).toEqual({ error: 'Failed to add question to collection' });
    });

    test('should return error when database throws error', async () => {
      jest.spyOn(CollectionModel, 'findOne').mockRejectedValueOnce(new Error('Database error'));

      const result = await addQuestionToCollection(
        '65e9b58910afe6e94fc6e6dd',
        mockQuestionId1.toString(),
        'test_user',
      );

      expect(result).toEqual({ error: 'Database error' });
    });
  });

  describe('getMostViewedCollections', () => {
    test('should return collections sorted by view count', async () => {
      const mockCollections = [
        {
          _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6a1'),
          name: 'Popular Collection',
          description: 'Most viewed',
          username: 'user1',
          questions: [],
          isPrivate: false,
          views: ['user1', 'user2', 'user3', 'user4', 'user5'],
        },
        {
          _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6a2'),
          name: 'Less Popular',
          description: 'Fewer views',
          username: 'user2',
          questions: [],
          isPrivate: false,
          views: ['user1', 'user2', 'user3'],
        },
        {
          _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6a3'),
          name: 'Least Popular',
          description: 'Least views',
          username: 'user3',
          questions: [],
          isPrivate: false,
          views: ['user1'],
        },
      ];

      jest.spyOn(CollectionModel, 'find').mockReturnValue({
        sort: jest.fn().mockReturnValue({
          limit: jest.fn().mockResolvedValue(mockCollections),
        }),
      } as any);

      const result = await getMostViewedCollections(10);

      expect(result).toHaveLength(3);
      expect(result[0].views?.length).toBe(5);
      expect(result[1].views?.length).toBe(3);
      expect(result[2].views?.length).toBe(1);
      expect(CollectionModel.find).toHaveBeenCalled();
    });

    test('should use default limit of 20 when not specified', async () => {
      jest.spyOn(CollectionModel, 'find').mockReturnValue({
        sort: jest.fn().mockReturnValue({
          limit: jest.fn().mockResolvedValue([]),
        }),
      } as any);

      await getMostViewedCollections();

      expect(CollectionModel.find).toHaveBeenCalled();
    });

    test('should accept custom limit parameter', async () => {
      const mockCollections = [
        {
          _id: new mongoose.Types.ObjectId(),
          name: 'Collection 1',
          views: ['u1', 'u2'],
        },
      ];

      const limitSpy = jest.fn().mockResolvedValue(mockCollections);
      jest.spyOn(CollectionModel, 'find').mockReturnValue({
        sort: jest.fn().mockReturnValue({
          limit: limitSpy,
        }),
      } as any);

      await getMostViewedCollections(5);

      expect(limitSpy).toHaveBeenCalledWith(5);
    });

    test('should handle collections with no views', async () => {
      const mockCollections = [
        {
          _id: new mongoose.Types.ObjectId(),
          name: 'Collection with views',
          views: ['user1'],
        },
        {
          _id: new mongoose.Types.ObjectId(),
          name: 'Collection without views',
          views: [],
        },
        {
          _id: new mongoose.Types.ObjectId(),
          name: 'Collection with undefined views',
          // views property missing
        },
      ];

      jest.spyOn(CollectionModel, 'find').mockReturnValue({
        sort: jest.fn().mockReturnValue({
          limit: jest.fn().mockResolvedValue(mockCollections),
        }),
      } as any);

      const result = await getMostViewedCollections(10);

      expect(result[0].views?.length).toBe(1);
      expect(result[1].views?.length).toBe(0);
    });

    test('should return empty array if database throws error', async () => {
      jest.spyOn(CollectionModel, 'find').mockImplementation(() => {
        throw new Error('Database error');
      });

      const result = await getMostViewedCollections(10);

      expect(result).toEqual([]);
    });

    test('should return empty array when no collections exist', async () => {
      jest.spyOn(CollectionModel, 'find').mockReturnValue({
        sort: jest.fn().mockReturnValue({
          limit: jest.fn().mockResolvedValue([]),
        }),
      } as any);

      const result = await getMostViewedCollections(10);

      expect(result).toEqual([]);
    });
  });

  describe('getMostPopularCollections', () => {
    test('should return collections sorted by question count', async () => {
      const mockQuestionId1 = new mongoose.Types.ObjectId();
      const mockQuestionId2 = new mongoose.Types.ObjectId();
      const mockQuestionId3 = new mongoose.Types.ObjectId();

      const mockCollections = [
        {
          _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6a1'),
          name: 'Small Collection',
          description: 'Only 1 question',
          username: 'user1',
          questions: [mockQuestionId1],
          isPrivate: false,
        },
        {
          _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6a2'),
          name: 'Large Collection',
          description: 'Has 3 questions',
          username: 'user2',
          questions: [mockQuestionId1, mockQuestionId2, mockQuestionId3],
          isPrivate: false,
        },
        {
          _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6a3'),
          name: 'Empty Collection',
          description: 'No questions',
          username: 'user3',
          questions: [],
          isPrivate: false,
        },
      ];

      jest.spyOn(CollectionModel, 'find').mockResolvedValue(mockCollections as any);

      const result = await getMostPopularCollections(10);

      expect(result).toHaveLength(3);
      expect(result[0].questions.length).toBe(3);
      expect(result[1].questions.length).toBe(1);
      expect(result[2].questions.length).toBe(0);
      expect(result[0].name).toBe('Large Collection');
    });

    test('should return only top N collections when limit specified', async () => {
      const mockCollections = [
        {
          _id: new mongoose.Types.ObjectId(),
          name: 'Collection 1',
          questions: [new mongoose.Types.ObjectId(), new mongoose.Types.ObjectId()],
        },
        {
          _id: new mongoose.Types.ObjectId(),
          name: 'Collection 2',
          questions: [new mongoose.Types.ObjectId()],
        },
        {
          _id: new mongoose.Types.ObjectId(),
          name: 'Collection 3',
          questions: [],
        },
      ];

      jest.spyOn(CollectionModel, 'find').mockResolvedValue(mockCollections as any);

      const result = await getMostPopularCollections(2);

      expect(result).toHaveLength(2);
      expect(result[0].questions.length).toBe(2);
      expect(result[1].questions.length).toBe(1);
    });

    test('should use default limit of 20 when not specified', async () => {
      const mockCollections = Array.from({ length: 25 }, (_, i) => ({
        _id: new mongoose.Types.ObjectId(),
        name: `Collection ${i}`,
        questions: Array(25 - i).fill(new mongoose.Types.ObjectId()),
      }));

      jest.spyOn(CollectionModel, 'find').mockResolvedValue(mockCollections as any);

      const result = await getMostPopularCollections();

      expect(result).toHaveLength(20);
    });

    test('should return empty array if database throws error', async () => {
      jest.spyOn(CollectionModel, 'find').mockRejectedValue(new Error('Database error'));

      const result = await getMostPopularCollections(10);

      expect(result).toEqual([]);
    });

    test('should return empty array when no collections exist', async () => {
      jest.spyOn(CollectionModel, 'find').mockResolvedValue([]);

      const result = await getMostPopularCollections(10);

      expect(result).toEqual([]);
    });

    test('should handle collections with same question count', async () => {
      const mockCollections = [
        {
          _id: new mongoose.Types.ObjectId(),
          name: 'Collection A',
          questions: [new mongoose.Types.ObjectId(), new mongoose.Types.ObjectId()],
        },
        {
          _id: new mongoose.Types.ObjectId(),
          name: 'Collection B',
          questions: [new mongoose.Types.ObjectId(), new mongoose.Types.ObjectId()],
        },
      ];

      jest.spyOn(CollectionModel, 'find').mockResolvedValue(mockCollections as any);

      const result = await getMostPopularCollections(10);

      expect(result).toHaveLength(2);
      expect(result[0].questions.length).toBe(2);
      expect(result[1].questions.length).toBe(2);
    });
  });

  describe('getCollectionQuestionCountById', () => {
    test('should return question count for public collection', async () => {
      const mockCollection = {
        _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6dd'),
        name: 'Test Collection',
        username: 'test_user',
        questions: [
          new mongoose.Types.ObjectId(),
          new mongoose.Types.ObjectId(),
          new mongoose.Types.ObjectId(),
        ],
        isPrivate: false,
      };

      jest.spyOn(CollectionModel, 'findById').mockResolvedValue(mockCollection as any);

      const result = await getCollectionQuestionCountById('65e9b58910afe6e94fc6e6dd', 'other_user');

      expect(result).toBe(3);
    });

    test('should return question count for owner of private collection', async () => {
      const mockCollection = {
        _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6dd'),
        name: 'Private Collection',
        username: 'test_user',
        questions: [new mongoose.Types.ObjectId(), new mongoose.Types.ObjectId()],
        isPrivate: true,
      };

      jest.spyOn(CollectionModel, 'findById').mockResolvedValue(mockCollection as any);

      const result = await getCollectionQuestionCountById('65e9b58910afe6e94fc6e6dd', 'test_user');

      expect(result).toBe(2);
    });

    test('should return error for non-owner accessing private collection', async () => {
      const mockCollection = {
        _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6dd'),
        name: 'Private Collection',
        username: 'test_user',
        questions: [new mongoose.Types.ObjectId()],
        isPrivate: true,
      };

      jest.spyOn(CollectionModel, 'findById').mockResolvedValue(mockCollection as any);

      const result = await getCollectionQuestionCountById('65e9b58910afe6e94fc6e6dd', 'other_user');

      expect(result).toEqual({ error: 'Collection is private' });
    });

    test('should return 0 for collection with no questions', async () => {
      const mockCollection = {
        _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6dd'),
        name: 'Empty Collection',
        username: 'test_user',
        questions: [],
        isPrivate: false,
      };

      jest.spyOn(CollectionModel, 'findById').mockResolvedValue(mockCollection as any);

      const result = await getCollectionQuestionCountById('65e9b58910afe6e94fc6e6dd', 'test_user');

      expect(result).toBe(0);
    });

    test('should return error when collection not found', async () => {
      jest.spyOn(CollectionModel, 'findById').mockResolvedValue(null);

      const result = await getCollectionQuestionCountById('65e9b58910afe6e94fc6e6dd', 'test_user');

      expect(result).toEqual({ error: 'Failed to get collection' });
    });

    test('should return error when database throws error', async () => {
      jest.spyOn(CollectionModel, 'findById').mockRejectedValue(new Error('Database error'));

      const result = await getCollectionQuestionCountById('65e9b58910afe6e94fc6e6dd', 'test_user');

      expect(result).toEqual({ error: 'Database error' });
    });
  });

  describe('getCollectionById with view tracking', () => {
    test('should increment view count when collection is viewed', async () => {
      const mockCollection = {
        _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6dd'),
        name: 'Test Collection',
        username: 'owner',
        questions: [],
        isPrivate: false,
        views: ['user1', 'user2'],
      };

      jest.spyOn(CollectionModel, 'findOneAndUpdate').mockResolvedValue(mockCollection as any);

      const result = await getCollectionById('65e9b58910afe6e94fc6e6dd', 'user3');

      expect(CollectionModel.findOneAndUpdate).toHaveBeenCalledWith(
        { _id: new ObjectId('65e9b58910afe6e94fc6e6dd') },
        { $addToSet: { views: 'user3' } },
        { new: true },
      );
      expect(result).toEqual(mockCollection);
    });

    test('should not duplicate views for same user', async () => {
      const mockCollection = {
        _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6dd'),
        name: 'Test Collection',
        username: 'owner',
        questions: [],
        isPrivate: false,
        views: ['user1'],
      };

      jest.spyOn(CollectionModel, 'findOneAndUpdate').mockResolvedValue(mockCollection as any);

      // User views collection again
      await getCollectionById('65e9b58910afe6e94fc6e6dd', 'user1');

      // $addToSet ensures no duplicates
      expect(CollectionModel.findOneAndUpdate).toHaveBeenCalledWith(
        expect.any(Object),
        { $addToSet: { views: 'user1' } },
        expect.any(Object),
      );
    });
  });
});
