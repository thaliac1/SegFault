import { Request } from 'express';

/**
 * Represents data of AI response.
 * - `response`: the response to the prompt from the AI
 */
export interface AIResponse {
  response: string;
}

/**
 * Interface extending the request body for sending prompts to the OpenAI library
 * - `prompt`: The prompt to ask the AI
 */
export interface AIRequest extends Request {
  body: {
    prompt: string;
  };
}

/**
 * Type representing possible responses for an AI prompt operation.
 * - Either a `AIResponse` object or an error message.
 */
export type AIAnswerResponse = AIResponse | { error: string };
