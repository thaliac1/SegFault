import { useState } from 'react';
import { getAIRecommendation } from '../services/questionService';

/**
 * Hook to fetch AI recommendation for a flagged question.
 *
 * @param qid - The question ID
 * @returns recommendation - AI's recommendation text
 * @returns loading - loading state
 * @returns errorMessage - error message if fetch fails
 * @returns fetchRecommendation - function to fetch recommendation
 */
const useGetAIRecommendation = (qid: string) => {
  const [recommendation, setRecommendation] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchRecommendation = async () => {
    try {
      setLoading(true);
      setErrorMessage(null);
      const result = await getAIRecommendation(qid);
      setRecommendation(result.recommendation);
    } catch (error) {
      setErrorMessage('Error getting AI recommendation');
      setRecommendation(null);
    } finally {
      setLoading(false);
    }
  };

  return {
    recommendation,
    loading,
    errorMessage,
    fetchRecommendation,
  };
};

export default useGetAIRecommendation;
