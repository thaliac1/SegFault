import { AIAnswerResponse, DatabaseAggregateUser } from '@fake-stack-overflow/shared';
import { getNumAnswers } from '../services/answerService';
import { getNumQuestions } from '../services/questionService';
import { getNumUsers } from '../services/userService';
import { useState, useEffect } from 'react';
import queryAI from '../services/aiService';

/**
 * Custom hook for fetching number of answers from today's date
 *
 */
const useAdminPage = () => {
  const [aiResponse, setAiResponse] = useState<string>('Generating...');

  useEffect(() => {
    const getAIResponse = async () => {
      const numAnswersFromDb = await getNumAnswers();
      const numQuestionsFromDb = await getNumQuestions();
      const aggregateUser: DatabaseAggregateUser = await getNumUsers();

      const prompt = `Give a 1-sentence status and a 1-sentence recommendation on how to improve user activity based on the following metrics. Do not preface the statements with anything, like 'Status:' or 'Recommendation:'. Answers in Database: ${numAnswersFromDb}, Questions in Database: ${numQuestionsFromDb}, New Users: ${aggregateUser.newUsers.length}, Active Users: ${aggregateUser.activeUsers.length}`;
      const resp: AIAnswerResponse = await queryAI(prompt);
      if ('error' in resp) {
        setAiResponse(`Error occurred fetching AI summary. ${resp.error}`);
        return;
      }

      // Only change AI response if it was previously "Generating..."
      if (aiResponse === 'Generating...') {
        setAiResponse(resp.response);
      }
    };

    getAIResponse();
  }, []);

  return {
    aiResponse,
  };
};

export default useAdminPage;
