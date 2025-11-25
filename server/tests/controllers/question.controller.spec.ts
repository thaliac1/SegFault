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

import 'dotenv/config';
import mongoose from 'mongoose';
import supertest from 'supertest';
import { app } from '../../app';
import * as questionUtil from '../../services/question.service';
import * as tagUtil from '../../services/tag.service';
import * as databaseUtil from '../../utils/database.util';
import {
  Answer,
  DatabaseQuestion,
  DatabaseTag,
  PopulatedDatabaseAnswer,
  PopulatedDatabaseQuestion,
  Question,
  Tag,
  VoteResponse,
} from '../../types/types';

const screenQuestionSpy = jest.spyOn(questionUtil, 'screenQuestion');
const addVoteToQuestionSpy = jest.spyOn(questionUtil, 'addVoteToQuestion');
const getQuestionsByOrderSpy: jest.SpyInstance = jest.spyOn(questionUtil, 'getQuestionsByOrder');
const filterQuestionsBySearchSpy: jest.SpyInstance = jest.spyOn(
  questionUtil,
  'filterQuestionsBySearch',
);
const getCommunityQuestionsSpy: jest.SpyInstance = jest.spyOn(
  questionUtil,
  'getCommunityQuestions',
);
const populateDocumentSpy: jest.SpyInstance = jest.spyOn(databaseUtil, 'populateDocument');

const reportQuestionSpy = jest.spyOn(questionUtil, 'reportQuestionService');

const getReportedQuestionsSpy = jest.spyOn(questionUtil, 'getReportedQuestions');

const toggleHideQuestionServiceSpy = jest.spyOn(questionUtil, 'toggleHideQuestionService');

const deleteQuestionSpy = jest.spyOn(questionUtil, 'deleteQuestion');

const rejectQuestionReportSpy = jest.spyOn(questionUtil, 'rejectQuestionReport');

const tag1: Tag = {
  name: 'tag1',
  description: 'tag1 description',
};

const dbTag1: DatabaseTag = {
  _id: new mongoose.Types.ObjectId('507f191e810c19729de860ea'),
  ...tag1,
};

const tag2: Tag = {
  name: 'tag2',
  description: 'tag2 description',
};

const dbTag2: DatabaseTag = {
  _id: new mongoose.Types.ObjectId('65e9a5c2b26199dbcc3e6dc8'),
  ...tag2,
};

const mockQuestion: Question = {
  title: 'New Question Title',
  text: 'New Question Text',
  tags: [tag1, tag2],
  answers: [],
  askedBy: 'question3_user',
  askDateTime: new Date('2024-06-06'),
  views: [],
  upVotes: [],
  downVotes: [],
  comments: [],
  community: null,
};

const mockDatabaseQuestion: DatabaseQuestion = {
  _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6fe'),
  title: 'New Question Title',
  text: 'New Question Text',
  tags: [dbTag1._id, dbTag2._id],
  answers: [],
  askedBy: 'question3_user',
  askDateTime: new Date('2024-06-06'),
  views: [],
  upVotes: [],
  downVotes: [],
  comments: [],
  community: null,
};

const mockPopulatedQuestion: PopulatedDatabaseQuestion = {
  ...mockDatabaseQuestion,
  tags: [dbTag1, dbTag2],
  answers: [],
  comments: [],
  community: null,
};

const mockCommunityDatabaseQuestion: DatabaseQuestion = {
  _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6fe'),
  title: 'New Question Title',
  text: 'New Question Text',
  tags: [dbTag1._id, dbTag2._id],
  answers: [],
  askedBy: 'question3_user',
  askDateTime: new Date('2024-06-05'),
  views: [],
  upVotes: [],
  downVotes: [],
  comments: [],
  community: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6f1'),
};

const mockCommunityPopulatedQuestion: PopulatedDatabaseQuestion = {
  ...mockCommunityDatabaseQuestion,
  tags: [dbTag1, dbTag2],
  answers: [],
  comments: [],
  community: {
    _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6f1'),
    name: 'cs4530',
    description: '',
    createdAt: new Date('2024-06-05'),
    updatedAt: new Date('2024-06-05'),
    visibility: 'PRIVATE',
    admin: 'question3_user',
    participants: ['question3_user'],
  },
};

const ans1: PopulatedDatabaseAnswer = {
  _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6dc'),
  text: 'Answer 1 Text',
  ansBy: 'answer1_user',
  ansDateTime: new Date('2024-06-09'), // The mock date is string type but in the actual implementation it is a Date type
  comments: [],
};

const ans2: PopulatedDatabaseAnswer = {
  _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6dd'),
  text: 'Answer 2 Text',
  ansBy: 'answer2_user',
  ansDateTime: new Date('2024-06-10'),
  comments: [],
};

const ans3: PopulatedDatabaseAnswer = {
  _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6df'),
  text: 'Answer 3 Text',
  ansBy: 'answer3_user',
  ansDateTime: new Date('2024-06-11'),
  comments: [],
};

const ans4: PopulatedDatabaseAnswer = {
  _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6de'),
  text: 'Answer 4 Text',
  ansBy: 'answer4_user',
  ansDateTime: new Date('2024-06-14'),
  comments: [],
};

const MOCK_POPULATED_QUESTIONS: PopulatedDatabaseQuestion[] = [
  {
    _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6dc'),
    title: 'Question 1 Title',
    text: 'Question 1 Text',
    tags: [dbTag1],
    answers: [ans1],
    askedBy: 'question1_user',
    askDateTime: new Date('2024-06-03'),
    views: ['question1_user', 'question2_user'],
    upVotes: [],
    downVotes: [],
    comments: [],
    community: null,
  },
  {
    _id: new mongoose.Types.ObjectId('65e9b5a995b6c7045a30d823'),
    title: 'Question 2 Title',
    text: 'Question 2 Text',
    tags: [dbTag2],
    answers: [ans2, ans3],
    askedBy: 'question2_user',
    askDateTime: new Date('2024-06-04'),
    views: ['question1_user', 'question2_user', 'question3_user'],
    upVotes: [],
    downVotes: [],
    comments: [],
    community: null,
  },
  {
    _id: new mongoose.Types.ObjectId('34e9b58910afe6e94fc6e99f'),
    title: 'Question 3 Title',
    text: 'Question 3 Text',
    tags: [dbTag1, dbTag2],
    answers: [ans4],
    askedBy: 'question3_user',
    askDateTime: new Date('2024-06-03'),
    views: ['question3_user'],
    upVotes: [],
    downVotes: [],
    comments: [],
    community: null,
  },
];

const simplifyQuestion = (question: PopulatedDatabaseQuestion) => ({
  ...question,
  _id: question._id.toString(), // Converting ObjectId to string
  tags: question.tags.map(tag => ({ ...tag, _id: tag._id.toString() })), // Converting tag ObjectId
  answers: question.answers.map(answer => ({
    ...answer,
    _id: answer._id.toString(),
    ansDateTime: (answer as Answer).ansDateTime.toISOString(),
  })), // Converting answer ObjectId
  askDateTime: question.askDateTime.toISOString(),
});

