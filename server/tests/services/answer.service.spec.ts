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
