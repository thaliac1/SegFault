import queryAI from '../../services/ai.service';

jest.mock('../../utils/openaiClient', () => ({
  __esModule: true,
  default: {
    chat: {
      completions: {
        create: jest.fn().mockResolvedValue({
          choices: [{ message: { content: 'APPROVED' } }],
        }),
      },
    },
  },
}));

jest.mock('../../services/ai.service', () => ({
  __esModule: true,
  default: jest.fn().mockResolvedValue({ response: 'APPROVED' }),
}));

import mongoose, { Query } from 'mongoose';
import QuestionModel from '../../models/questions.model';
import {
  filterQuestionsBySearch,
  filterQuestionsByAskedBy,
  getQuestionsByOrder,
  fetchAndIncrementQuestionViewsById,
  saveQuestion,
  addVoteToQuestion,
  getCommunityQuestions,
  getCommunityQuestionViewStats,
  getQuestionAggregate,
  getMostViewedQuestions,
  getQuestionViewCountById,
  screenQuestion,
  getAIRecommendationForQuestion,
  filterQuestionsByTag,
  filterQuestionsByAge,
  reportQuestionService,
  getReportedQuestions,
  toggleHideQuestionService,
  deleteQuestion,
  rejectQuestionReport,
} from '../../services/question.service';
import { DatabaseQuestion, PopulatedDatabaseQuestion } from '../../types/types';
import {
  QUESTIONS,
  tag1,
  tag2,
  ans1,
  ans2,
  ans3,
  ans4,
  POPULATED_QUESTIONS,
} from '../mockData.models';
import AggregateQuestionModel from '../../models/aggregateQuestion.model';

