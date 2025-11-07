import { useState, useEffect, useCallback } from 'react';
import { getReportedQuestions } from '../services/questionService';
import { PopulatedDatabaseQuestion } from '../types/types';

/**
 * A custom hook for the ModeratorPage component.
 * Fetches all reported questions.
 *
 * @returns reportedQuestions - array of questions that have been reported
 * @returns loading - loading state while fetching
 * @returns errorMessage - error message if fetching fails
 */
const useModeratorPage = () => {
  const [reportedQuestions, setReportedQuestions] = useState<PopulatedDatabaseQuestion[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const refreshReportedQuestions = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage(null);
      const data = await getReportedQuestions();
      setReportedQuestions(data);
    } catch (error) {
      setErrorMessage('Error fetching reported questions');
      setReportedQuestions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshReportedQuestions();
  }, [refreshReportedQuestions]);

  return {
    reportedQuestions,
    loading,
    errorMessage,
    refreshReportedQuestions,
  };
};

export default useModeratorPage;
