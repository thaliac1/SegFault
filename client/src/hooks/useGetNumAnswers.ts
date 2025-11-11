import { getNumAnswers } from '../services/answerService';
import { useState } from 'react';

/**
 * Custom hook for fetching number of answers fort today's date
 *
 */
const useGetNumAnswers = () => {
  const [numAnswers, setNumAnswers] = useState<string>('');

  const getAnswers = async () => {
    const numAnswersFromDb = await getNumAnswers();
    setNumAnswers(numAnswersFromDb.toString());
  };

  return {
    numAnswers,
    getAnswers,
  };
};

export default useGetNumAnswers;