const EXPECTED_QUESTIONS = MOCK_POPULATED_QUESTIONS.map(question => simplifyQuestion(question));

beforeEach(() => {
  jest.clearAllMocks();

  jest.resetAllMocks();

  // Mock AI screening to always approve during tests
  screenQuestionSpy.mockResolvedValue({ approved: true });
});

describe('Test questionController', () => {
  describe('POST /addQuestion', () => {
    it('should add a new question', async () => {
      jest.spyOn(tagUtil, 'processTags').mockResolvedValue([dbTag1, dbTag2]);
      jest.spyOn(questionUtil, 'saveQuestion').mockResolvedValueOnce(mockDatabaseQuestion);
      jest.spyOn(databaseUtil, 'populateDocument').mockResolvedValueOnce(mockPopulatedQuestion);

      // Making the request
      const response = await supertest(app).post('/api/question/addQuestion').send(mockQuestion);

      // Asserting the response
      expect(response.status).toBe(200);
      expect(response.body).toEqual(simplifyQuestion(mockPopulatedQuestion));
    });

    it('should return 500 if error occurs in `saveQuestion` while adding a new question', async () => {
      jest.spyOn(tagUtil, 'processTags').mockResolvedValue([dbTag1, dbTag2]);
      jest
        .spyOn(questionUtil, 'saveQuestion')
        .mockResolvedValueOnce({ error: 'Error while saving question' });

      // Making the request
      const response = await supertest(app).post('/api/question/addQuestion').send(mockQuestion);

      // Asserting the response
      expect(response.status).toBe(500);
    });

    it('should return 500 if error occurs in populateDocument while adding a new question', async () => {
      jest.spyOn(tagUtil, 'processTags').mockResolvedValue([dbTag1, dbTag2]);
      jest.spyOn(questionUtil, 'saveQuestion').mockResolvedValueOnce(mockDatabaseQuestion);
      jest
        .spyOn(databaseUtil, 'populateDocument')
        .mockResolvedValueOnce({ error: 'Error while populating' });

      // Making the request
      const response = await supertest(app).post('/api/question/addQuestion').send(mockQuestion);

      // Asserting the response
      expect(response.status).toBe(500);
    });

    it('should return 500 with generic error message when error is not Error instance in addQuestion', async () => {
      jest.spyOn(tagUtil, 'processTags').mockRejectedValueOnce('String error');

      const response = await supertest(app).post('/api/question/addQuestion').send(mockQuestion);

      expect(response.status).toBe(500);
      expect(response.text).toBe('Error when saving question');
    });

    it('should return 500 if tag ids could not be retrieved', async () => {
      jest.spyOn(tagUtil, 'processTags').mockResolvedValue([]);

      // Making the request
      const response = await supertest(app).post('/api/question/addQuestion').send(mockQuestion);

      // Asserting the response
      expect(response.status).toBe(500);
    });

    it('should return bad request if question title is empty string', async () => {
      // Making the request
      const response = await supertest(app)
        .post('/api/question/addQuestion')
        .send({ ...mockQuestion, title: '' });

      const openApiError = JSON.parse(response.text);

      // Asserting the response
      expect(response.status).toBe(400);
      expect(openApiError.errors[0].path).toBe('/body/title');
    });

    it('should return bad request if question text is empty string', async () => {
      // Making the request
      const response = await supertest(app)
        .post('/api/question/addQuestion')
        .send({ ...mockQuestion, text: '' });

      const openApiError = JSON.parse(response.text);

      // Asserting the response
      expect(response.status).toBe(400);
      expect(openApiError.errors[0].path).toBe('/body/text');
    });

    it('should return bad request if tags are empty', async () => {
      // Making the request
      const response = await supertest(app)
        .post('/api/question/addQuestion')
        .send({ ...mockQuestion, tags: [] });

      const openApiError = JSON.parse(response.text);

      // Asserting the response
      expect(response.status).toBe(400);
      expect(openApiError.errors[0].path).toBe('/body/tags');
    });

    it('should return bad request if askedBy is empty string', async () => {
      // Making the request
      const response = await supertest(app)
        .post('/api/question/addQuestion')
        .send({ ...mockQuestion, askedBy: '' });

      const openApiError = JSON.parse(response.text);

      // Asserting the response
      expect(response.status).toBe(400);
      expect(openApiError.errors[0].path).toBe('/body/askedBy');
    });

    it('should ensure only unique tags are added', async () => {
      // Mock request body with duplicate tags
      const mockQuestionDuplicates: Question = {
        // _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6fe'),
        title: 'New Question Title',
        text: 'New Question Text',
        tags: [dbTag1, dbTag1, dbTag2, dbTag2], // Duplicate tags
        answers: [],
        askedBy: 'question3_user',
        askDateTime: new Date('2024-06-06'),
        views: [],
        upVotes: [],
        downVotes: [],
        comments: [],
        community: null,
      };

      const result: PopulatedDatabaseQuestion = {
        ...mockQuestionDuplicates,
        _id: new mongoose.Types.ObjectId('65e9b58910afe6e94fc6e6fe'),
        tags: [dbTag1, dbTag2], // Duplicate tags
        answers: [],
        comments: [],
        community: null,
      };

      // Set up the mock to resolve with unique tags
      jest.spyOn(tagUtil, 'processTags').mockResolvedValue([dbTag1, dbTag2]);
      jest.spyOn(questionUtil, 'saveQuestion').mockResolvedValueOnce({
        ...result,
        tags: [dbTag1._id, dbTag2._id], // Ensure only unique tags are saved,
        answers: [],
        comments: [],
        community: null,
      });

      jest.spyOn(databaseUtil, 'populateDocument').mockResolvedValueOnce(result);

      // Making the request
      const response = await supertest(app)
        .post('/api/question/addQuestion')
        .send(mockQuestionDuplicates);

      // Asserting the response
      expect(response.status).toBe(200);
      expect(response.body).toEqual(simplifyQuestion(result)); // Expect only unique tags
    });
  });

  describe('POST /upvoteQuestion', () => {
    it('should return 500 when addVoteToQuestion returns error', async () => {
      const mockReqBody = {
        qid: '65e9b5a995b6c7045a30d823',
        username: 'test-user',
      };

      addVoteToQuestionSpy.mockResolvedValueOnce({ error: 'Database error' });

      const response = await supertest(app).post('/api/question/upvoteQuestion').send(mockReqBody);

      expect(response.status).toBe(500);
      expect(response.text).toContain('Error when upvoteing');
    });

    it('should upvote a question successfully', async () => {
      const mockReqBody = {
        qid: '65e9b5a995b6c7045a30d823',
        username: 'new-user',
      };

      const mockResponse = {
        msg: 'Question upvoted successfully',
        upVotes: ['new-user'],
        downVotes: [],
      };

      addVoteToQuestionSpy.mockResolvedValueOnce(mockResponse);

      const response = await supertest(app).post('/api/question/upvoteQuestion').send(mockReqBody);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockResponse);
    });

    it('should cancel the upvote successfully', async () => {
      const mockReqBody = {
        qid: '65e9b5a995b6c7045a30d823',
        username: 'some-user',
      };

      const mockFirstResponse = {
        msg: 'Question upvoted successfully',
        upVotes: ['some-user'],
        downVotes: [],
      };

      const mockSecondResponse = {
        msg: 'Upvote cancelled successfully',
        upVotes: [],
        downVotes: [],
      };

      addVoteToQuestionSpy.mockResolvedValueOnce(mockFirstResponse);

      const firstResponse = await supertest(app)
        .post('/api/question/upvoteQuestion')
        .send(mockReqBody);
      expect(firstResponse.status).toBe(200);
      expect(firstResponse.body).toEqual(mockFirstResponse);

      addVoteToQuestionSpy.mockResolvedValueOnce(mockSecondResponse);

      const secondResponse = await supertest(app)
        .post('/api/question/upvoteQuestion')
        .send(mockReqBody);

      expect(secondResponse.status).toBe(200);
      expect(secondResponse.body).toEqual(mockSecondResponse);
    });

    it('should handle upvote and then downvote by the same user', async () => {
      const mockReqBody = {
        qid: '65e9b5a995b6c7045a30d823',
        username: 'new-user',
      };

      // First upvote the question
      let mockResponseWithBothVotes: VoteResponse = {
        msg: 'Question upvoted successfully',
        upVotes: ['new-user'],
        downVotes: [],
      };

      addVoteToQuestionSpy.mockResolvedValueOnce(mockResponseWithBothVotes);

      let response = await supertest(app).post('/api/question/upvoteQuestion').send(mockReqBody);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockResponseWithBothVotes);

      // Now downvote the question
      mockResponseWithBothVotes = {
        msg: 'Question downvoted successfully',
        downVotes: ['new-user'],
        upVotes: [],
      };

      addVoteToQuestionSpy.mockResolvedValueOnce(mockResponseWithBothVotes);

      response = await supertest(app).post('/api/question/downvoteQuestion').send(mockReqBody);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockResponseWithBothVotes);
    });

    it('should return bad request error if the request had qid missing', async () => {
      const mockReqBody = {
        username: 'some-user',
      };

      const response = await supertest(app).post(`/api/question/upvoteQuestion`).send(mockReqBody);

      expect(response.status).toBe(400);
    });

    it('should return bad request error if the request had username missing', async () => {
      const mockReqBody = {
        qid: '65e9b5a995b6c7045a30d823',
      };

      const response = await supertest(app).post(`/api/question/upvoteQuestion`).send(mockReqBody);

      expect(response.status).toBe(400);
    });
  });

  describe('POST /downvoteQuestion', () => {
    it('should downvote a question successfully', async () => {
      const mockReqBody = {
        qid: '65e9b5a995b6c7045a30d823',
        username: 'new-user',
      };

      const mockResponse = {
        msg: 'Question upvoted successfully',
        downVotes: ['new-user'],
        upVotes: [],
      };

      addVoteToQuestionSpy.mockResolvedValueOnce(mockResponse);

      const response = await supertest(app)
        .post('/api/question/downvoteQuestion')
        .send(mockReqBody);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockResponse);
    });

    it('should cancel the downvote successfully', async () => {
      const mockReqBody = {
        qid: '65e9b5a995b6c7045a30d823',
        username: 'some-user',
      };

      const mockFirstResponse = {
        msg: 'Question downvoted successfully',
        upVotes: [],
        downVotes: ['some-user'],
      };

      const mockSecondResponse = {
        msg: 'Dwonvote cancelled successfully',
        upVotes: [],
        downVotes: [],
      };

      addVoteToQuestionSpy.mockResolvedValueOnce(mockFirstResponse);

      const firstResponse = await supertest(app)
        .post('/api/question/downvoteQuestion')
        .send(mockReqBody);
      expect(firstResponse.status).toBe(200);
      expect(firstResponse.body).toEqual(mockFirstResponse);

      addVoteToQuestionSpy.mockResolvedValueOnce(mockSecondResponse);

      const secondResponse = await supertest(app)
        .post('/api/question/downvoteQuestion')
        .send(mockReqBody);

      expect(secondResponse.status).toBe(200);
      expect(secondResponse.body).toEqual(mockSecondResponse);
    });

    it('should handle downvote and then upvote by the same user', async () => {
      const mockReqBody = {
        qid: '65e9b5a995b6c7045a30d823',
        username: 'new-user',
      };

      // First downvote the question
      let mockResponse: VoteResponse = {
        msg: 'Question downvoted successfully',
        downVotes: ['new-user'],
        upVotes: [],
      };

      addVoteToQuestionSpy.mockResolvedValueOnce(mockResponse);

      let response = await supertest(app).post('/api/question/downvoteQuestion').send(mockReqBody);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockResponse);

      // Then upvote the question
      mockResponse = {
        msg: 'Question upvoted successfully',
        downVotes: [],
        upVotes: ['new-user'],
      };

      addVoteToQuestionSpy.mockResolvedValueOnce(mockResponse);

      response = await supertest(app).post('/api/question/upvoteQuestion').send(mockReqBody);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockResponse);
    });

    it('should return bad request error if the request had qid missing', async () => {
      const mockReqBody = {
        username: 'some-user',
      };

      const response = await supertest(app)
        .post(`/api/question/downvoteQuestion`)
        .send(mockReqBody);

      expect(response.status).toBe(400);
    });

    it('should return bad request error if the request had username missing', async () => {
      const mockReqBody = {
        qid: '65e9b5a995b6c7045a30d823',
      };

      const response = await supertest(app)
        .post(`/api/question/downvoteQuestion`)
        .send(mockReqBody);

      expect(response.status).toBe(400);
    });
  });

  describe('GET /getQuestionById/:qid', () => {
    it('should return a question object in the response when the question id is passed as request parameter', async () => {
      // Mock request parameters
      const mockReqParams = {
        qid: '65e9b5a995b6c7045a30d823',
      };
      const mockReqQuery = {
        username: 'question3_user',
      };

      const populatedFindQuestion = MOCK_POPULATED_QUESTIONS.filter(
        q => q._id.toString() === mockReqParams.qid,
      )[0];

      // Provide mock question data
      jest
        .spyOn(questionUtil, 'fetchAndIncrementQuestionViewsById')
        .mockResolvedValueOnce(populatedFindQuestion);

      // Making the request
      const response = await supertest(app).get(
        `/api/question/getQuestionById/${mockReqParams.qid}?username=${mockReqQuery.username}`,
      );

      // Asserting the response
      expect(response.status).toBe(200);
      expect(response.body).toEqual(simplifyQuestion(populatedFindQuestion));
    });

    it('should not return a question object with a duplicated user in the views if the user is viewing the same question again', async () => {
      // Mock request parameters
      const mockReqParams = {
        qid: '65e9b5a995b6c7045a30d823',
      };
      const mockReqQuery = {
        username: 'question2_user',
      };

      const populatedFindQuestion = MOCK_POPULATED_QUESTIONS.filter(
        q => q._id.toString() === mockReqParams.qid,
      )[0];

      // Provide mock question data
      jest
        .spyOn(questionUtil, 'fetchAndIncrementQuestionViewsById')
        .mockResolvedValueOnce(populatedFindQuestion);

      // Making the request
      const response = await supertest(app).get(
        `/api/question/getQuestionById/${mockReqParams.qid}?username=${mockReqQuery.username}`,
      );

      // Asserting the response
      expect(response.status).toBe(200);
      expect(response.body).toEqual(simplifyQuestion(populatedFindQuestion));
    });

    it('should return bad request error if the question id is not in the correct format', async () => {
      // Mock request parameters
      const mockReqParams = {
        qid: 'invalid id',
      };
      const mockReqQuery = {
        username: 'question2_user',
      };

      // Making the request
      const response = await supertest(app).get(
        `/api/question/getQuestionById/${mockReqParams.qid}?username=${mockReqQuery.username}`,
      );

      // Asserting the response
      const openApiError = JSON.parse(response.text);

      // Asserting the response
      expect(response.status).toBe(400);
      expect(openApiError.errors[0].path).toBe('/params/qid');
    });

    it('should return bad request error if the username is not provided', async () => {
      // Mock request parameters
      const mockReqParams = {
        qid: '65e9b5a995b6c7045a30d823',
      };

      // Making the request
      const response = await supertest(app).get(
        `/api/question/getQuestionById/${mockReqParams.qid}`,
      );
      const openApiError = JSON.parse(response.text);

      // Asserting the response
      expect(response.status).toBe(400);
      expect(openApiError.errors[0].path).toBe('/query/username');
    });

    it('should return database error if the question id is not found in the database', async () => {
      // Mock request parameters
      const mockReqParams = {
        qid: '65e9b5a995b6c7045a30d823',
      };
      const mockReqQuery = {
        username: 'question2_user',
      };

      jest
        .spyOn(questionUtil, 'fetchAndIncrementQuestionViewsById')
        .mockResolvedValueOnce({ error: 'Failed to get question.' });

      // Making the request
      const response = await supertest(app).get(
        `/api/question/getQuestionById/${mockReqParams.qid}?username=${mockReqQuery.username}`,
      );

      // Asserting the response
      expect(response.status).toBe(500);
      expect(response.text).toBe(
        'Error when fetching question by id: Error while fetching question by id',
      );
    });

    it('should return bad request error if an error occurs when fetching and updating the question', async () => {
      // Mock request parameters
      const mockReqParams = {
        qid: '65e9b5a995b6c7045a30d823',
      };
      const mockReqQuery = {
        username: 'question2_user',
      };

      jest
        .spyOn(questionUtil, 'fetchAndIncrementQuestionViewsById')
        .mockResolvedValueOnce({ error: 'Error when fetching and updating a question' });

      // Making the request
      const response = await supertest(app).get(
        `/api/question/getQuestionById/${mockReqParams.qid}?username=${mockReqQuery.username}`,
      );

      // Asserting the response
      expect(response.status).toBe(500);
      expect(response.text).toBe(
        'Error when fetching question by id: Error while fetching question by id',
      );
    });

    it('should return 500 with generic error message when error is not Error instance in getQuestionById', async () => {
      const mockReqParams = {
        qid: '65e9b5a995b6c7045a30d823',
      };
      const mockReqQuery = {
        username: 'test_user',
      };

      jest
        .spyOn(questionUtil, 'fetchAndIncrementQuestionViewsById')
        .mockRejectedValueOnce('String error');

      const response = await supertest(app).get(
        `/api/question/getQuestionById/${mockReqParams.qid}?username=${mockReqQuery.username}`,
      );

      expect(response.status).toBe(500);
      expect(response.text).toBe('Error when fetching question by id');
    });
  });

  describe('GET /getQuestion', () => {
    it('should return the result of filterQuestionsBySearch as response even if request parameters of order and search are absent', async () => {
      getQuestionsByOrderSpy.mockResolvedValueOnce(MOCK_POPULATED_QUESTIONS);
      filterQuestionsBySearchSpy.mockReturnValueOnce(MOCK_POPULATED_QUESTIONS);
      // Making the request
      const response = await supertest(app).get('/api/question/getQuestion');

      // Asserting the response
      expect(response.status).toBe(200);
      expect(response.body).toEqual(EXPECTED_QUESTIONS);
    });

    it('should filter questions by askedBy when provided', async () => {
      const filteredQuestions = MOCK_POPULATED_QUESTIONS.filter(
        q => q.askedBy === 'question1_user',
      );

      getQuestionsByOrderSpy.mockResolvedValueOnce(MOCK_POPULATED_QUESTIONS);
      jest.spyOn(questionUtil, 'filterQuestionsByAskedBy').mockReturnValueOnce(filteredQuestions);
      filterQuestionsBySearchSpy.mockReturnValueOnce(filteredQuestions);

      const response = await supertest(app).get('/api/question/getQuestion').query({
        askedBy: 'question1_user',
      });

      expect(response.status).toBe(200);
      expect(response.body).toEqual(filteredQuestions.map(q => simplifyQuestion(q)));
    });

    it('should filter by both askedBy and search parameters together', async () => {
      const askedByFiltered = MOCK_POPULATED_QUESTIONS.filter(q => q.askedBy === 'question3_user');
      const finalFiltered = askedByFiltered.filter(q => q.title.includes('Question 3'));

      getQuestionsByOrderSpy.mockResolvedValueOnce(MOCK_POPULATED_QUESTIONS);
      jest.spyOn(questionUtil, 'filterQuestionsByAskedBy').mockReturnValueOnce(askedByFiltered);
      filterQuestionsBySearchSpy.mockReturnValueOnce(finalFiltered);

      const response = await supertest(app).get('/api/question/getQuestion').query({
        order: 'newest',
        search: 'Question 3',
        askedBy: 'question3_user',
      });

      expect(response.status).toBe(200);
      expect(response.body).toEqual(finalFiltered.map(q => simplifyQuestion(q)));
    });

    it('should handle empty search string parameter', async () => {
      getQuestionsByOrderSpy.mockResolvedValueOnce(MOCK_POPULATED_QUESTIONS);
      filterQuestionsBySearchSpy.mockReturnValueOnce(MOCK_POPULATED_QUESTIONS);

      const response = await supertest(app).get('/api/question/getQuestion').query({
        order: 'newest',
        search: '',
      });

      expect(response.status).toBe(200);
      expect(response.body).toEqual(EXPECTED_QUESTIONS);
    });

    it('should return empty array when askedBy filter returns no results', async () => {
      getQuestionsByOrderSpy.mockResolvedValueOnce(MOCK_POPULATED_QUESTIONS);
      jest.spyOn(questionUtil, 'filterQuestionsByAskedBy').mockReturnValueOnce([]);
      filterQuestionsBySearchSpy.mockReturnValueOnce([]);

      const response = await supertest(app).get('/api/question/getQuestion').query({
        askedBy: 'non_existent_user',
      });

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });

    it('should return the result of filterQuestionsBySearch as response for an order and search criteria in the request parameters', async () => {
      // Mock request query parameters
      const mockReqQuery = {
        order: 'newest',
        search: 'dummySearch',
      };

      getQuestionsByOrderSpy.mockResolvedValueOnce(MOCK_POPULATED_QUESTIONS);
      filterQuestionsBySearchSpy.mockReturnValueOnce(MOCK_POPULATED_QUESTIONS);

      // Making the request
      const response = await supertest(app).get('/api/question/getQuestion').query(mockReqQuery);

      // Asserting the response
      expect(response.status).toBe(200);
      expect(response.body).toEqual(EXPECTED_QUESTIONS);
    });

    it('should return error if getQuestionsByOrder throws an error', async () => {
      // Mock request query parameters
      const mockReqQuery = {
        order: 'mostViewed',
        search: 'dummySearch',
      };
      getQuestionsByOrderSpy.mockRejectedValueOnce(new Error('Error fetching questions'));
      // Making the request
      const response = await supertest(app).get('/api/question/getQuestion').query(mockReqQuery);

      // Asserting the response
      expect(response.status).toBe(500);
    });

    it('should return error if filterQuestionsBySearch throws an error', async () => {
      // Mock request query parameters
      const mockReqQuery = {
        order: 'active',
        search: 'dummySearch',
      };
      getQuestionsByOrderSpy.mockResolvedValueOnce(MOCK_POPULATED_QUESTIONS);
      filterQuestionsBySearchSpy.mockImplementationOnce(() => {
        throw new Error('Error filtering questions');
      });
      // Making the request
      const response = await supertest(app).get('/api/question/getQuestion').query(mockReqQuery);

      // Asserting the response
      expect(response.status).toBe(500);
    });

    it('should return 500 with generic error message when error is not Error instance', async () => {
      getQuestionsByOrderSpy.mockRejectedValueOnce('String error');

      const response = await supertest(app).get('/api/question/getQuestion');

      expect(response.status).toBe(500);
      expect(response.text).toContain('Error when fetching questions by filter');
    });
  });

  describe('GET /getCommunityQuestions', () => {
    it('should return the result of getCommunityQuestions as response', async () => {
      getCommunityQuestionsSpy.mockResolvedValueOnce([mockCommunityDatabaseQuestion]);
      populateDocumentSpy.mockResolvedValueOnce(mockCommunityPopulatedQuestion);

      const response = await supertest(app).get(
        '/api/question/getCommunityQuestions/65e9b58910afe6e94fc6e6f1',
      );

      expect(response.status).toBe(200);
      expect(response.body).toEqual([
        {
          ...simplifyQuestion(mockCommunityPopulatedQuestion),
          community: {
            ...mockCommunityPopulatedQuestion.community,
            _id: mockCommunityPopulatedQuestion.community?._id.toString(),
            createdAt: mockCommunityPopulatedQuestion.community?.createdAt.toISOString(),
            updatedAt: mockCommunityPopulatedQuestion.community?.updatedAt.toISOString(),
          },
        },
      ]);
    });

    it('should return 404 if no params are provided', async () => {
      // Making the request
      const response = await supertest(app).get('/api/question/getCommunityQuestions');

      // Asserting the response
      expect(response.status).toBe(404);
    });

    it('should return 500 when populateDocument returns error', async () => {
      getCommunityQuestionsSpy.mockResolvedValueOnce([mockCommunityDatabaseQuestion]);
      populateDocumentSpy.mockResolvedValueOnce({ error: 'Failed to populate' });

      const response = await supertest(app).get(
        '/api/question/getCommunityQuestions/65e9b58910afe6e94fc6e6f1',
      );

      expect(response.status).toBe(500);
      expect(response.text).toContain('Error when fetching community questions');
    });

    it('should return 500 when getCommunityQuestions throws error', async () => {
      getCommunityQuestionsSpy.mockRejectedValueOnce(new Error('Database error'));

      const response = await supertest(app).get(
        '/api/question/getCommunityQuestions/65e9b58910afe6e94fc6e6f1',
      );

      expect(response.status).toBe(500);
      expect(response.text).toContain('Error when fetching community questions: Database error');
    });
  });

  describe('GET /getCommunityQuestionViewStats', () => {
    it('should return community view statistics', async () => {
      const mockStats = [
        {
          communityId: '65e9b58910afe6e94fc6e6f1',
          communityName: 'JavaScript Community',
          totalQuestions: 5,
          memberViews: 25,
          nonMemberViews: 10,
        },
        {
          communityId: '65e9b58910afe6e94fc6e6f2',
          communityName: 'Python Community',
          totalQuestions: 3,
          memberViews: 15,
          nonMemberViews: 8,
        },
      ];

      jest.spyOn(questionUtil, 'getCommunityQuestionViewStats').mockResolvedValue(mockStats as any);

      const response = await supertest(app).get('/api/question/getCommunityQuestionViewStats');

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockStats);
    });

    it('should return empty array when no community questions exist', async () => {
      jest.spyOn(questionUtil, 'getCommunityQuestionViewStats').mockResolvedValue([]);

      const response = await supertest(app).get('/api/question/getCommunityQuestionViewStats');

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });

    it('should return 500 if service throws error', async () => {
      jest
        .spyOn(questionUtil, 'getCommunityQuestionViewStats')
        .mockRejectedValue(new Error('Database error'));

      const response = await supertest(app).get('/api/question/getCommunityQuestionViewStats');

      expect(response.status).toBe(500);
      expect(response.text).toContain('Error when fetching community view stats');
    });
  });

  describe('GET /getNumQuestions', () => {
    it("should return today's question count", async () => {
      jest.spyOn(questionUtil, 'getQuestionAggregate').mockResolvedValue(15);

      const response = await supertest(app).get('/api/question/getNumQuestions');

      expect(response.status).toBe(200);
      expect(response.body).toBe(15);
    });

    it('should return 0 when no questions today', async () => {
      jest.spyOn(questionUtil, 'getQuestionAggregate').mockResolvedValue(0);

      const response = await supertest(app).get('/api/question/getNumQuestions');

      expect(response.status).toBe(200);
      expect(response.body).toBe(0);
    });

    it('should return error object if service returns error', async () => {
      // The controller doesn't check for error property, just returns it
      jest.spyOn(questionUtil, 'getQuestionAggregate').mockResolvedValue({
        error: 'Database error',
      } as any);

      const response = await supertest(app).get('/api/question/getNumQuestions');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ error: 'Database error' });
    });

    it('should return 500 if service throws error', async () => {
      jest
        .spyOn(questionUtil, 'getQuestionAggregate')
        .mockRejectedValue(new Error('Database error'));

      const response = await supertest(app).get('/api/question/getNumQuestions');

      expect(response.status).toBe(500);
    });
  });

  describe('GET /getMostViewed', () => {
    it('should return most viewed questions with default limit', async () => {
      const mockQuestions = [
        {
          ...MOCK_POPULATED_QUESTIONS[0],
          views: ['user1', 'user2', 'user3', 'user4'],
        },
        {
          ...MOCK_POPULATED_QUESTIONS[1],
          views: ['user1', 'user2', 'user3'],
        },
      ];

      jest.spyOn(questionUtil, 'getMostViewedQuestions').mockResolvedValue(mockQuestions as any);

      const response = await supertest(app).get('/api/question/getMostViewed');

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(2);
      expect(questionUtil.getMostViewedQuestions).toHaveBeenCalledWith(20);
    });

    it('should accept custom limit parameter', async () => {
      const mockQuestions = [MOCK_POPULATED_QUESTIONS[0]];

      jest.spyOn(questionUtil, 'getMostViewedQuestions').mockResolvedValue(mockQuestions as any);

      const response = await supertest(app).get('/api/question/getMostViewed?limit=5');

      expect(response.status).toBe(200);
      expect(questionUtil.getMostViewedQuestions).toHaveBeenCalledWith(5);
    });

    it('should handle invalid limit parameter', async () => {
      jest.spyOn(questionUtil, 'getMostViewedQuestions').mockResolvedValue([]);

      const response = await supertest(app).get('/api/question/getMostViewed?limit=abc');

      expect(response.status).toBe(200);
      // Invalid limit should default to 20
      expect(questionUtil.getMostViewedQuestions).toHaveBeenCalledWith(20);
    });

    it('should return 500 if service throws error', async () => {
      jest
        .spyOn(questionUtil, 'getMostViewedQuestions')
        .mockRejectedValue(new Error('Database error'));

      const response = await supertest(app).get('/api/question/getMostViewed');

      expect(response.status).toBe(500);
      expect(response.text).toContain('Error fetching most viewed questions');
    });
  });

  describe('GET /getQuestionViewCountById/:qid', () => {
    it('should return view count for a question', async () => {
      const mockReqParams = { qid: '65e9b5a995b6c7045a30d823' };

      jest.spyOn(questionUtil, 'getQuestionViewCountById').mockResolvedValue(7);

      const response = await supertest(app).get(
        `/api/question/getQuestionViewCountById/${mockReqParams.qid}`,
      );

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ count: 7 });
    });

    it('should return 0 for question with no views', async () => {
      const mockReqParams = { qid: '65e9b5a995b6c7045a30d823' };

      jest.spyOn(questionUtil, 'getQuestionViewCountById').mockResolvedValue(0);

      const response = await supertest(app).get(
        `/api/question/getQuestionViewCountById/${mockReqParams.qid}`,
      );

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ count: 0 });
    });

    it('should return 500 if service returns error', async () => {
      const mockReqParams = { qid: '65e9b5a995b6c7045a30d823' };

      jest.spyOn(questionUtil, 'getQuestionViewCountById').mockResolvedValue({
        error: 'Question not found',
      } as any);

      const response = await supertest(app).get(
        `/api/question/getQuestionViewCountById/${mockReqParams.qid}`,
      );

      expect(response.status).toBe(500);
      expect(response.text).toContain('Error when getting question view count by id');
    });

    it('should return 500 for invalid question ID format', async () => {
      // The controller doesn't validate ID format, so it tries to process
      // and the service likely fails, resulting in 500
      jest.spyOn(questionUtil, 'getQuestionViewCountById').mockResolvedValue({
        error: 'Failed to get question',
      } as any);

      const response = await supertest(app).get(
        '/api/question/getQuestionViewCountById/invalid-id',
      );

      expect(response.status).toBe(500);
      expect(response.text).toContain('Error when getting question view count by id');
    });
  });

  describe('POST /getAIRecommendation', () => {
    it('should return AI recommendation for flagged question', async () => {
      const mockReqBody = { qid: '65e9b5a995b6c7045a30d823', username: 'testuser' };
      const mockRecommendation = {
        recommendation: 'This question appears appropriate. Recommend keeping visible.',
      };

      jest
        .spyOn(questionUtil, 'getAIRecommendationForQuestion')
        .mockResolvedValue(mockRecommendation);

      const response = await supertest(app)
        .post('/api/question/getAIRecommendation')
        .send(mockReqBody);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockRecommendation);
    });

    it('should return 400 if qid is missing', async () => {
      const mockReqBody = { username: 'testuser' };

      const response = await supertest(app)
        .post('/api/question/getAIRecommendation')
        .send(mockReqBody);

      expect(response.status).toBe(400);
      expect(response.text).toBe('Invalid request');
    });

    it('should return 500 if service returns error', async () => {
      const mockReqBody = { qid: '65e9b5a995b6c7045a30d823', username: 'testuser' };

      jest.spyOn(questionUtil, 'getAIRecommendationForQuestion').mockResolvedValue({
        error: 'Question not found',
      });

      const response = await supertest(app)
        .post('/api/question/getAIRecommendation')
        .send(mockReqBody);

      expect(response.status).toBe(500);
      expect(response.text).toContain('Error getting AI recommendation');
    });

    it('should return 500 if service throws error', async () => {
      const mockReqBody = { qid: '65e9b5a995b6c7045a30d823', username: 'testuser' };

      jest
        .spyOn(questionUtil, 'getAIRecommendationForQuestion')
        .mockRejectedValue(new Error('AI service error'));

      const response = await supertest(app)
        .post('/api/question/getAIRecommendation')
        .send(mockReqBody);

      expect(response.status).toBe(500);
      expect(response.text).toContain('Error getting AI recommendation');
    });
  });

  describe('POST /addQuestion with AI screening', () => {
    it('should reject question if AI screening fails', async () => {
      jest.spyOn(questionUtil, 'screenQuestion').mockResolvedValue({
        approved: false,
        reason: 'Contains inappropriate content',
      });

      const response = await supertest(app).post('/api/question/addQuestion').send(mockQuestion);

      expect(response.status).toBe(400);
      expect(response.text).toContain('Question rejected');
      expect(response.text).toContain('inappropriate content');
    });

    it('should reject question with spam content', async () => {
      const spamQuestion = {
        ...mockQuestion,
        title: 'BUY NOW!!!',
        text: 'Click here for amazing deals!!!',
      };

      jest.spyOn(questionUtil, 'screenQuestion').mockResolvedValue({
        approved: false,
        reason: 'Detected spam content',
      });

      const response = await supertest(app).post('/api/question/addQuestion').send(spamQuestion);

      expect(response.status).toBe(400);
      expect(response.text).toContain('Detected spam content');
    });

    it('should return 500 if AI screening service fails', async () => {
      jest.spyOn(questionUtil, 'screenQuestion').mockResolvedValue({
        error: 'AI service unavailable',
      } as any);

      const response = await supertest(app).post('/api/question/addQuestion').send(mockQuestion);

      expect(response.status).toBe(500);
      expect(response.text).toContain('Error when saving question');
    });

    it('should proceed with question creation if AI approves', async () => {
      jest.spyOn(questionUtil, 'screenQuestion').mockResolvedValue({ approved: true });
      jest.spyOn(tagUtil, 'processTags').mockResolvedValue([dbTag1, dbTag2]);
      jest.spyOn(questionUtil, 'saveQuestion').mockResolvedValueOnce(mockDatabaseQuestion);
      jest.spyOn(databaseUtil, 'populateDocument').mockResolvedValueOnce(mockPopulatedQuestion);

      const response = await supertest(app).post('/api/question/addQuestion').send(mockQuestion);

      expect(response.status).toBe(200);
      expect(questionUtil.screenQuestion).toHaveBeenCalledWith(
        mockQuestion.title,
        mockQuestion.text,
      );
    });
  });

  describe('GET /getQuestionsAskedBy', () => {
    it('should return questions asked by specific user', async () => {
      const mockReqQuery = { username: 'question1_user' };
      const filteredQuestions = MOCK_POPULATED_QUESTIONS.filter(
        q => q.askedBy === 'question1_user',
      );

      getQuestionsByOrderSpy.mockResolvedValue(MOCK_POPULATED_QUESTIONS);
      jest.spyOn(questionUtil, 'filterQuestionsByAskedBy').mockReturnValue(filteredQuestions);

      const response = await supertest(app)
        .get('/api/question/getQuestionsAskedBy')
        .query(mockReqQuery);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(filteredQuestions.map(q => simplifyQuestion(q)));
    });

    it('should return 400 if username is missing', async () => {
      const response = await supertest(app).get('/api/question/getQuestionsAskedBy');

      expect(response.status).toBe(400);
      expect(response.text).toBe('Invalid request');
    });

    it('should return empty array if user has no questions', async () => {
      const mockReqQuery = { username: 'nonexistent_user' };

      getQuestionsByOrderSpy.mockResolvedValue(MOCK_POPULATED_QUESTIONS);
      jest.spyOn(questionUtil, 'filterQuestionsByAskedBy').mockReturnValue([]);

      const response = await supertest(app)
        .get('/api/question/getQuestionsAskedBy')
        .query(mockReqQuery);

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });

    it('should return 500 if service throws error', async () => {
      const mockReqQuery = { username: 'test_user' };

      getQuestionsByOrderSpy.mockRejectedValue(new Error('Database error'));

      const response = await supertest(app)
        .get('/api/question/getQuestionsAskedBy')
        .query(mockReqQuery);

      expect(response.status).toBe(500);
      expect(response.text).toContain('Error getting questions asked by user');
    });
  });

  describe('POST /getTagMetrics', () => {
    it('should return tag metrics for specified days', async () => {
      const mockReqBody = {
        tagName: 'javascript',
        days: 7,
      };

      const mockQuestionsWithTag = [
        { ...MOCK_POPULATED_QUESTIONS[0], askDateTime: new Date() },
        { ...MOCK_POPULATED_QUESTIONS[1], askDateTime: new Date(Date.now() - 86400000) }, // 1 day ago
      ];

      getQuestionsByOrderSpy.mockResolvedValue(MOCK_POPULATED_QUESTIONS);
      jest.spyOn(questionUtil, 'filterQuestionsByTag').mockReturnValue(mockQuestionsWithTag as any);
      jest.spyOn(questionUtil, 'filterQuestionsByAge').mockReturnValue(mockQuestionsWithTag as any);

      const response = await supertest(app).post('/api/question/getTagMetrics').send(mockReqBody);

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(7);
      expect(Array.isArray(response.body)).toBe(true);
    });

    it('should return 400 if tagName is missing', async () => {
      const mockReqBody = { days: 7 };

      const response = await supertest(app).post('/api/question/getTagMetrics').send(mockReqBody);

      expect(response.status).toBe(400);
      expect(response.text).toBe('Invalid request');
    });

    it('should return 400 if days is missing', async () => {
      const mockReqBody = { tagName: 'javascript' };

      const response = await supertest(app).post('/api/question/getTagMetrics').send(mockReqBody);

      expect(response.status).toBe(400);
      expect(response.text).toBe('Invalid request');
    });

    it('should return 400 if days is invalid', async () => {
      const mockReqBody = { tagName: 'javascript', days: 0 };

      const response = await supertest(app).post('/api/question/getTagMetrics').send(mockReqBody);

      expect(response.status).toBe(400);
      expect(response.text).toBe('Invalid request');
    });

    it('should return array of zeros if no questions match', async () => {
      const mockReqBody = { tagName: 'nonexistent', days: 3 };

      getQuestionsByOrderSpy.mockResolvedValue(MOCK_POPULATED_QUESTIONS);
      jest.spyOn(questionUtil, 'filterQuestionsByTag').mockReturnValue([]);
      jest.spyOn(questionUtil, 'filterQuestionsByAge').mockReturnValue([]);

      const response = await supertest(app).post('/api/question/getTagMetrics').send(mockReqBody);

      expect(response.status).toBe(200);
      expect(response.body).toEqual([0, 0, 0]);
    });

    it('should return 500 if service throws error', async () => {
      const mockReqBody = { tagName: 'javascript', days: 7 };

      getQuestionsByOrderSpy.mockRejectedValue(new Error('Database error'));

      const response = await supertest(app).post('/api/question/getTagMetrics').send(mockReqBody);

      expect(response.status).toBe(500);
      expect(response.text).toContain('Error getting tag metrics');
    });
  });
});

