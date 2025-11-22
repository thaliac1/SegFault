import { useState } from 'react';
import { getMostViewedQuestions } from '../services/questionService';
import { PopulatedDatabaseQuestion, AIAnswerResponse } from '../types/types';
import queryAI from '../services/aiService';

/**
 * Hook to fetch most viewed questions of all time.
 *
 * @returns mostViewedQuestions - array of most viewed questions
 * @returns loading - loading state
 * @returns errorMessage - error message if fetch fails
 * @returns fetchMostViewed - function to fetch the data
 */
const useGetMostViewedQuestions = () => {
  const [mostViewedQuestions, setMostViewedQuestions] = useState<PopulatedDatabaseQuestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [aiResponse, setAiResponse] = useState<string>('');

  const fetchMostViewed = async (limit: number = 20) => {
    try {
      setLoading(true);
      setErrorMessage(null);
      const data: PopulatedDatabaseQuestion[] = await getMostViewedQuestions(limit);
      let questionStr = '';

      for (const question of data) {
        questionStr += `Title: ${question.title}\nText: ${question.text}\nViews: ${question.views.length}\n---`;
      }

      // Get AI to create a summary based on the most viewed questions
      const prompt = `Create a brief 1-sentence summary based on the following data for the 20 most viewed questions. Keep it under 30 words. ${questionStr}`;
      const resp: AIAnswerResponse = await queryAI(prompt);

      if ('error' in resp) {
        setAiResponse(`Error occurred fetching AI summary. ${resp.error}`);
        return;
      }

      setAiResponse(resp.response);
      setMostViewedQuestions(data);
    } catch (error) {
      setErrorMessage('Error fetching most viewed questions');
      setMostViewedQuestions([]);
    } finally {
      setLoading(false);
    }
  };

  return {
    mostViewedQuestions,
    loading,
    errorMessage,
    fetchMostViewed,
    aiResponse,
  };
};

export default useGetMostViewedQuestions;
