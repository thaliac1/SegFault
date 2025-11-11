import { getNumQuestions } from '../services/questionService';
import { useState } from 'react';

/**
 * Custom hook for fetching number of answers fort today's date
 *
 */
const useGetNumQuestions = () => {
  const [numQuestions, setNumQuestions] = useState<string>('');

  const getQuestions = async () => {
    const numQuestionsFromDb = await getNumQuestions();
    setNumQuestions(numQuestionsFromDb.toString());
  };

  return {
    numQuestions,
    getQuestions,
  };
};

export default useGetNumQuestions;