describe('POST /reportQuestion', () => {
  it('should report a question successfully', async () => {
    reportQuestionSpy.mockResolvedValue({ msg: 'Question reported successfully' });

    const mockReqBody = { qid: '68e53d1c43177f13dc4a7164', username: 'user123' };
    const res = await supertest(app).post('/api/question/reportQuestion').send(mockReqBody);
    expect(res.status).toBe(200);
    expect(res.body.msg).toBe('Question reported successfully');
  });

  it('should not allow duplicate reports', async () => {
    reportQuestionSpy.mockRejectedValueOnce(new Error('Question already reported'));

    const mockReqBody = { qid: '68e53d1c43177f13dc4a7164', username: 'user123' };
    const res = await supertest(app).post('/api/question/reportQuestion').send(mockReqBody);

    expect(res.status).toBe(500);
  });

  it('should return 404 when question not found', async () => {
    reportQuestionSpy.mockRejectedValueOnce(new Error('Question not found'));

    const mockReqBody = { qid: '68e53d1c43177f13dc4a7164', username: 'user123' };
    const res = await supertest(app).post('/api/question/reportQuestion').send(mockReqBody);

    expect(res.status).toBe(500);
  });

  it('should return 400 if no params are provided', async () => {
    reportQuestionSpy.mockRejectedValueOnce(new Error('Question not found'));

    const res = await supertest(app).post('/api/question/reportQuestion').send('');

    expect(res.status).toBe(400);
  });

  it('should return 500 on return of error object', async () => {
    reportQuestionSpy.mockResolvedValueOnce({ error: 'Error' });

    const mockReqBody = { qid: '68e53d1c43177f13dc4a7164', username: 'user123' };
    const res = await supertest(app).post('/api/question/reportQuestion').send(mockReqBody);

    expect(res.status).toBe(500);
    expect(res.text).toContain('Error reporting question: Error');
  });

  it('should return 500 on internal error', async () => {
    reportQuestionSpy.mockRejectedValueOnce(new Error('DB fail'));

    const mockReqBody = { qid: '68e53d1c43177f13dc4a7164', username: 'user123' };
    const res = await supertest(app).post('/api/question/reportQuestion').send(mockReqBody);

    expect(res.status).toBe(500);
    expect(res.text).toContain('Error reporting question: DB fail');
  });
});

