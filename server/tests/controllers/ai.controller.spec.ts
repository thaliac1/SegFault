import supertest from 'supertest';
import { app } from '../../app';
import * as util from '../../services/ai.service';

const queryAiSpy = jest.spyOn(util, 'default');

describe('POST /queryAI', () => {
  it('should query the AI', async () => {
    const mockReqBody = {
      prompt: 'test prompt',
    };

    const mockResponse = {
      response: 'response',
    };

    queryAiSpy.mockResolvedValueOnce(mockResponse);

    const response = await supertest(app).post('/api/ai/queryAI').send(mockReqBody);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockResponse);
  });

  it('should throw an error if queryAI fails', async () => {
    const mockReqBody = {
      prompt: 'test prompt',
    };

    queryAiSpy.mockRejectedValueOnce(new Error('query ai error'));

    const response = await supertest(app).post('/api/ai/queryAI').send(mockReqBody);

    expect(response.status).toBe(500);
  });
});
