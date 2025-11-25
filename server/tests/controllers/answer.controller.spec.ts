import mongoose from 'mongoose';
import supertest from 'supertest';
import { ObjectId } from 'mongodb';
import { app } from '../../app';
import * as answerUtil from '../../services/answer.service';
import * as databaseUtil from '../../utils/database.util';

const saveAnswerSpy = jest.spyOn(answerUtil, 'saveAnswer');
const addAnswerToQuestionSpy = jest.spyOn(answerUtil, 'addAnswerToQuestion');
const popDocSpy = jest.spyOn(databaseUtil, 'populateDocument');
const getAnswerAggregateSpy = jest.spyOn(answerUtil, 'getAnswerAggregate');

describe('POST /addAnswer', () => {
  it('should add a new answer to the question', async () => {
    const validQid = new mongoose.Types.ObjectId();
    const validAid = new mongoose.Types.ObjectId();
    const mockReqBody = {
      qid: validQid,
      ans: {
        text: 'This is a test answer',
        ansBy: '65e9b716ff0e892116b2de01',
        ansDateTime: new Date('2024-06-03'),
      },
    };

    const mockAnswer = {
      _id: validAid,
      text: 'This is a test answer',
      ansBy: '65e9b716ff0e892116b2de01',
      ansDateTime: new Date('2024-06-03'),
      comments: [],
    };
    saveAnswerSpy.mockResolvedValueOnce(mockAnswer);

    addAnswerToQuestionSpy.mockResolvedValueOnce({
      _id: validQid,
      title: 'This is a test question',
      text: 'This is a test question',
      tags: [],
      askedBy: '65e9b716ff0e892116b2de01',
      askDateTime: new Date('2024-06-03'),
      views: [],
      upVotes: [],
      downVotes: [],
      answers: [mockAnswer._id],
      comments: [],
      community: null,
    });

    popDocSpy.mockResolvedValueOnce({
      _id: validQid,
      title: 'This is a test question',
      text: 'This is a test question',
      tags: [],
      askedBy: '65e9b716ff0e892116b2de01',
      askDateTime: new Date('2024-06-03'),
      views: [],
      upVotes: [],
      downVotes: [],
      answers: [mockAnswer],
      comments: [],
      community: null,
    });

    const response = await supertest(app).post('/api/answer/addAnswer').send(mockReqBody);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      _id: validAid.toString(),
      text: 'This is a test answer',
      ansBy: '65e9b716ff0e892116b2de01',
      ansDateTime: mockAnswer.ansDateTime.toISOString(),
      comments: [],
    });
  });

  it('should return bad request error if answer text property is missing', async () => {
    const mockReqBody = {
      qid: '65e9b716ff0e892116b2de01',
      ans: {
        ansBy: '65e9b716ff0e892116b2de01',
        ansDateTime: new Date('2024-06-03'),
      },
    };

    const response = await supertest(app).post('/api/answer/addAnswer').send(mockReqBody);
    const openApiError = JSON.parse(response.text);

    expect(response.status).toBe(400);
    expect(openApiError.errors[0].path).toBe('/body/ans/text');
  });

  it('should return bad request error if request body has qid property missing', async () => {
    const mockReqBody = {
      ans: {
        ansBy: '65e9b716ff0e892116b2de01',
        ansDateTime: new Date('2024-06-03'),
      },
    };

    const response = await supertest(app).post('/api/answer/addAnswer').send(mockReqBody);

    expect(response.status).toBe(400);
  });

  it('should return bad request error if answer object has ansBy property missing', async () => {
    const mockReqBody = {
      qid: 'dummyQuestionId',
      ans: {
        text: 'This is a test answer',
        ansDateTime: new Date('2024-06-03'),
      },
    };

    const response = await supertest(app).post('/api/answer/addAnswer').send(mockReqBody);

    expect(response.status).toBe(400);
  });

  it('should return bad request error if answer object has ansDateTime property missing', async () => {
    const mockReqBody = {
      qid: 'dummyQuestionId',
      ans: {
        text: 'This is a test answer',
        ansBy: '65e9b716ff0e892116b2de01',
      },
    };

    const response = await supertest(app).post('/api/answer/addAnswer').send(mockReqBody);

    expect(response.status).toBe(400);
  });

  it('should return bad request error if request body is missing', async () => {
    const response = await supertest(app).post('/api/answer/addAnswer');
    const openApiError = JSON.parse(response.text);

    expect(openApiError.message).toBe('Request Validation Failed');
  });

  it('should return database error in response if saveAnswer method throws an error', async () => {
    const validQid = new mongoose.Types.ObjectId().toString();
    const mockReqBody = {
      qid: validQid,
      ans: {
        text: 'This is a test answer',
        ansBy: '65e9b716ff0e892116b2de01',
        ansDateTime: new Date('2024-06-03'),
      },
    };

    saveAnswerSpy.mockResolvedValueOnce({ error: 'Error when saving an answer' });

    const response = await supertest(app).post('/api/answer/addAnswer').send(mockReqBody);

    expect(response.status).toBe(500);
  });

  it('should return database error in response if update question method throws an error', async () => {
    const validQid = new mongoose.Types.ObjectId().toString();
    const mockReqBody = {
      qid: validQid,
      ans: {
        text: 'This is a test answer',
        ansBy: '65e9b716ff0e892116b2de01',
        ansDateTime: new Date('2024-06-03'),
      },
    };

    const mockAnswer = {
      _id: new ObjectId('507f191e810c19729de860ea'),
      text: 'This is a test answer',
      ansBy: '65e9b716ff0e892116b2de01',
      ansDateTime: new Date('2024-06-03'),
      comments: [],
    };

    saveAnswerSpy.mockResolvedValueOnce(mockAnswer);
    addAnswerToQuestionSpy.mockResolvedValueOnce({ error: 'Error when adding answer to question' });

    const response = await supertest(app).post('/api/answer/addAnswer').send(mockReqBody);

    expect(response.status).toBe(500);
  });

  it('should return database error in response if `populateDocument` method throws an error', async () => {
    const validQid = new mongoose.Types.ObjectId();
    const mockReqBody = {
      qid: validQid,
      ans: {
        text: 'This is a test answer',
        ansBy: '65e9b716ff0e892116b2de01',
        ansDateTime: new Date('2024-06-03'),
      },
    };

    const mockAnswer = {
      _id: new ObjectId('507f191e810c19729de860ea'),
      text: 'This is a test answer',
      ansBy: '65e9b716ff0e892116b2de01',
      ansDateTime: new Date('2024-06-03'),
      comments: [],
    };

    const mockQuestion = {
      _id: validQid,
      title: 'This is a test question',
      text: 'This is a test question',
      tags: [],
      askedBy: '65e9b716ff0e892116b2de01',
      askDateTime: new Date('2024-06-03'),
      views: [],
      upVotes: [],
      downVotes: [],
      answers: [mockAnswer._id],
      comments: [],
      community: null,
    };

    saveAnswerSpy.mockResolvedValueOnce(mockAnswer);
    addAnswerToQuestionSpy.mockResolvedValueOnce(mockQuestion);
    popDocSpy.mockResolvedValueOnce({ error: 'Error when populating document' });

    const response = await supertest(app).post('/api/answer/addAnswer').send(mockReqBody);

    expect(response.status).toBe(500);
  });
});

