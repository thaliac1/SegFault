import { AIAnswerResponse } from '@fake-stack-overflow/shared';
import { useState, useEffect } from 'react';
import queryAI from '../services/aiService';
import { getCommunities } from '../services/communityService';
import useUserContext from './useUserContext';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const formatCommunities = (list: any[], currentUser: string | any) =>
  list.map(
    c =>
      `name: ${c.name}
description: ${c.description}
current user is a participant: ${c.participants.includes(currentUser)}`,
  );

/**
 * Custom hook for recomendations for new communities
 *
 */
const useCommunitiesAi = () => {
  const [aiResponse, setAIResponse] = useState<string>('Generating...');

  const { user: currentUser } = useUserContext();

  useEffect(() => {
    const getAIResponse = async () => {
      const communities = await getCommunities();

      const formatted = formatCommunities(communities, currentUser);
      // eslint-disable-next-line no-console
      console.log(formatted);

      const prompt = `Give a recomendation from this list for a new community to create or what community to join in a short summary or 1-2 sentences  ${formatted}`;
      const resp: AIAnswerResponse = await queryAI(prompt);
      if ('error' in resp) {
        setAIResponse(`Error occurred fetching AI summary. ${resp.error}`);
        return;
      }

      // Only change AI response if it was previously "Generating..."
      if (aiResponse === 'Generating...') {
        setAIResponse(resp.response);
      }
    };

    getAIResponse();
  }, []);

  return {
    aiResponse,
  };
};

export default useCommunitiesAi;