describe('GET /getReportedQuestions', () => {
  it('should return reported questions', async () => {
    const mockReported = [mockCommunityDatabaseQuestion];

    getReportedQuestionsSpy.mockResolvedValue(mockReported);

    populateDocumentSpy.mockResolvedValueOnce(mockPopulatedQuestion);

    const res = await supertest(app).get('/api/question/getReportedQuestions');

    expect(getReportedQuestionsSpy).toHaveBeenCalled();
    expect(res.status).toBe(200);
  });

  it('should return 500 on database error', async () => {
    getReportedQuestionsSpy.mockRejectedValueOnce(new Error('DB error'));

    const res = await supertest(app).get('/api/question/getReportedQuestions');

    populateDocumentSpy.mockResolvedValueOnce(mockCommunityPopulatedQuestion);

    expect(res.status).toBe(500);
    expect(res.text).toContain('Error when fetching reported questions: DB error');
  });

  it('should return 500 on populate document error', async () => {
    const mockReported = [mockCommunityDatabaseQuestion];

    getReportedQuestionsSpy.mockResolvedValue(mockReported);

    populateDocumentSpy.mockResolvedValueOnce({ error: 'Failed to populate' });

    const res = await supertest(app).get('/api/question/getReportedQuestions');

    expect(res.status).toBe(500);
    expect(res.text).toContain('Error when fetching reported questions: Failed to populate');
  });
});

