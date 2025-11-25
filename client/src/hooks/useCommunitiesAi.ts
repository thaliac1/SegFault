import { AIAnswerResponse } from '@fake-stack-overflow/shared';
import { useState, useEffect } from 'react';
import queryAI from '../services/aiService';
import { getCommunities } from '../services/communityService';
import useUserContext from './useUserContext';

interface CommunityFormatting {
  name: string;
  description: string;
  participants: string[];
}

const formatCommunities = (list: CommunityFormatting[], currentUser: string) =>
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
  const [hasLoaded, setHasLoaded] = useState<boolean>(false);

  const { user: currentUser } = useUserContext();

  useEffect(() => {
    if (hasLoaded) return; // Prevent duplicate calls

    const getAIResponse = async () => {
      const communities = await getCommunities();

      const formatted = formatCommunities(communities, currentUser.username);

      const prompt = `Give a recomendation from this list for a new community to create or what community to join in a short summary or 1-2 sentences  ${formatted}`;
      const resp: AIAnswerResponse = await queryAI(prompt);
      if ('error' in resp) {
        setAIResponse(`Error occurred fetching AI summary. ${resp.error}`);
        setHasLoaded(true);
        return;
      }

      setAIResponse(resp.response);
      setHasLoaded(true);
    };

    getAIResponse();
  }, [hasLoaded, currentUser]);

  return {
    aiResponse,
  };
};

export default useCommunitiesAi;
