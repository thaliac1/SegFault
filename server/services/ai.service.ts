import { AIAnswerResponse } from '@fake-stack-overflow/shared';
import openai from '../utils/openaiClient';

/**
 * Sends the given prompt to the openAI model and returns the response
 *
 * @param {string} prompt - The prompt to send to the model
 * @returns {Promise<AIAnswerResponse>} - Resolves with the saved user object (without the password) or an error message.
 */
export const queryAI = async (prompt: string): Promise<AIAnswerResponse> => {
    try {
        // Query openAI model
        const response = await openai.responses.create({
            model: 'gpt-4',
            input: prompt
        });

        // Return response
        const aiResponse: AIAnswerResponse = {
            response: response.output_text
        }
        return aiResponse;
    } catch (error) {
        return { error: `Error when sending request to openAI model ${error}` };
    }
};