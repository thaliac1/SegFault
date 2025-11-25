import openai from '../../utils/openaiClient';
import queryAI from '../../services/ai.service';
import { Response } from 'openai/resources/responses/responses';
import { AIAnswerResponse, AIResponse } from '@fake-stack-overflow/shared';
import { assert } from 'console';

describe('Ai service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('queryAI', () => {
    test('queryAI should return the response', async () => {
      const mockUpdatedChat: Response = {
        id: '',
        created_at: 0,
        output_text: 'Hello, I am an AI',
        error: null,
        incomplete_details: null,
        instructions: null,
        metadata: null,
        model: 'gpt-5-nano',
        object: 'response',
        output: [],
        parallel_tool_calls: false,
        temperature: null,
        tool_choice: 'required',
        tools: [],
        top_p: null,
      };
      jest.spyOn(openai.responses, 'create').mockResolvedValueOnce(mockUpdatedChat);

      const result: AIAnswerResponse = await queryAI('test prompt');
      if ('error' in result) {
        assert(false);
      }
      expect((result as AIResponse).response).toEqual('Hello, I am an AI');
    });

    test('queryAI should return an error when openAI returns an error', async () => {
      jest.spyOn(openai.responses, 'create').mockRejectedValueOnce(new Error('openAI error'));

      const result = await queryAI('test prompt');
      expect(result).toHaveProperty('error');
    });
  });
});
