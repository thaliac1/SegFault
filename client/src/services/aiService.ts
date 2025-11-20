import { AIAnswerResponse } from '../types/types';
import api from './config';

const AI_API_URL = `/api/ai`;

/**
 * Sends prompt to OpenAI model
 *
 * @param prompt - The prompt to send.
 * @throws Error Throws an error if the request fails or the response status is not 200.
 */
const queryAI = async (prompt: string): Promise<AIAnswerResponse> => {
  const data = { prompt };

  const res = await api.post(`${AI_API_URL}/queryAI`, data);
  if (res.status !== 200) {
    throw new Error('Error while querying AI');
  }
  return res.data;
};

export default queryAI;