describe('Question model', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('filterQuestionsBySearch', () => {
    test('filter questions with empty search string should return all questions', () => {
      const result = filterQuestionsBySearch(POPULATED_QUESTIONS, '');

      expect(result.length).toEqual(POPULATED_QUESTIONS.length);
    });

    test('filter questions with empty list of questions should return empty list', () => {
      const result = filterQuestionsBySearch([], 'react');

      expect(result.length).toEqual(0);
    });

    test('filter questions with empty questions and empty string should return empty list', () => {
      const result = filterQuestionsBySearch([], '');

      expect(result.length).toEqual(0);
    });

    test('filter question by one tag', () => {
      const result = filterQuestionsBySearch(POPULATED_QUESTIONS, '[android]');

      expect(result.length).toEqual(1);
      expect(result[0]._id.toString()).toEqual('65e9b58910afe6e94fc6e6dc');
    });

    test('filter question by multiple tags', () => {
      const result = filterQuestionsBySearch(POPULATED_QUESTIONS, '[android] [react]');

      expect(result.length).toEqual(2);
      expect(result[0]._id.toString()).toEqual('65e9b58910afe6e94fc6e6dc');
      expect(result[1]._id.toString()).toEqual('65e9b5a995b6c7045a30d823');
    });

    test('filter question by tag explicitly', () => {
      const result = filterQuestionsByTag(POPULATED_QUESTIONS, 'android');

      expect(result.length).toEqual(1);
      expect(result[0]._id.toString()).toEqual('65e9b58910afe6e94fc6e6dc');
    });

    test('filter question by age', () => {
      const result = filterQuestionsByAge(POPULATED_QUESTIONS, 365 * 4);

      expect(result.length).toEqual(4);
      expect(result[0]._id.toString()).toEqual('65e9b58910afe6e94fc6e6dc');
    });

    test('filter question by one user', () => {
      const result = filterQuestionsByAskedBy(POPULATED_QUESTIONS, 'q_by4');

      expect(result.length).toEqual(1);
      expect(result[0]._id.toString()).toEqual('65e9b716ff0e892116b2de09');
    });

    test('filter question by tag and then by user', () => {
      let result = filterQuestionsBySearch(POPULATED_QUESTIONS, '[javascript]');
      result = filterQuestionsByAskedBy(result, 'q_by2');

      expect(result.length).toEqual(1);
      expect(result[0]._id.toString()).toEqual('65e9b5a995b6c7045a30d823');
    });

    test('filter question by one keyword', () => {
      const result = filterQuestionsBySearch(POPULATED_QUESTIONS, 'website');

      expect(result.length).toEqual(1);
      expect(result[0]._id.toString()).toEqual('65e9b5a995b6c7045a30d823');
    });

    test('filter question by tag and keyword', () => {
      const result = filterQuestionsBySearch(POPULATED_QUESTIONS, 'website [android]');

      expect(result.length).toEqual(2);
      expect(result[0]._id.toString()).toEqual('65e9b58910afe6e94fc6e6dc');
      expect(result[1]._id.toString()).toEqual('65e9b5a995b6c7045a30d823');
    });
  });

  describe('getQuestionsByOrder', () => {
    test('get active questions, newest questions sorted by most recently answered 1', async () => {
      const mockQuestionsFromDb = POPULATED_QUESTIONS.slice(0, 3);

      // Mock the find method and the chaining of populate
      // The type cast to unkown and then to Query is necessary to ensure that typechecking is performed after the mock
      jest.spyOn(QuestionModel, 'find').mockReturnValue({
        populate: jest.fn().mockResolvedValue(mockQuestionsFromDb),
      } as unknown as Query<PopulatedDatabaseQuestion[], typeof QuestionModel>);

      const result = await getQuestionsByOrder('active');

      expect(result.length).toEqual(3);
      expect(result[0]._id.toString()).toEqual('65e9b5a995b6c7045a30d823');
      expect(result[1]._id.toString()).toEqual('65e9b58910afe6e94fc6e6dc');
      expect(result[2]._id.toString()).toEqual('65e9b9b44c052f0a08ecade0');
    });

    test('get active questions, newest questions sorted by most recently answered 2', async () => {
      const questions = [
        {
          _id: '65e9b716ff0e892116b2de01',
          answers: [ans1, ans3], // 18, 19 => 19
          askDateTime: new Date('2023-11-20T09:24:00'),
        },
        {
          _id: '65e9b716ff0e892116b2de02',
          answers: [ans1, ans2, ans3, ans4], // 18, 20, 19, 19 => 20
          askDateTime: new Date('2023-11-20T09:24:00'),
        },
        {
          _id: '65e9b716ff0e892116b2de03',
          answers: [ans1], // 18 => 18
          askDateTime: new Date('2023-11-19T09:24:00'),
        },
        {
          _id: '65e9b716ff0e892116b2de04',
          answers: [ans4], // 19 => 19
          askDateTime: new Date('2023-11-21T09:24:00'),
        },
        {
          _id: '65e9b716ff0e892116b2de05',
          answers: [],
          askDateTime: new Date('2023-11-19T10:24:00'),
        },
      ];

      jest.spyOn(QuestionModel, 'find').mockReturnValue({
        populate: jest.fn().mockResolvedValue(questions),
      } as unknown as Query<Partial<PopulatedDatabaseQuestion>[], typeof QuestionModel>);

      const result = await getQuestionsByOrder('active');

      expect(result.length).toEqual(5);
      expect(result[0]._id.toString()).toEqual('65e9b716ff0e892116b2de02');
      expect(result[1]._id.toString()).toEqual('65e9b716ff0e892116b2de04');
      expect(result[2]._id.toString()).toEqual('65e9b716ff0e892116b2de01');
      expect(result[3]._id.toString()).toEqual('65e9b716ff0e892116b2de03');
      expect(result[4]._id.toString()).toEqual('65e9b716ff0e892116b2de05');
    });

    test('get newest unanswered questions', async () => {
      jest.spyOn(QuestionModel, 'find').mockReturnValue({
        populate: jest.fn().mockResolvedValue(POPULATED_QUESTIONS),
      } as unknown as Query<PopulatedDatabaseQuestion[], typeof QuestionModel>);

      const result = await getQuestionsByOrder('unanswered');

      expect(result.length).toEqual(2);
      expect(result[0]._id.toString()).toEqual('65e9b716ff0e892116b2de09');
      expect(result[1]._id.toString()).toEqual('65e9b9b44c052f0a08ecade0');
    });

    test('get newest questions', async () => {
      const questions = [
        {
          _id: '65e9b716ff0e892116b2de01',
          askDateTime: new Date('2023-11-20T09:24:00'),
        },
        {
          _id: '65e9b716ff0e892116b2de04',
          askDateTime: new Date('2023-11-21T09:24:00'),
        },
        {
          _id: '65e9b716ff0e892116b2de05',
          askDateTime: new Date('2023-11-19T10:24:00'),
        },
      ];
      jest.spyOn(QuestionModel, 'find').mockReturnValue({
        populate: jest.fn().mockResolvedValue(questions),
      } as unknown as Query<Partial<PopulatedDatabaseQuestion>[], typeof QuestionModel>);

      const result = await getQuestionsByOrder('newest');

      expect(result.length).toEqual(3);
      expect(result[0]._id.toString()).toEqual('65e9b716ff0e892116b2de04');
      expect(result[1]._id.toString()).toEqual('65e9b716ff0e892116b2de01');
      expect(result[2]._id.toString()).toEqual('65e9b716ff0e892116b2de05');
    });

    test('get newest most viewed questions', async () => {
      jest.spyOn(QuestionModel, 'find').mockReturnValue({
        populate: jest.fn().mockResolvedValue(POPULATED_QUESTIONS),
      } as unknown as Query<PopulatedDatabaseQuestion[], typeof QuestionModel>);

      const result = await getQuestionsByOrder('mostViewed');

      expect(result.length).toEqual(4);
      expect(result[0]._id.toString()).toEqual('65e9b9b44c052f0a08ecade0');
      expect(result[1]._id.toString()).toEqual('65e9b58910afe6e94fc6e6dc');
      expect(result[2]._id.toString()).toEqual('65e9b5a995b6c7045a30d823');
      expect(result[3]._id.toString()).toEqual('65e9b716ff0e892116b2de09');
    });

    test('getQuestionsByOrder should return empty list if find throws an error', async () => {
      jest.spyOn(QuestionModel, 'find').mockImplementation(() => {
        throw new Error('error');
      });

      const result = await getQuestionsByOrder('newest');

      expect(result.length).toEqual(0);
    });

    test('getQuestionsByOrder should return empty list if find returns null', async () => {
      jest.spyOn(QuestionModel, 'find').mockReturnValue({
        populate: jest.fn().mockResolvedValue(null),
      } as unknown as Query<PopulatedDatabaseQuestion[], typeof QuestionModel>);

      const result = await getQuestionsByOrder('newest');

      expect(result.length).toEqual(0);
    });
  });

  describe('service to view a question by id also increments the view count by 1', () => {
    test('fetchAndIncrementQuestionViewsById should return question and add the user to the list of views if new', async () => {
      const question = POPULATED_QUESTIONS.filter(
        q => q._id && q._id.toString() === '65e9b5a995b6c7045a30d823',
      )[0];

      jest.spyOn(QuestionModel, 'findOneAndUpdate').mockReturnValue({
        populate: jest
          .fn()
          .mockResolvedValue({ ...question, views: ['question1_user', ...question.views] }),
      } as unknown as Query<PopulatedDatabaseQuestion[], typeof QuestionModel>);

      const result = (await fetchAndIncrementQuestionViewsById(
        '65e9b5a995b6c7045a30d823',
        'question1_user',
      )) as PopulatedDatabaseQuestion;

      expect(result.views.length).toEqual(2);
      expect(result.views).toEqual(['question1_user', 'question2_user']);
      expect(result._id.toString()).toEqual('65e9b5a995b6c7045a30d823');
      expect(result.title).toEqual(question.title);
      expect(result.text).toEqual(question.text);
      expect(result.answers).toEqual(question.answers);
      expect(result.askDateTime).toEqual(question.askDateTime);
    });

    test('fetchAndIncrementQuestionViewsById should return question and not add the user to the list of views if already viewed by them', async () => {
      const question = QUESTIONS.filter(
        q => q._id && q._id.toString() === '65e9b5a995b6c7045a30d823',
      )[0];
      jest.spyOn(QuestionModel, 'findOneAndUpdate').mockReturnValue({
        populate: jest.fn().mockResolvedValue(question),
      } as unknown as Query<PopulatedDatabaseQuestion[], typeof QuestionModel>);

      const result = (await fetchAndIncrementQuestionViewsById(
        '65e9b5a995b6c7045a30d823',
        'question2_user',
      )) as PopulatedDatabaseQuestion;

      expect(result.views.length).toEqual(1);
      expect(result.views).toEqual(['question2_user']);
      expect(result._id.toString()).toEqual('65e9b5a995b6c7045a30d823');
      expect(result.title).toEqual(question.title);
      expect(result.text).toEqual(question.text);
      expect(result.answers).toEqual(question.answers);
      expect(result.askDateTime).toEqual(question.askDateTime);
    });

    test('fetchAndIncrementQuestionViewsById should return an error if id does not exist', async () => {
      jest.spyOn(QuestionModel, 'findOneAndUpdate').mockReturnValue({
        populate: jest.fn().mockResolvedValue(null),
      } as unknown as Query<PopulatedDatabaseQuestion[], typeof QuestionModel>);

      const result = await fetchAndIncrementQuestionViewsById(
        '65e9b716ff0e892116b2de01',
        'question1_user',
      );

      expect(result).toEqual({ error: 'Error when fetching and updating a question' });
    });

    test('fetchAndIncrementQuestionViewsById should return an object with error if findOneAndUpdate throws an error', async () => {
      jest.spyOn(QuestionModel, 'findOneAndUpdate').mockReturnValue({
        populate: jest.fn().mockRejectedValue(new Error('Database error')),
      } as unknown as Query<PopulatedDatabaseQuestion[], typeof QuestionModel>);

      const result = (await fetchAndIncrementQuestionViewsById(
        '65e9b716ff0e892116b2de01',
        'question2_user',
      )) as {
        error: string;
      };

      expect(result.error).toEqual('Error when fetching and updating a question');
    });
  });

  describe('service to save a new question in the database', () => {
    test('saveQuestion should return the saved question', async () => {
      const mockQn = {
        title: 'New Question Title',
        text: 'New Question Text',
        tags: [tag1, tag2],
        askedBy: 'question3_user',
        askDateTime: new Date('2024-06-06'),
        answers: [],
        views: [],
        upVotes: [],
        downVotes: [],
        comments: [],
        community: null,
      };

      jest.spyOn(AggregateQuestionModel, 'findOneAndUpdate').mockResolvedValue({
        date: '2025-11-10',
        newQuestions: 1,
      });

      jest
        .spyOn(QuestionModel, 'create')
        .mockResolvedValue({ ...mockQn, _id: mongoose.Types.ObjectId } as unknown as ReturnType<
          typeof QuestionModel.create<DatabaseQuestion>
        >);
      const result = (await saveQuestion(mockQn)) as DatabaseQuestion;

      expect(result._id).toBeDefined();
      expect(result.title).toEqual(mockQn.title);
      expect(result.text).toEqual(mockQn.text);
      expect(result.tags[0]._id.toString()).toEqual(tag1._id.toString());
      expect(result.tags[1]._id.toString()).toEqual(tag2._id.toString());
      expect(result.askedBy).toEqual(mockQn.askedBy);
      expect(result.askDateTime).toEqual(mockQn.askDateTime);
      expect(result.views).toEqual([]);
      expect(result.answers.length).toEqual(0);
    });

    test('saveQuestion should return error when unable to save question', async () => {
      const mockQn = {
        title: 'New Question Title',
        text: 'New Question Text',
        tags: [tag1, tag2],
        askedBy: 'question3_user',
        askDateTime: new Date('2024-06-06'),
        answers: [],
        views: [],
        upVotes: [],
        downVotes: [],
        comments: [],
        community: null,
      };

      jest.spyOn(AggregateQuestionModel, 'findOneAndUpdate').mockResolvedValue({
        date: '2025-11-10',
        newQuestions: 1,
      });

      jest
        .spyOn(QuestionModel, 'create')
        .mockRejectedValue({ error: 'Unable to save question' } as unknown as ReturnType<
          typeof QuestionModel.create<DatabaseQuestion>
        >);
      const result = (await saveQuestion(mockQn)) as DatabaseQuestion;

      expect(result).toEqual({ error: 'Error when saving a question' });
    });
  });

  describe('addVoteToQuestion', () => {
    test('addVoteToQuestion should upvote a question', async () => {
      const mockQuestion = {
        _id: 'someQuestionId',
        upVotes: [],
        downVotes: [],
      };

      jest
        .spyOn(QuestionModel, 'findOneAndUpdate')
        .mockResolvedValue({ ...mockQuestion, upVotes: ['testUser'], downVotes: [] });

      const result = await addVoteToQuestion('someQuestionId', 'testUser', 'upvote');

      expect(result).toEqual({
        msg: 'Question upvoted successfully',
        upVotes: ['testUser'],
        downVotes: [],
      });
    });

    test('If an upvoter downvotes, add them to downvotes and remove them from upvotes', async () => {
      const mockQuestion = {
        _id: 'someQuestionId',
        upVotes: ['testUser'],
        downVotes: [],
      };

      jest
        .spyOn(QuestionModel, 'findOneAndUpdate')
        .mockResolvedValue({ ...mockQuestion, upVotes: [], downVotes: ['testUser'] });

      const result = await addVoteToQuestion('someQuestionId', 'testUser', 'downvote');

      expect(result).toEqual({
        msg: 'Question downvoted successfully',
        upVotes: [],
        downVotes: ['testUser'],
      });
    });

    test('If a downvoter upvotes, add them to upvotes and remove them from downvotes', async () => {
      const mockQuestion = {
        _id: 'someQuestionId',
        upVotes: [],
        downVotes: ['testUser'],
      };

      jest
        .spyOn(QuestionModel, 'findOneAndUpdate')
        .mockResolvedValue({ ...mockQuestion, upVotes: ['testUser'], downVotes: [] });

      const result = await addVoteToQuestion('someQuestionId', 'testUser', 'upvote');

      expect(result).toEqual({
        msg: 'Question upvoted successfully',
        upVotes: ['testUser'],
        downVotes: [],
      });
    });

    test('should cancel the upvote if already upvoted', async () => {
      const mockQuestion = {
        _id: 'someQuestionId',
        upVotes: ['testUser'],
        downVotes: [],
      };

      jest
        .spyOn(QuestionModel, 'findOneAndUpdate')
        .mockResolvedValue({ ...mockQuestion, upVotes: [], downVotes: [] });

      const result = await addVoteToQuestion('someQuestionId', 'testUser', 'upvote');

      expect(result).toEqual({
        msg: 'Upvote cancelled successfully',
        upVotes: [],
        downVotes: [],
      });
    });

    test('should cancel the downvote if already downvoted', async () => {
      const mockQuestion = {
        _id: 'someQuestionId',
        upVotes: [],
        downVotes: ['testUser'],
      };

      jest
        .spyOn(QuestionModel, 'findOneAndUpdate')
        .mockResolvedValue({ ...mockQuestion, upVotes: [], downVotes: [] });

      const result = await addVoteToQuestion('someQuestionId', 'testUser', 'downvote');

      expect(result).toEqual({
        msg: 'Downvote cancelled successfully',
        upVotes: [],
        downVotes: [],
      });
    });

    test('addVoteToQuestion should return an error if the question is not found', async () => {
      jest.spyOn(QuestionModel, 'findOneAndUpdate').mockResolvedValue(null);

      const result = await addVoteToQuestion('nonExistentId', 'testUser', 'upvote');
      expect(result).toEqual({ error: 'Question not found!' });
    });

    test('addVoteToQuestion should return an error when there is an issue with adding an upvote', async () => {
      jest.spyOn(QuestionModel, 'findOneAndUpdate').mockRejectedValue(new Error('Database error'));
      const result = await addVoteToQuestion('someQuestionId', 'testUser', 'upvote');

      expect(result).toEqual({ error: 'Error when adding upvote to question' });
    });

    test('addVoteToQuestion should downvote a question', async () => {
      const mockQuestion = {
        _id: 'someQuestionId',
        upVotes: [],
        downVotes: [],
      };

      jest
        .spyOn(QuestionModel, 'findOneAndUpdate')
        .mockResolvedValue({ ...mockQuestion, upVotes: [], downVotes: ['testUser'] });

      const result = await addVoteToQuestion('someQuestionId', 'testUser', 'downvote');

      expect(result).toEqual({
        msg: 'Question downvoted successfully',
        upVotes: [],
        downVotes: ['testUser'],
      });
    });

    test('If an upvoter downvotes, add them to downvotes and remove them from upvotes', async () => {
      const mockQuestion = {
        _id: 'someQuestionId',
        upVotes: ['testUser'],
        downVotes: [],
      };

      jest.spyOn(QuestionModel, 'findOneAndUpdate').mockResolvedValue({
        ...mockQuestion,
        upVotes: [],
        downVotes: ['testUser'],
      });

      const result = await addVoteToQuestion('someQuestionId', 'testUser', 'downvote');

      expect(result).toEqual({
        msg: 'Question downvoted successfully',
        upVotes: [],
        downVotes: ['testUser'],
      });
    });

    test('should cancel the downvote if already downvoted', async () => {
      const mockQuestion = {
        _id: 'someQuestionId',
        upVotes: [],
        downVotes: ['testUser'],
      };

      jest
        .spyOn(QuestionModel, 'findOneAndUpdate')
        .mockResolvedValue({ ...mockQuestion, upVotes: [], downVotes: [] });

      const result = await addVoteToQuestion('someQuestionId', 'testUser', 'downvote');

      expect(result).toEqual({
        msg: 'Downvote cancelled successfully',
        upVotes: [],
        downVotes: [],
      });
    });

    test('addVoteToQuestion should return an error if the question is not found', async () => {
      jest.spyOn(QuestionModel, 'findOneAndUpdate').mockResolvedValue(null);

      const result = await addVoteToQuestion('nonExistentId', 'testUser', 'downvote');

      expect(result).toEqual({ error: 'Question not found!' });
    });

    test('addVoteToQuestion should return an error when there is an issue with adding a downvote', async () => {
      jest.spyOn(QuestionModel, 'findOneAndUpdate').mockRejectedValue(new Error('Database error'));
      const result = await addVoteToQuestion('someQuestionId', 'testUser', 'downvote');

      expect(result).toEqual({ error: 'Error when adding downvote to question' });
    });
  });

  describe('getCommunityQuestions', () => {
    const mockCommunityDatabaseQuestion: DatabaseQuestion = {
      _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6fe'),
      title: 'New Question Title',
      text: 'New Question Text',
      tags: [tag1._id, tag2._id],
      answers: [],
      askedBy: 'question3_user',
      askDateTime: new Date('2024-06-05'),
      views: [],
      upVotes: [],
      downVotes: [],
      comments: [],
      community: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6f1'),
    };
    test('getCommunityQuestions should return questions for a given community', async () => {
      jest
        .spyOn(QuestionModel, 'find')
        .mockResolvedValue([mockCommunityDatabaseQuestion] as unknown as DatabaseQuestion[]);

      const result = await getCommunityQuestions('65e9b58910afe6e94fc6e6f1');

      expect(result.length).toEqual(1);
      expect(result[0]._id.toString()).toEqual(mockCommunityDatabaseQuestion._id.toString());
      jest.clearAllMocks();
    });

    test('getCommunityQuestions should return an empty array if no questions are found', async () => {
      jest.spyOn(QuestionModel, 'find').mockResolvedValue([]);

      const result = await getCommunityQuestions('65e9b58910afe6e94fc6e6a2');

      expect(result.length).toEqual(0);
    });

    test("getCommunityQuestions should return an empty array if there's an error", async () => {
      jest.spyOn(QuestionModel, 'find').mockRejectedValue(new Error('Database error'));

      const result = await getCommunityQuestions('65e9b58910afe6e94fc6e6a2');

      expect(result.length).toEqual(0);
    });
  });

  describe('getCommunityQuestionViewStats', () => {
    test('should return view statistics for all communities', async () => {
      const mockCommunity1 = {
        _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6f1'),
        name: 'JavaScript Community',
        participants: ['user1', 'user2', 'user3'],
      };

      const mockCommunity2 = {
        _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6f2'),
        name: 'Python Community',
        participants: ['user4', 'user5'],
      };

      const mockQuestions = [
        {
          _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6a1'),
          title: 'Question 1',
          views: ['user1', 'user2', 'user6'], // 2 members, 1 non-member
          community: mockCommunity1,
        },
        {
          _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6a2'),
          title: 'Question 2',
          views: ['user3', 'user7', 'user8'], // 1 member, 2 non-members
          community: mockCommunity1,
        },
        {
          _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6a3'),
          title: 'Question 3',
          views: ['user4', 'user9'], // 1 member, 1 non-member
          community: mockCommunity2,
        },
      ];

      jest.spyOn(QuestionModel, 'find').mockReturnValue({
        populate: jest.fn().mockResolvedValue(mockQuestions),
      } as any);

      const result = await getCommunityQuestionViewStats();

      expect(result).toHaveLength(2);

      // Check JavaScript Community stats
      const jsStats = result.find(s => s.communityName === 'JavaScript Community');
      expect(jsStats).toBeDefined();
      expect(jsStats!.totalQuestions).toBe(2);
      expect(jsStats!.memberViews).toBe(3); // user1, user2, user3
      expect(jsStats!.nonMemberViews).toBe(3); // user6, user7, user8

      // Check Python Community stats
      const pyStats = result.find(s => s.communityName === 'Python Community');
      expect(pyStats).toBeDefined();
      expect(pyStats!.totalQuestions).toBe(1);
      expect(pyStats!.memberViews).toBe(1); // user4
      expect(pyStats!.nonMemberViews).toBe(1); // user9
    });

    test('should return empty array when no questions have communities', async () => {
      jest.spyOn(QuestionModel, 'find').mockReturnValue({
        populate: jest.fn().mockResolvedValue([]),
      } as any);

      const result = await getCommunityQuestionViewStats();

      expect(result).toEqual([]);
    });

    test('should handle questions with null community', async () => {
      const mockQuestions = [
        {
          _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6a1'),
          title: 'Question without community',
          views: ['user1', 'user2'],
          community: null,
        },
      ];

      jest.spyOn(QuestionModel, 'find').mockReturnValue({
        populate: jest.fn().mockResolvedValue(mockQuestions),
      } as any);

      const result = await getCommunityQuestionViewStats();

      expect(result).toEqual([]);
    });

    test('should return empty array if find throws an error', async () => {
      jest.spyOn(QuestionModel, 'find').mockImplementation(() => {
        throw new Error('Database error');
      });

      const result = await getCommunityQuestionViewStats();

      expect(result).toEqual([]);
    });
  });

  describe('getQuestionAggregate', () => {
    test("should return today's question count", async () => {
      const mockAggregate = {
        date: '2025-11-24',
        newQuestions: 15,
      };

      jest.spyOn(AggregateQuestionModel, 'findOne').mockResolvedValue(mockAggregate as any);

      const result = await getQuestionAggregate();

      expect(result).toBe(15);
    });

    test('should return 0 when no aggregate exists for today', async () => {
      jest.spyOn(AggregateQuestionModel, 'findOne').mockResolvedValue(null);

      const result = await getQuestionAggregate();

      expect(result).toBe(0);
    });

    test('should return error if findOne throws an error', async () => {
      jest.spyOn(AggregateQuestionModel, 'findOne').mockRejectedValue(new Error('Database error'));

      const result = await getQuestionAggregate();

      expect(result).toHaveProperty('error');
      expect((result as any).error).toBe('Database error');
    });
  });

  describe('getMostViewedQuestions', () => {
    test('should return top N most viewed questions', async () => {
      const mockQuestions = [
        {
          _id: new mongoose.Types.ObjectId('65e9b5a995b6c7045a30d823'),
          title: 'Popular Question',
          views: ['user1', 'user2', 'user3', 'user4', 'user5'],
        },
        {
          _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6dc'),
          title: 'Less Popular',
          views: ['user1', 'user2', 'user3'],
        },
        {
          _id: new mongoose.Types.ObjectId('65e9b716ff0e892116b2de09'),
          title: 'Least Popular',
          views: ['user1'],
        },
      ];

      jest.spyOn(QuestionModel, 'find').mockReturnValue({
        populate: jest.fn().mockResolvedValue(mockQuestions),
      } as any);

      const result = await getMostViewedQuestions(2);

      expect(result).toHaveLength(2);
      expect(result[0]._id.toString()).toBe('65e9b5a995b6c7045a30d823');
      expect(result[1]._id.toString()).toBe('65e9b58910afe6e94fc6e6dc');
    });

    test('should return all questions if limit is larger than total', async () => {
      const mockQuestions = [
        {
          _id: new mongoose.Types.ObjectId('65e9b5a995b6c7045a30d823'),
          views: ['user1', 'user2'],
        },
      ];

      jest.spyOn(QuestionModel, 'find').mockReturnValue({
        populate: jest.fn().mockResolvedValue(mockQuestions),
      } as any);

      const result = await getMostViewedQuestions(10);

      expect(result).toHaveLength(1);
    });

    test('should use default limit of 20 when not specified', async () => {
      jest.spyOn(QuestionModel, 'find').mockReturnValue({
        populate: jest.fn().mockResolvedValue([]),
      } as any);

      await getMostViewedQuestions();

      // Verify getQuestionsByOrder was called (which is what getMostViewedQuestions uses)
      expect(QuestionModel.find).toHaveBeenCalled();
    });
  });

  describe('getQuestionViewCountById', () => {
    test('should return view count for a question', async () => {
      const mockQuestion = {
        _id: new mongoose.Types.ObjectId('65e9b5a995b6c7045a30d823'),
        views: ['user1', 'user2', 'user3'],
      };

      jest.spyOn(QuestionModel, 'findById').mockResolvedValue(mockQuestion as any);

      const result = await getQuestionViewCountById('65e9b5a995b6c7045a30d823');

      expect(result).toBe(3);
    });

    test('should return error if question not found', async () => {
      jest.spyOn(QuestionModel, 'findById').mockResolvedValue(null);

      const result = await getQuestionViewCountById('65e9b5a995b6c7045a30d823');

      expect(result).toHaveProperty('error');
    });

    test('should return error if findById throws an error', async () => {
      jest.spyOn(QuestionModel, 'findById').mockRejectedValue(new Error('Database error'));

      const result = await getQuestionViewCountById('65e9b5a995b6c7045a30d823');

      expect(result).toHaveProperty('error');
      expect((result as any).error).toBe('Database error');
    });
  });

  describe('screenQuestion', () => {
    // Cast the mocked import
    const mockQueryAI = queryAI as jest.MockedFunction<typeof queryAI>;

    beforeEach(() => {
      mockQueryAI.mockClear();
    });

    test('should approve appropriate question', async () => {
      mockQueryAI.mockResolvedValue({ response: 'APPROVED' });

      const result = await screenQuestion('How to use React?', 'I need help with React hooks');

      expect(result).toEqual({ approved: true });
    });

    test('should reject inappropriate question with reason', async () => {
      mockQueryAI.mockResolvedValue({
        response: 'REJECTED: Contains spam content',
      });

      const result = await screenQuestion('Buy cheap products!!!', 'Click here now!!!');

      expect(result).toEqual({
        approved: false,
        reason: 'Contains spam content',
      });
    });

    test('should default to approved if AI response is unclear', async () => {
      mockQueryAI.mockResolvedValue({ response: 'Unclear response' });

      const result = await screenQuestion('Valid question', 'Valid content');

      expect(result).toEqual({ approved: true });
    });

    test('should return error if AI service fails', async () => {
      mockQueryAI.mockResolvedValue({ error: 'AI service unavailable' });

      const result = await screenQuestion('Question', 'Content');

      expect(result).toHaveProperty('error');
      expect((result as any).error).toBe('AI service unavailable');
    });

    test('should handle exceptions from AI service', async () => {
      mockQueryAI.mockRejectedValue(new Error('Network error'));

      const result = await screenQuestion('Question', 'Content');

      expect(result).toHaveProperty('error');
    });
  });

  describe('reportQuestionService', () => {
    test('should initialize and not crash when reportedBy is missing', async () => {
      const mockQuestion = {
        _id: new mongoose.Types.ObjectId('65e9b5a995b6c7045a30d823'),
        title: 'Controversial Question',
        text: 'Some content',
        save: jest.fn().mockResolvedValue(true),
      };

      jest.spyOn(QuestionModel, 'findById').mockResolvedValue(mockQuestion as any);

      const result = await reportQuestionService('65e9b5a995b6c7045a30d823', 'asdf');

      expect((result as { msg: string }).msg).toEqual('Question reported successfully');
    });

    test('should return error when question no found', async () => {
      const mockQuestion = null;

      jest.spyOn(QuestionModel, 'findById').mockResolvedValue(mockQuestion as any);

      const result = await reportQuestionService('65e9b5a995b6c7045a30d82a', 'asdf');

      expect((result as { error: string }).error).toEqual('Question not found');
    });

    test('should catch error when db query fails', async () => {
      jest.spyOn(QuestionModel, 'findById').mockImplementation(() => {
        throw new Error('DB query failed');
      });

      const result = await reportQuestionService('65e9b5a995b6c7045a30d82a', 'asdf');

      expect((result as { error: string }).error).toEqual('DB query failed');
    });
  });

  describe('getReportedQuestions', () => {
    test('should return all reported questions', async () => {
      const mockQuestions: DatabaseQuestion[] = [];

      jest.spyOn(QuestionModel, 'find').mockResolvedValue(mockQuestions);

      const result = await getReportedQuestions();

      expect(result).toEqual([]);
    });

    test('should return empty db query fails', async () => {
      jest.spyOn(QuestionModel, 'find').mockImplementation(() => {
        throw new Error('DB query failed');
      });

      const result = await getReportedQuestions();

      expect(result).toEqual([]);
    });
  });

  describe('toggleHideQuestionService', () => {
    test('should initialize isHidden', async () => {
      const mockQuestion = {
        _id: new mongoose.Types.ObjectId('65e9b5a995b6c7045a30d823'),
        title: 'Controversial Question',
        text: 'Some content',
        save: jest.fn().mockResolvedValue(true),
      };

      jest.spyOn(QuestionModel, 'findById').mockResolvedValue(mockQuestion as any);

      const result = await toggleHideQuestionService('65e9b5a995b6c7045a30d823');

      expect((result as { msg: string }).msg).toEqual('Question visibility toggled successfully');
    });

    test('should return error when question not found', async () => {
      const mockQuestion = null;

      jest.spyOn(QuestionModel, 'findById').mockResolvedValue(mockQuestion as any);

      const result = await toggleHideQuestionService('65e9b5a995b6c7045a30d823');

      expect((result as { error: string }).error).toEqual('Question not found');
    });

    test('should catch error if db query fails', async () => {
      jest.spyOn(QuestionModel, 'findById').mockImplementation(() => {
        throw new Error('DB query failed');
      });

      const result = await toggleHideQuestionService('65e9b5a995b6c7045a30d823');

      expect((result as { error: string }).error).toEqual('DB query failed');
    });
  });

  describe('deleteQuestion', () => {
    test('should delete question', async () => {
      const mockQuestion = {
        _id: new mongoose.Types.ObjectId('65e9b5a995b6c7045a30d823'),
        title: 'Controversial Question',
        text: 'Some content',
      };

      jest.spyOn(QuestionModel, 'findOneAndDelete').mockResolvedValue(mockQuestion as any);

      const result = await deleteQuestion('65e9b5a995b6c7045a30d823');

      expect((result as DatabaseQuestion).title).toEqual('Controversial Question');
    });

    test('should throw error when question cant be found', async () => {
      const mockQuestion = null;

      jest.spyOn(QuestionModel, 'findOneAndDelete').mockResolvedValue(mockQuestion as any);

      await expect(deleteQuestion('65e9b5a995b6c7045a30d82e')).rejects.toThrow(
        'Failed to delete question',
      );
    });
  });

  describe('rejectQuestionReport', () => {
    test('should reject when valid question is found', async () => {
      const mockQuestion = {
        _id: new mongoose.Types.ObjectId('65e9b5a995b6c7045a30d823'),
        title: 'Controversial Question',
        text: 'Some content',
        save: jest.fn().mockResolvedValue(true),
      };

      jest.spyOn(QuestionModel, 'findById').mockResolvedValue(mockQuestion as any);

      const result = await rejectQuestionReport('65e9b5a995b6c7045a30d823');

      expect((result as { msg: string }).msg).toEqual('Report rejected successfully');
    });

    test('should return error when question not found', async () => {
      const mockQuestion = null;

      jest.spyOn(QuestionModel, 'findById').mockResolvedValue(mockQuestion as any);

      const result = await rejectQuestionReport('65e9b5a995b6c7045a30d823');

      expect((result as { error: string }).error).toEqual('Question not found');
    });

    test('should catch error if db query fails', async () => {
      jest.spyOn(QuestionModel, 'findById').mockImplementation(() => {
        throw new Error('DB query failed');
      });

      const result = await rejectQuestionReport('65e9b5a995b6c7045a30d823');

      expect((result as { error: string }).error).toEqual('DB query failed');
    });
  });

  describe('getAIRecommendationForQuestion', () => {
    const mockQueryAI = queryAI as jest.MockedFunction<typeof queryAI>;

    beforeEach(() => {
      mockQueryAI.mockClear();
    });

    test('should return AI recommendation for flagged question', async () => {
      const mockQuestion = {
        _id: new mongoose.Types.ObjectId('65e9b5a995b6c7045a30d823'),
        title: 'Controversial Question',
        text: 'Some content',
        reportedBy: ['user1', 'user2'],
      };

      jest.spyOn(QuestionModel, 'findById').mockResolvedValue(mockQuestion as any);
      mockQueryAI.mockResolvedValue({
        response:
          'This question appears to be appropriate despite reports. Recommend keeping it visible.',
      });

      const result = await getAIRecommendationForQuestion('65e9b5a995b6c7045a30d823');

      expect(result).toHaveProperty('recommendation');
      expect((result as any).recommendation).toContain('appropriate');
    });

    test('should return error if question not found', async () => {
      jest.spyOn(QuestionModel, 'findById').mockResolvedValue(null);

      const result = await getAIRecommendationForQuestion('65e9b5a995b6c7045a30d823');

      expect(result).toEqual({ error: 'Question not found' });
    });

    test('should handle questions with no reports', async () => {
      const mockQuestion = {
        _id: new mongoose.Types.ObjectId('65e9b5a995b6c7045a30d823'),
        title: 'Normal Question',
        text: 'Content',
        reportedBy: [],
      };

      jest.spyOn(QuestionModel, 'findById').mockResolvedValue(mockQuestion as any);
      mockQueryAI.mockResolvedValue({
        response: 'No reports, question seems fine.',
      });

      const result = await getAIRecommendationForQuestion('65e9b5a995b6c7045a30d823');

      expect(result).toHaveProperty('recommendation');
    });

    test('should return error if AI service fails', async () => {
      const mockQuestion = {
        _id: new mongoose.Types.ObjectId('65e9b5a995b6c7045a30d823'),
        title: 'Question',
        text: 'Content',
        reportedBy: ['user1'],
      };

      jest.spyOn(QuestionModel, 'findById').mockResolvedValue(mockQuestion as any);
      mockQueryAI.mockResolvedValue({ error: 'AI service error' });

      const result = await getAIRecommendationForQuestion('65e9b5a995b6c7045a30d823');

      expect(result).toHaveProperty('error');
      expect((result as any).error).toBe('AI service error');
    });

    test('should handle exceptions', async () => {
      jest.spyOn(QuestionModel, 'findById').mockRejectedValue(new Error('Database error'));

      const result = await getAIRecommendationForQuestion('65e9b5a995b6c7045a30d823');

      expect(result).toHaveProperty('error');
      expect((result as any).error).toContain('Error getting AI recommendation');
    });
  });

  describe('saveQuestion with aggregate tracking', () => {
    test('should increment daily question count when saving question', async () => {
      const mockQn = {
        title: 'New Question',
        text: 'Question content',
        tags: [tag1, tag2],
        askedBy: 'testuser',
        askDateTime: new Date(),
        answers: [],
        views: [],
        upVotes: [],
        downVotes: [],
        comments: [],
        community: null,
      };

      const mockAggregate = {
        date: '2025-11-24',
        newQuestions: 5,
      };

      jest
        .spyOn(AggregateQuestionModel, 'findOneAndUpdate')
        .mockResolvedValue(mockAggregate as any);
      jest.spyOn(QuestionModel, 'create').mockResolvedValue({
        ...mockQn,
        _id: new mongoose.Types.ObjectId(),
      } as any);

      const result = await saveQuestion(mockQn);

      expect(AggregateQuestionModel.findOneAndUpdate).toHaveBeenCalled();
      expect(result).not.toHaveProperty('error');
    });

    test('should create new aggregate if none exists for today', async () => {
      const mockQn = {
        title: 'New Question',
        text: 'Question content',
        tags: [tag1, tag2],
        askedBy: 'testuser',
        askDateTime: new Date(),
        answers: [],
        views: [],
        upVotes: [],
        downVotes: [],
        comments: [],
        community: null,
      };

      // First call returns null (no existing aggregate)
      // Second call returns newly created aggregate
      jest.spyOn(AggregateQuestionModel, 'findOneAndUpdate').mockResolvedValue({
        date: '2025-11-24',
        newQuestions: 1,
      } as any);

      jest.spyOn(QuestionModel, 'create').mockResolvedValue({
        ...mockQn,
        _id: new mongoose.Types.ObjectId(),
      } as any);

      const result = await saveQuestion(mockQn);

      expect(AggregateQuestionModel.findOneAndUpdate).toHaveBeenCalledWith(
        expect.objectContaining({ date: expect.any(String) }),
        { $inc: { newQuestions: 1 } },
        { upsert: true, new: true },
      );
      expect(result).not.toHaveProperty('error');
    });

    test('should return error if aggregate update fails', async () => {
      const mockQn = {
        title: 'New Question',
        text: 'Question content',
        tags: [tag1, tag2],
        askedBy: 'testuser',
        askDateTime: new Date(),
        answers: [],
        views: [],
        upVotes: [],
        downVotes: [],
        comments: [],
        community: null,
      };

      jest.spyOn(AggregateQuestionModel, 'findOneAndUpdate').mockResolvedValue(null);
      jest.spyOn(QuestionModel, 'create').mockResolvedValue({
        ...mockQn,
        _id: new mongoose.Types.ObjectId(),
      } as any);

      const result = await saveQuestion(mockQn);

      expect(result).toEqual({ error: 'Error when saving a question' });
    });
  });
});