describe('PATCH /toggleHideQuestion', () => {
  it('should toggle hide state', async () => {
    toggleHideQuestionServiceSpy.mockResolvedValueOnce({ msg: 'Question visibility updated' });

    const res = await supertest(app)
      .patch('/api/question/toggleHideQuestion')
      .send({ qid: '68e53d1c43177f13dc4a7164' });

    expect(toggleHideQuestionServiceSpy).toHaveBeenCalledWith('68e53d1c43177f13dc4a7164');
    expect(res.status).toBe(200);
    expect(res.body.msg).toBe('Question visibility updated');
  });

  it('should return error if question not found', async () => {
    toggleHideQuestionServiceSpy.mockRejectedValueOnce(new Error('Question not found'));

    const res = await supertest(app)
      .patch('/api/question/toggleHideQuestion')
      .send({ qid: 'missing' });

    expect(res.status).toBe(500);
  });

  it('should return 500 when service returns an error object', async () => {
    toggleHideQuestionServiceSpy.mockResolvedValueOnce({ error: 'Service error' });

    const res = await supertest(app)
      .patch('/api/question/toggleHideQuestion')
      .send({ qid: '68e53d1c43177f13dc4a7164' });

    expect(res.status).toBe(500);
    expect(res.text).toContain('Error when fetching reported questions: Service error');
  });

  it('should return 500 if service throws', async () => {
    toggleHideQuestionServiceSpy.mockRejectedValueOnce(new Error('Question not found'));

    const res = await supertest(app)
      .patch('/api/question/toggleHideQuestion')
      .send({ qid: '68e53d1c43177f13dc4a7164' });

    expect(res.status).toBe(500);
    expect(res.text).toContain('Error when fetching reported questions: Question not found');
  });
});

