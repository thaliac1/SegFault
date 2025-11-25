import TagModel from '../../models/tags.model';
import QuestionModel from '../../models/questions.model';
import { addTag, processTags, getTagCountMap, getTagTrends } from '../../services/tag.service';
import { POPULATED_QUESTIONS, tag1, tag2, tag3 } from '../mockData.models';
import { DatabaseTag, PopulatedDatabaseQuestion } from '../../types/types';
import mongoose, { Query } from 'mongoose';

describe('Tag model', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('addTag', () => {
    test('addTag return tag if the tag already exists', async () => {
      jest.spyOn(TagModel, 'findOne').mockResolvedValueOnce(tag1);

      const result = (await addTag({
        name: tag1.name,
        description: tag1.description,
      })) as DatabaseTag;

      expect(result._id).toEqual(tag1._id);
    });

    test('addTag return tag id of new tag if does not exist in database', async () => {
      jest.spyOn(TagModel, 'findOne').mockResolvedValueOnce(null);
      jest
        .spyOn(TagModel, 'create')
        .mockResolvedValueOnce(tag2 as unknown as ReturnType<typeof TagModel.create>);

      const result = await addTag({ name: tag2.name, description: tag2.description });

      expect(result).toBeDefined();
    });

    test('addTag returns null if findOne throws an error', async () => {
      jest.spyOn(TagModel, 'findOne').mockRejectedValueOnce(new Error('error'));

      const result = await addTag({ name: tag1.name, description: tag1.description });

      expect(result).toBeNull();
    });

    test('addTag returns null if save throws an error', async () => {
      jest.spyOn(TagModel, 'findOne').mockResolvedValueOnce(null);
      jest.spyOn(TagModel, 'create').mockRejectedValueOnce(new Error('error'));

      const result = await addTag({ name: tag2.name, description: tag2.description });

      expect(result).toBeNull();
    });
  });

  describe('processTags', () => {
    test('processTags should return the tags of tag names in the collection', async () => {
      jest.spyOn(TagModel, 'findOne').mockResolvedValue(tag1);

      jest
        .spyOn(TagModel, 'create')
        .mockResolvedValue(tag2 as unknown as ReturnType<typeof TagModel.create<DatabaseTag>>);

      const result = await processTags([tag1, tag2]);
      expect(result.length).toEqual(2);
      expect(result[0]._id).toEqual(tag1._id);
      expect(result[1]._id).toEqual(tag1._id);
    });

    test('processTags should return a list of new tags ids if they do not exist in the collection', async () => {
      jest.spyOn(TagModel, 'findOne').mockResolvedValue(null);

      jest
        .spyOn(TagModel, 'create')
        .mockResolvedValue(tag1 as unknown as ReturnType<typeof TagModel.create<DatabaseTag>>);

      const result = await processTags([tag1, tag2]);

      expect(result.length).toEqual(2);
    });

    test('processTags should return empty list if an error is thrown when finding tags', async () => {
      jest.spyOn(TagModel, 'findOne').mockRejectedValue(new Error('Dummy error'));

      const result = await processTags([tag1, tag2]);

      expect(result.length).toEqual(0);
    });

    test('processTags should return empty list if an error is thrown when saving tags', async () => {
      jest.spyOn(TagModel, 'findOne').mockResolvedValueOnce(null);
      jest.spyOn(TagModel, 'create').mockRejectedValueOnce(new Error('error'));

      const result = await processTags([tag1, tag2]);

      expect(result.length).toEqual(0);
    });
  });

  describe('getTagCountMap', () => {
    test('getTagCountMap should return a map of tag names and their counts', async () => {
      jest.spyOn(TagModel, 'find').mockResolvedValue([tag1, tag2, tag3]);
      jest.spyOn(QuestionModel, 'find').mockReturnValue({
        populate: jest.fn().mockResolvedValue(POPULATED_QUESTIONS),
      } as unknown as Query<PopulatedDatabaseQuestion[], typeof QuestionModel>);

      const result = await getTagCountMap();

      if (!result || 'error' in result) {
        throw new Error('Expected map, got undefined or error.');
      }

      expect(result.size).toEqual(3);
      expect(result.get('react')).toEqual(1);
      expect(result.get('javascript')).toEqual(2);
      expect(result.get('android')).toEqual(1);
    });

    test('getTagCountMap should return an object with error if an error is thrown', async () => {
      jest.spyOn(QuestionModel, 'find').mockReturnValue({
        populate: jest.fn().mockRejectedValue(new Error('error')),
      } as unknown as Query<PopulatedDatabaseQuestion[], typeof QuestionModel>);

      jest.spyOn(TagModel, 'find').mockResolvedValue([tag1, tag2, tag3]);

      const result = await getTagCountMap();

      if (result && 'error' in result) {
        expect(true).toBeTruthy();
      } else {
        expect(false).toBeTruthy();
      }
    });

    test('getTagCountMap should return an object with error if an error is thrown when finding tags', async () => {
      jest.spyOn(QuestionModel, 'find').mockReturnValue({
        populate: jest.fn().mockResolvedValue(POPULATED_QUESTIONS),
      } as unknown as Query<PopulatedDatabaseQuestion[], typeof QuestionModel>);
      jest.spyOn(TagModel, 'find').mockRejectedValue(new Error('error'));

      const result = await getTagCountMap();

      if (result && 'error' in result) {
        expect(true).toBeTruthy();
      } else {
        expect(false).toBeTruthy();
      }
    });

    test('getTagCountMap should return null if TagModel find returns null', async () => {
      jest.spyOn(QuestionModel, 'find').mockReturnValue({
        populate: jest.fn().mockResolvedValue(POPULATED_QUESTIONS),
      } as unknown as Query<PopulatedDatabaseQuestion[], typeof QuestionModel>);
      jest.spyOn(TagModel, 'find').mockResolvedValue(null as any);

      const result = await getTagCountMap();

      expect(result).toBeNull();
    });

    test('getTagCountMap should return default map if QuestionModel find returns null but not tag find', async () => {
      jest.spyOn(QuestionModel, 'find').mockReturnValue({
        populate: jest.fn().mockResolvedValue(null),
      } as unknown as Query<PopulatedDatabaseQuestion[], typeof QuestionModel>);

      jest.spyOn(TagModel, 'find').mockResolvedValue([tag1]);

      const result = (await getTagCountMap()) as Map<string, number>;

      expect(result.get('react')).toBe(0);
    });

    test('getTagCountMap should return null if find returns []', async () => {
      jest.spyOn(QuestionModel, 'find').mockReturnValue({
        populate: jest.fn().mockResolvedValue([]),
      } as unknown as Query<PopulatedDatabaseQuestion[], typeof QuestionModel>);

      jest.spyOn(TagModel, 'find').mockResolvedValue([]);

      const result = await getTagCountMap();

      expect(result).toBeNull();
    });
  });

  describe('getTagTrends', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });

    test('should return trend data for selected tags over specified days', async () => {
      const mockQuestions = [
        {
          _id: new mongoose.Types.ObjectId(),
          title: 'Question 1',
          tags: [tag1, tag2], // react, javascript
          askDateTime: new Date('2025-11-20'),
        },
        {
          _id: new mongoose.Types.ObjectId(),
          title: 'Question 2',
          tags: [tag1], // react
          askDateTime: new Date('2025-11-22'),
        },
        {
          _id: new mongoose.Types.ObjectId(),
          title: 'Question 3',
          tags: [tag3], // android
          askDateTime: new Date('2025-11-23'),
        },
      ];

      jest.spyOn(QuestionModel, 'find').mockReturnValue({
        populate: jest.fn().mockResolvedValue(mockQuestions),
      } as any);

      const result = await getTagTrends(['react', 'javascript', 'android'], 7);

      expect(result.data).toBeDefined();
      expect(result.data.length).toBe(7);
      expect(result.data[0]).toHaveProperty('date');
      expect(result.data[0]).toHaveProperty('react');
      expect(result.data[0]).toHaveProperty('javascript');
      expect(result.data[0]).toHaveProperty('android');
    });

    test('should show cumulative counts over time', async () => {
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      const twoDaysAgo = new Date(today);
      twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);

      const mockQuestions = [
        {
          _id: new mongoose.Types.ObjectId(),
          tags: [tag1], // react
          askDateTime: twoDaysAgo, // Day 0
        },
        {
          _id: new mongoose.Types.ObjectId(),
          tags: [tag1], // react
          askDateTime: yesterday, // Day 1
        },
        {
          _id: new mongoose.Types.ObjectId(),
          tags: [tag1], // react
          askDateTime: today, // Day 2
        },
      ];

      jest.spyOn(QuestionModel, 'find').mockReturnValue({
        populate: jest.fn().mockResolvedValue(mockQuestions),
      } as any);

      const result = await getTagTrends(['react'], 3);

      // Day 0: 1 question
      // Day 1: 2 questions (cumulative)
      // Day 2: 3 questions (cumulative)
      expect(result.data.length).toBe(3);
      expect(result.data[0].react).toBe(1);
      expect(result.data[1].react).toBe(2);
      expect(result.data[2].react).toBe(3);
    });

    test('should handle tags with no questions', async () => {
      const mockQuestions = [
        {
          _id: new mongoose.Types.ObjectId(),
          tags: [tag1], // only react
          askDateTime: new Date('2025-11-20'),
        },
      ];

      jest.spyOn(QuestionModel, 'find').mockReturnValue({
        populate: jest.fn().mockResolvedValue(mockQuestions),
      } as any);

      const result = await getTagTrends(['react', 'nonexistent'], 5);

      expect(result.data).toHaveLength(5);

      // React should have counts, nonexistent should be 0
      result.data.forEach(entry => {
        expect(entry).toHaveProperty('react');
        expect(entry).toHaveProperty('nonexistent');
        expect(entry.nonexistent).toBe(0);
      });
    });

    test('should use default 30 days when days parameter not provided', async () => {
      jest.spyOn(QuestionModel, 'find').mockReturnValue({
        populate: jest.fn().mockResolvedValue([]),
      } as any);

      const result = await getTagTrends(['react']);

      expect(result.data.length).toBe(30);
    });

    test('should handle custom day ranges', async () => {
      jest.spyOn(QuestionModel, 'find').mockReturnValue({
        populate: jest.fn().mockResolvedValue([]),
      } as any);

      // Test 7 days
      const result7 = await getTagTrends(['react'], 7);
      expect(result7.data.length).toBe(7);

      // Test 14 days
      const result14 = await getTagTrends(['react'], 14);
      expect(result14.data.length).toBe(14);

      // Test 90 days
      const result90 = await getTagTrends(['react'], 90);
      expect(result90.data.length).toBe(90);
    });

    test('should format dates correctly in YYYY-MM-DD', async () => {
      jest.spyOn(QuestionModel, 'find').mockReturnValue({
        populate: jest.fn().mockResolvedValue([]),
      } as any);

      const result = await getTagTrends(['react'], 5);

      result.data.forEach(entry => {
        expect(entry.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      });
    });

    test('should handle multiple tags with different usage patterns', async () => {
      const mockQuestions = [
        {
          _id: new mongoose.Types.ObjectId(),
          tags: [tag1, tag2], // react, javascript
          askDateTime: new Date('2025-11-20'),
        },
        {
          _id: new mongoose.Types.ObjectId(),
          tags: [tag2], // javascript only
          askDateTime: new Date('2025-11-21'),
        },
        {
          _id: new mongoose.Types.ObjectId(),
          tags: [tag1, tag2, tag3], // all three
          askDateTime: new Date('2025-11-22'),
        },
      ];

      jest.spyOn(QuestionModel, 'find').mockReturnValue({
        populate: jest.fn().mockResolvedValue(mockQuestions),
      } as any);

      const result = await getTagTrends(['react', 'javascript', 'android'], 5);

      expect(result.data.length).toBe(5);

      // Verify cumulative counts are correct
      const lastDay = result.data[result.data.length - 1];
      expect(lastDay.react).toBe(2); // 2 questions with react
      expect(lastDay.javascript).toBe(3); // 3 questions with javascript
      expect(lastDay.android).toBe(1); // 1 question with android
    });

    test('should return empty data array if database throws error', async () => {
      jest.spyOn(QuestionModel, 'find').mockReturnValue({
        populate: jest.fn().mockRejectedValue(new Error('Database error')),
      } as any);

      const result = await getTagTrends(['react'], 7);

      expect(result.data).toEqual([]);
    });

    test('should handle empty tag names array', async () => {
      jest.spyOn(QuestionModel, 'find').mockReturnValue({
        populate: jest.fn().mockResolvedValue([]),
      } as any);

      const result = await getTagTrends([], 5);

      expect(result.data.length).toBe(5);
      result.data.forEach(entry => {
        expect(entry).toHaveProperty('date');
        // Only date property should exist
        expect(Object.keys(entry).length).toBe(1);
      });
    });

    test('should handle questions without tags', async () => {
      const mockQuestions = [
        {
          _id: new mongoose.Types.ObjectId(),
          tags: [], // No tags
          askDateTime: new Date('2025-11-20'),
        },
        {
          _id: new mongoose.Types.ObjectId(),
          tags: [tag1],
          askDateTime: new Date('2025-11-21'),
        },
      ];

      jest.spyOn(QuestionModel, 'find').mockReturnValue({
        populate: jest.fn().mockResolvedValue(mockQuestions),
      } as any);

      const result = await getTagTrends(['react'], 3);

      expect(result.data.length).toBe(3);
      // Only 1 question should have react tag
      const lastDay = result.data[result.data.length - 1];
      expect(lastDay.react).toBe(1);
    });

    test('should only count questions up to each date (not future)', async () => {
      const mockQuestions = [
        {
          _id: new mongoose.Types.ObjectId(),
          tags: [tag1],
          askDateTime: new Date('2025-11-20'), // Past
        },
        {
          _id: new mongoose.Types.ObjectId(),
          tags: [tag1],
          askDateTime: new Date('2025-11-22'), // Within range
        },
        {
          _id: new mongoose.Types.ObjectId(),
          tags: [tag1],
          askDateTime: new Date('2025-12-01'), // Future (beyond range)
        },
      ];

      jest.spyOn(QuestionModel, 'find').mockReturnValue({
        populate: jest.fn().mockResolvedValue(mockQuestions),
      } as any);

      // Set the fake date to 2025-11-24
      jest
        .useFakeTimers()
        .setSystemTime(new Date('2025-11-24'));

      const result = await getTagTrends(['react'], 7);

      // Check first day (2025-11-18 if today is 2025-11-24)
      // Should have 0 questions (all questions are after this date)
      expect(result.data[0].react).toBe(0);

      // Check middle day (2025-11-22)
      const nov22Entry = result.data.find(entry => entry.date === '2025-11-22');
      expect(nov22Entry?.react).toBe(2); // Both questions up to this date

      // Check last day - should only count questions within the date range
      const lastEntry = result.data[result.data.length - 1];
      expect(lastEntry.react).toBeLessThanOrEqual(2); // Can't include future question
    });

    test('should handle same date questions correctly', async () => {
      const sameDate = new Date('2025-11-20');

      const mockQuestions = [
        {
          _id: new mongoose.Types.ObjectId(),
          tags: [tag1],
          askDateTime: sameDate,
        },
        {
          _id: new mongoose.Types.ObjectId(),
          tags: [tag1],
          askDateTime: sameDate,
        },
        {
          _id: new mongoose.Types.ObjectId(),
          tags: [tag1],
          askDateTime: sameDate,
        },
      ];

      jest.spyOn(QuestionModel, 'find').mockReturnValue({
        populate: jest.fn().mockResolvedValue(mockQuestions),
      } as any);

      const result = await getTagTrends(['react'], 7);

      // Find the entry for 2025-11-20
      const targetEntry = result.data.find(entry => entry.date === '2025-11-20');
      expect(targetEntry?.react).toBe(3);
    });

    test('should return chronological order (oldest to newest)', async () => {
      jest.spyOn(QuestionModel, 'find').mockReturnValue({
        populate: jest.fn().mockResolvedValue([]),
      } as any);

      const result = await getTagTrends(['react'], 5);

      // Verify dates are in ascending order
      for (let i = 1; i < result.data.length; i += 1) {
        const prevDate = new Date(result.data[i - 1].date as string);
        const currDate = new Date(result.data[i].date as string);
        expect(currDate.getTime()).toBeGreaterThan(prevDate.getTime());
      }
    });

    test('should handle tags with special characters in names', async () => {
      const specialTag: DatabaseTag = {
        _id: new mongoose.Types.ObjectId(),
        name: 'C++',
        description: 'C++ programming',
      };

      const mockQuestions = [
        {
          _id: new mongoose.Types.ObjectId(),
          tags: [specialTag],
          askDateTime: new Date('2025-11-20'),
        },
      ];

      jest.spyOn(QuestionModel, 'find').mockReturnValue({
        populate: jest.fn().mockResolvedValue(mockQuestions),
      } as any);

      const result = await getTagTrends(['C++'], 3);

      expect(result.data[result.data.length - 1]).toHaveProperty('C++');
      expect(result.data[result.data.length - 1]['C++']).toBeGreaterThan(0);
    });
  });
});