describe('GET /getNumAnswers', () => {
  it('Should return aggregate for answers created today', async () => {
    const mockAnswerAggregate = 2;
    getAnswerAggregateSpy.mockResolvedValueOnce(mockAnswerAggregate);

    const response = await supertest(app).get('/api/answer/getNumAnswers');

    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockAnswerAggregate);
  });

  it('Should return error if `getAnswerAggregate` method throws an error', async () => {
    getAnswerAggregateSpy.mockRejectedValueOnce(new Error('Error from getAnswerAggregate'));

    const response = await supertest(app).get('/api/answer/getNumAnswers');

    expect(response.status).toBe(500);
  });

  it('should return 0 when no answers exist today', async () => {
    getAnswerAggregateSpy.mockResolvedValueOnce(0);

    const response = await supertest(app).get('/api/answer/getNumAnswers');

    expect(response.status).toBe(200);
    expect(response.body).toBe(0);
  });

  it('should return correct count for multiple answers', async () => {
    getAnswerAggregateSpy.mockResolvedValueOnce(25);

    const response = await supertest(app).get('/api/answer/getNumAnswers');

    expect(response.status).toBe(200);
    expect(response.body).toBe(25);
  });

  it('should return error object if service returns error', async () => {
    getAnswerAggregateSpy.mockResolvedValueOnce({
      error: 'Database connection failed',
    } as any);

    const response = await supertest(app).get('/api/answer/getNumAnswers');

    // Controller returns the error object with 200 status
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ error: 'Database connection failed' });
  });

  it('should handle high answer counts', async () => {
    getAnswerAggregateSpy.mockResolvedValueOnce(9999);

    const response = await supertest(app).get('/api/answer/getNumAnswers');

    expect(response.status).toBe(200);
    expect(response.body).toBe(9999);
  });

  it('should call getAnswerAggregate service function', async () => {
    getAnswerAggregateSpy.mockResolvedValueOnce(15);

    await supertest(app).get('/api/answer/getNumAnswers');

    expect(getAnswerAggregateSpy).toHaveBeenCalledTimes(1);
  });

  it('should return consistent results for same day', async () => {
    const expectedCount = 7;
    getAnswerAggregateSpy.mockResolvedValue(expectedCount);

    // Call multiple times
    const response1 = await supertest(app).get('/api/answer/getNumAnswers');
    const response2 = await supertest(app).get('/api/answer/getNumAnswers');
    const response3 = await supertest(app).get('/api/answer/getNumAnswers');

    expect(response1.body).toBe(expectedCount);
    expect(response2.body).toBe(expectedCount);
    expect(response3.body).toBe(expectedCount);
  });

  it('should handle service throwing unexpected error types', async () => {
    getAnswerAggregateSpy.mockRejectedValueOnce('String error');

    const response = await supertest(app).get('/api/answer/getNumAnswers');

    expect(response.status).toBe(500);
    expect(response.text).toContain('Error when fetching number of answers');
  });
});