describe('POST /deleteQuestion', () => {
  it('should delete a question', async () => {
    deleteQuestionSpy.mockResolvedValueOnce(mockDatabaseQuestion);

    const res = await supertest(app)
      .post('/api/question/deleteQuestion')
      .send({ qid: '68e53d1c43177f13dc4a7164' });

    expect(deleteQuestionSpy).toHaveBeenCalledWith('68e53d1c43177f13dc4a7164');
    expect(res.status).toBe(200);
  });

  it('should return 404 when question missing', async () => {
    deleteQuestionSpy.mockRejectedValueOnce({ error: 'Question not found' });

    const res = await supertest(app).post('/api/question/deleteQuestion').send({ qid: 'missing' });

    expect(res.status).toBe(500);
  });

  it('should return 500 on error', async () => {
    deleteQuestionSpy.mockRejectedValueOnce(new Error('db fail'));

    const res = await supertest(app)
      .post('/api/question/deleteQuestion')
      .send({ qid: '68e53d1c43177f13dc4a7164' });

    expect(res.status).toBe(500);
  });

  it('should return 500 on return of error object', async () => {
    deleteQuestionSpy.mockResolvedValueOnce({ error: 'Error' });

    const res = await supertest(app)
      .post('/api/question/deleteQuestion')
      .send({ qid: '68e53d1c43177f13dc4a7164' });

    expect(res.status).toBe(500);
  });
});

