import mongoose from 'mongoose';
import AnswerModel from '../../models/answers.model';
import QuestionModel from '../../models/questions.model';
import {
  saveAnswer,
  addAnswerToQuestion,
  getAnswerAggregate,
  getMostRecentAnswerTime,
} from '../../services/answer.service';
import {
  DatabaseAggregateAnswer,
  DatabaseAnswer,
  DatabaseQuestion,
  PopulatedDatabaseQuestion,
} from '../../types/types';
import { QUESTIONS, ans4 } from '../mockData.models';
import AggregateAnswerModel from '../../models/aggregateAnswer.model';

describe('Answer model', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const ans1: DatabaseAnswer = {
    _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6ab'),
    text: 'ans1',
    ansBy: 'ansBy1',
    ansDateTime: new Date('2023-11-19T09:24:00'),
    comments: [],
  };

  const ans2: DatabaseAnswer = {
    _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6bc'),
    text: 'ans2',
    ansBy: 'ansBy2',
    ansDateTime: new Date('2023-11-19T12:31:00'),
    comments: [],
  };

  const mockPopulatedQuestion: PopulatedDatabaseQuestion = {
    _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6dc'),
    title: 'Mock question title',
    text: 'mock question test',
    tags: [],
    answers: [
      { ...ans1, comments: [] },
      { ...ans2, comments: [] },
    ],
    askedBy: 'q_by1',
    askDateTime: new Date('2023-11-16T09:24:00'),
    views: ['question1_user', 'question2_user'],
    upVotes: [],
    downVotes: [],
    comments: [],
    community: null,
  };

  describe('saveAnswer', () => {
    test('should save answer with all required fields', async () => {
      const mockAnswer = {
        text: 'Complete test answer',
        ansBy: 'testUser',
        ansDateTime: new Date('2025-11-24T10:30:00'),
        comments: [],
      };

      const mockDBAnswer = {
        ...mockAnswer,
        _id: new mongoose.Types.ObjectId(),
      };

      jest.spyOn(AnswerModel, 'create').mockResolvedValueOnce(mockDBAnswer as any);

      const result = await saveAnswer(mockAnswer);

      expect(result).not.toHaveProperty('error');
      expect(AnswerModel.create).toHaveBeenCalledWith(mockAnswer);
    });

    test('saveAnswer should return the saved answer', async () => {
      const mockAnswer = {
        text: 'This is a test answer',
        ansBy: 'dummyUserId',
        ansDateTime: new Date('2024-06-06'),
        comments: [],
      };
      const mockDBAnswer = {
        ...mockAnswer,
        _id: new mongoose.Types.ObjectId(),
      };

      jest
        .spyOn(AnswerModel, 'create')
        .mockResolvedValueOnce(mockDBAnswer as unknown as ReturnType<typeof AnswerModel.create>);

      const result = (await saveAnswer(mockAnswer)) as DatabaseAnswer;

      expect(result._id).toBeDefined();
      expect(result.text).toEqual(mockAnswer.text);
      expect(result.ansBy).toEqual(mockAnswer.ansBy);
      expect(result.ansDateTime).toEqual(mockAnswer.ansDateTime);
    });

    test('saveAnswer should return error with incorrect answer format', async () => {
      const mockAnswer = {
        text: 'This is a test answer',
        ansBy: 'dummyUserId',
        ansDateTime: new Date('2024-06-06'),
        comments: [],
      };
      const mockError = new Error('Database connection failed');

      jest
        .spyOn(AnswerModel, 'create')
        .mockRejectedValueOnce(mockError as unknown as ReturnType<typeof AnswerModel.create>);

      const result = (await saveAnswer(mockAnswer)) as DatabaseAnswer;

      expect(result).toEqual({ error: 'Error when saving an answer' });
    });
  });

  describe('addAnswerToQuestion', () => {
    test('addAnswerToQuestion should return the updated question', async () => {
      const question: DatabaseQuestion = QUESTIONS.filter(
        q => q._id && q._id.toString() === '65e9b5a995b6c7045a30d823',
      )[0];

      jest
        .spyOn(QuestionModel, 'findOneAndUpdate')
        .mockResolvedValueOnce({ ...question, answers: [...question.answers, ans4._id] });

      jest.spyOn(AggregateAnswerModel, 'findOneAndUpdate').mockResolvedValue({
        date: '2025-11-10',
        newAnswers: 1,
      });

      const result = (await addAnswerToQuestion(
        '65e9b5a995b6c7045a30d823',
        ans4,
      )) as DatabaseQuestion;

      expect(result.answers.length).toEqual(4);
      expect(result.answers).toContain(ans4._id);
    });

    test('addAnswerToQuestion should return an object with error if findOneAndUpdate throws an error', async () => {
      jest
        .spyOn(QuestionModel, 'findOneAndUpdate')
        .mockRejectedValueOnce(new Error('Database error'));

      const result = await addAnswerToQuestion('65e9b5a995b6c7045a30d823', ans1);

      expect(result).toHaveProperty('error');
    });

    test('addAnswerToQuestion should return an object with error if findOneAndUpdate returns null', async () => {
      jest.spyOn(QuestionModel, 'findOneAndUpdate').mockResolvedValueOnce(null);

      const result = await addAnswerToQuestion('65e9b5a995b6c7045a30d823', ans1);

      expect(result).toHaveProperty('error');
    });

    test('addAnswerToQuestion should throw an error if a required field is missing in the answer', async () => {
      const invalidAnswer: Partial<DatabaseAnswer> = {
        text: 'This is an answer text',
        ansBy: 'user123', // Missing ansDateTime
      };

      const qid = 'validQuestionId';

      expect(addAnswerToQuestion(qid, invalidAnswer as DatabaseAnswer)).resolves.toEqual({
        error: 'Error when adding answer to question',
      });
    });

    test('addAnswerToQuestion should throw an error if aggregateResult is null', async () => {
      const question: DatabaseQuestion = QUESTIONS.filter(
        q => q._id && q._id.toString() === '65e9b5a995b6c7045a30d823',
      )[0];

      jest
        .spyOn(QuestionModel, 'findOneAndUpdate')
        .mockResolvedValueOnce({ ...question, answers: [...question.answers, ans4._id] });

      jest.spyOn(AggregateAnswerModel, 'findOneAndUpdate').mockResolvedValueOnce(null);

      const result = await addAnswerToQuestion('65e9b5a995b6c7045a30d823', ans1);

      expect(result).toHaveProperty('error');
    });

    test('should increment daily answer count when answer is added', async () => {
      const question: DatabaseQuestion = QUESTIONS.filter(
        q => q._id && q._id.toString() === '65e9b5a995b6c7045a30d823',
      )[0];

      const mockAggregate = {
        date: '2025-11-24',
        newAnswers: 5,
      };

      jest
        .spyOn(QuestionModel, 'findOneAndUpdate')
        .mockResolvedValueOnce({ ...question, answers: [...question.answers, ans4._id] });

      jest.spyOn(AggregateAnswerModel, 'findOneAndUpdate').mockResolvedValue(mockAggregate as any);

      const result = await addAnswerToQuestion('65e9b5a995b6c7045a30d823', ans4);

      expect(AggregateAnswerModel.findOneAndUpdate).toHaveBeenCalledWith(
        { date: expect.any(String) },
        { $inc: { newAnswers: 1 } },
        { upsert: true, new: true },
      );
      expect(result).not.toHaveProperty('error');
    });

    test('should create new aggregate document for new day', async () => {
      const question: DatabaseQuestion = QUESTIONS.filter(
        q => q._id && q._id.toString() === '65e9b5a995b6c7045a30d823',
      )[0];

      // First answer of the day - aggregate doesn't exist yet
      const newAggregate = {
        date: '2025-11-24',
        newAnswers: 1,
      };

      jest
        .spyOn(QuestionModel, 'findOneAndUpdate')
        .mockResolvedValueOnce({ ...question, answers: [...question.answers, ans4._id] });

      jest.spyOn(AggregateAnswerModel, 'findOneAndUpdate').mockResolvedValue(newAggregate as any);

      const result = await addAnswerToQuestion('65e9b5a995b6c7045a30d823', ans4);

      expect(AggregateAnswerModel.findOneAndUpdate).toHaveBeenCalledWith(
        expect.objectContaining({ date: expect.any(String) }),
        { $inc: { newAnswers: 1 } },
        { upsert: true, new: true },
      );
      expect(result).not.toHaveProperty('error');
    });

    test('should handle multiple answers added on same day', async () => {
      const question: DatabaseQuestion = QUESTIONS.filter(
        q => q._id && q._id.toString() === '65e9b5a995b6c7045a30d823',
      )[0];

      const mockAggregates = [
        { date: '2025-11-24', newAnswers: 1 },
        { date: '2025-11-24', newAnswers: 2 },
        { date: '2025-11-24', newAnswers: 3 },
      ];

      jest.spyOn(QuestionModel, 'findOneAndUpdate').mockResolvedValue({
        ...question,
        answers: [...question.answers, ans4._id],
      } as any);

      // First answer
      jest
        .spyOn(AggregateAnswerModel, 'findOneAndUpdate')
        .mockResolvedValueOnce(mockAggregates[0] as any);
      await addAnswerToQuestion('65e9b5a995b6c7045a30d823', ans4);

      // Second answer
      jest
        .spyOn(AggregateAnswerModel, 'findOneAndUpdate')
        .mockResolvedValueOnce(mockAggregates[1] as any);
      await addAnswerToQuestion('65e9b5a995b6c7045a30d823', ans4);

      // Third answer
      jest
        .spyOn(AggregateAnswerModel, 'findOneAndUpdate')
        .mockResolvedValueOnce(mockAggregates[2] as any);
      await addAnswerToQuestion('65e9b5a995b6c7045a30d823', ans4);

      expect(AggregateAnswerModel.findOneAndUpdate).toHaveBeenCalledTimes(3);
    });

    test('should use correct date format for aggregate', async () => {
      const question: DatabaseQuestion = QUESTIONS.filter(
        q => q._id && q._id.toString() === '65e9b5a995b6c7045a30d823',
      )[0];

      jest.spyOn(QuestionModel, 'findOneAndUpdate').mockResolvedValueOnce({
        ...question,
        answers: [...question.answers, ans4._id],
      } as any);

      jest.spyOn(AggregateAnswerModel, 'findOneAndUpdate').mockResolvedValue({
        date: '2025-11-24',
        newAnswers: 1,
      } as any);

      await addAnswerToQuestion('65e9b5a995b6c7045a30d823', ans4);

      // Verify date format is YYYY-MM-DD
      const callArgs = (AggregateAnswerModel.findOneAndUpdate as jest.Mock).mock.calls[0][0];
      expect(callArgs.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });
  });

  describe('getAnswerAggregate', () => {
    test('getAnswerAggregate should return the aggregate for today', async () => {
      const validAid = new mongoose.Types.ObjectId();
      const validDate = '2025-11-23';
      const mockAnswerAggregate: DatabaseAggregateAnswer = {
        _id: validAid,
        date: new Date(validDate),
        newAnswers: 2,
      };

      jest.spyOn(AggregateAnswerModel, 'findOne').mockResolvedValue(mockAnswerAggregate);

      const result = await getAnswerAggregate();

      expect(result).toEqual(2);
    });

    test('getAnswerAggregate should return 0 when there is no existing db entry', async () => {
      jest.spyOn(AggregateAnswerModel, 'findOne').mockResolvedValue(null);

      const result = await getAnswerAggregate();

      expect(result).toEqual(0);
    });

    test('getAnswerAggregate should return an error if the db thros an error', async () => {
      jest
        .spyOn(AggregateAnswerModel, 'findOne')
        .mockRejectedValueOnce(new Error('Database error'));

      const result = await getAnswerAggregate();

      expect(result).toHaveProperty('error');
    });

    test('should return correct count for different days', async () => {
      const mockAggregates = [
        { date: '2025-11-22', newAnswers: 10 },
        { date: '2025-11-23', newAnswers: 15 },
        { date: '2025-11-24', newAnswers: 7 },
      ];

      // Today's count
      jest.spyOn(AggregateAnswerModel, 'findOne').mockResolvedValueOnce(mockAggregates[2] as any);
      const todayResult = await getAnswerAggregate();
      expect(todayResult).toBe(7);

      // Different day's count would be different
      jest.spyOn(AggregateAnswerModel, 'findOne').mockResolvedValueOnce(mockAggregates[1] as any);
      const yesterdayResult = await getAnswerAggregate();
      expect(yesterdayResult).toBe(15);
    });

    test('should handle high answer counts', async () => {
      const mockAggregate = {
        _id: new mongoose.Types.ObjectId(),
        date: new Date('2025-11-24'),
        newAnswers: 9999,
      };

      jest.spyOn(AggregateAnswerModel, 'findOne').mockResolvedValue(mockAggregate as any);

      const result = await getAnswerAggregate();

      expect(result).toBe(9999);
    });

    test('should return separate counts for different days', async () => {
      // Simulate different days having different counts
      const day1Aggregate = {
        date: '2025-11-22',
        newAnswers: 5,
      };
      const day2Aggregate = {
        date: '2025-11-23',
        newAnswers: 0,
      };
      const day3Aggregate = {
        date: '2025-11-24',
        newAnswers: 12,
      };

      // Day 1
      jest.spyOn(AggregateAnswerModel, 'findOne').mockResolvedValueOnce(day1Aggregate as any);
      expect(await getAnswerAggregate()).toBe(5);

      // Day 2 (no answers)
      jest.spyOn(AggregateAnswerModel, 'findOne').mockResolvedValueOnce(day2Aggregate as any);
      expect(await getAnswerAggregate()).toBe(0);

      // Day 3
      jest.spyOn(AggregateAnswerModel, 'findOne').mockResolvedValueOnce(day3Aggregate as any);
      expect(await getAnswerAggregate()).toBe(12);
    });

    test('should return error with detailed message on database failure', async () => {
      const dbError = new Error('Connection timeout');
      jest.spyOn(AggregateAnswerModel, 'findOne').mockRejectedValue(dbError);

      const result = await getAnswerAggregate();

      expect(result).toEqual({ error: 'Connection timeout' });
    });

    test('should handle malformed date in aggregate', async () => {
      const mockAggregate = {
        _id: new mongoose.Types.ObjectId(),
        date: 'invalid-date',
        newAnswers: 5,
      };

      jest.spyOn(AggregateAnswerModel, 'findOne').mockResolvedValue(mockAggregate as any);

      // Should still return the count even if date format is off
      const result = await getAnswerAggregate();
      expect(typeof result === 'number' ? result : -1).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Answer aggregate daily reset behavior', () => {
    test('should show count resets between days', async () => {
      const question: DatabaseQuestion = QUESTIONS[0];

      // Day 1: Add 3 answers
      jest.spyOn(QuestionModel, 'findOneAndUpdate').mockResolvedValue({
        ...question,
        answers: [ans4._id],
      } as any);

      jest
        .spyOn(AggregateAnswerModel, 'findOneAndUpdate')
        .mockResolvedValueOnce({ date: '2025-11-22', newAnswers: 1 } as any)
        .mockResolvedValueOnce({ date: '2025-11-22', newAnswers: 2 } as any)
        .mockResolvedValueOnce({ date: '2025-11-22', newAnswers: 3 } as any);

      await addAnswerToQuestion(question._id.toString(), ans4);
      await addAnswerToQuestion(question._id.toString(), ans4);
      await addAnswerToQuestion(question._id.toString(), ans4);

      // Verify Day 1 had 3 answers
      jest.spyOn(AggregateAnswerModel, 'findOne').mockResolvedValueOnce({
        date: '2025-11-22',
        newAnswers: 3,
      } as any);
      const day1Count = await getAnswerAggregate();
      expect(day1Count).toBe(3);

      // Day 2: Fresh start (count resets to 0, then adds 1)
      jest.spyOn(AggregateAnswerModel, 'findOneAndUpdate').mockResolvedValueOnce({
        date: '2025-11-23',
        newAnswers: 1,
      } as any);

      await addAnswerToQuestion(question._id.toString(), ans4);

      jest.spyOn(AggregateAnswerModel, 'findOne').mockResolvedValueOnce({
        date: '2025-11-23',
        newAnswers: 1,
      } as any);
      const day2Count = await getAnswerAggregate();
      expect(day2Count).toBe(1); // Reset, only 1 answer today
    });
  });

  describe('getMostRecentAnswerTime', () => {
    test('getMostRecentAnswerTime should return same map if answer time is already updated', async () => {
      const mapOfDates: Map<string, Date> = new Map();
      mapOfDates.set('65e9b58910afe6e94fc6e6dc', new Date('2023-11-19T12:31:00'));

      await getMostRecentAnswerTime(mockPopulatedQuestion, mapOfDates);

      // Check that map was updated with most recent answer time
      expect(mapOfDates.get('65e9b58910afe6e94fc6e6dc')).toEqual(new Date('2023-11-19T12:31:00'));
    });

    test('getMostRecentAnswerTime should return new map if answer time is outdated', async () => {
      const mapOfDates: Map<string, Date> = new Map();
      mapOfDates.set('65e9b58910afe6e94fc6e6dc', new Date('2023-11-12T12:31:00'));

      await getMostRecentAnswerTime(mockPopulatedQuestion, mapOfDates);

      // Check that map was updated with most recent answer time
      expect(mapOfDates.get('65e9b58910afe6e94fc6e6dc')).toEqual(new Date('2023-11-19T12:31:00'));
    });

    test('getMostRecentAnswerTime should return same map if map does not originally contain question', async () => {
      const mapOfDates: Map<string, Date> = new Map();

      await getMostRecentAnswerTime(mockPopulatedQuestion, mapOfDates);

      // Check that map was updated with most recent answer time
      expect(mapOfDates.get('65e9b58910afe6e94fc6e6dc')).toEqual(new Date('2023-11-19T12:31:00'));
    });
  });
});