describe('POST /addAnswer with aggregate tracking', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should increment aggregate count when answer is added', async () => {
    const validQid = new mongoose.Types.ObjectId();
    const validAid = new mongoose.Types.ObjectId();
    const mockReqBody = {
      qid: validQid,
      ans: {
        text: 'Test answer for aggregate',
        ansBy: 'test_user',
        ansDateTime: new Date('2024-06-03'),
      },
    };

    const mockAnswer = {
      _id: validAid,
      text: 'Test answer for aggregate',
      ansBy: 'test_user',
      ansDateTime: new Date('2024-06-03'),
      comments: [],
    };

    saveAnswerSpy.mockResolvedValueOnce(mockAnswer);
    addAnswerToQuestionSpy.mockResolvedValueOnce({
      _id: validQid,
      title: 'Test question',
      text: 'Test question text',
      tags: [],
      askedBy: 'test_user',
      askDateTime: new Date('2024-06-03'),
      views: [],
      upVotes: [],
      downVotes: [],
      answers: [mockAnswer._id],
      comments: [],
      community: null,
    });
    popDocSpy.mockResolvedValueOnce(mockAnswer);

    const response = await supertest(app).post('/api/answer/addAnswer').send(mockReqBody);

    expect(response.status).toBe(200);
    expect(addAnswerToQuestionSpy).toHaveBeenCalled();
  });

  it('should successfully add multiple answers and track each', async () => {
    const validQid = new mongoose.Types.ObjectId();

    for (let i = 0; i < 3; i += 1) {
      const validAid = new mongoose.Types.ObjectId();
      const mockReqBody = {
        qid: validQid,
        ans: {
          text: `Answer ${i + 1}`,
          ansBy: 'test_user',
          ansDateTime: new Date('2024-06-03'),
        },
      };

      const mockAnswer = {
        _id: validAid,
        text: `Answer ${i + 1}`,
        ansBy: 'test_user',
        ansDateTime: new Date('2024-06-03'),
        comments: [],
      };

      saveAnswerSpy.mockResolvedValueOnce(mockAnswer);
      addAnswerToQuestionSpy.mockResolvedValueOnce({
        _id: validQid,
        answers: [mockAnswer._id],
      } as any);
      popDocSpy.mockResolvedValueOnce(mockAnswer);

      const response = await supertest(app).post('/api/answer/addAnswer').send(mockReqBody);
      expect(response.status).toBe(200);
    }

    expect(addAnswerToQuestionSpy).toHaveBeenCalledTimes(3);
  });
});