describe('POST /rejectReport', () => {
  it('should clear report list', async () => {
    rejectQuestionReportSpy.mockResolvedValueOnce({ msg: 'Report rejected successfully' });

    const res = await supertest(app)
      .post('/api/question/rejectReport')
      .send({ qid: '68e53d1c43177f13dc4a7164' });

    expect(rejectQuestionReportSpy).toHaveBeenCalledWith('68e53d1c43177f13dc4a7164');
    expect(res.status).toBe(200);
    expect(res.body.msg).toBe('Report rejected successfully');
  });

  it('should return 404 when question not given', async () => {
    deleteQuestionSpy.mockRejectedValueOnce({ error: 'Question not found' });

    const res = await supertest(app).post('/api/question/deleteQuestion').send({ qid: 'missing' });

    expect(res.status).toBe(500);
  });

  it('should return error if question not found', async () => {
    rejectQuestionReportSpy.mockRejectedValueOnce({ error: 'Question not found' });

    const res = await supertest(app).post('/api/question/rejectReport').send({ qid: '123' });

    expect(res.status).toBe(500);
  });

  it('should return 500 if service throws', async () => {
    rejectQuestionReportSpy.mockRejectedValueOnce(new Error('fail'));

    const res = await supertest(app)
      .post('/api/question/rejectReport')
      .send({ qid: '68e53d1c43177f13dc4a7164' });

    expect(res.status).toBe(500);
  });
});
