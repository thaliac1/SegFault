import { useState } from 'react';
import { getMostViewedQuestionsLastWeek } from '../services/questionService';
import { PopulatedDatabaseQuestion } from '../types/types';

/**
 * Hook to fetch most viewed questions from the past week.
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

  const fetchMostViewed = async (limit: number = 10) => {
    try {
      setLoading(true);
      setErrorMessage(null);
      const data = await getMostViewedQuestionsLastWeek(limit);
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
  };
};

export default useGetMostViewedQuestions;
