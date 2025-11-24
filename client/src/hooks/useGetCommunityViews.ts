import { CommunityViewStat, AIAnswerResponse } from '@fake-stack-overflow/shared';
import { getCommunityQuestionViewStats } from '../services/questionService';
import { useEffect, useState, ChangeEvent } from 'react';
import queryAI from '../services/aiService';

/**
 * Custom hook for fetching number of users for today's date
 *
 */
const useGetCommunityViews = () => {
  const [communities, setCommunities] = useState<CommunityViewStat[]>([]);
  const [communityId, setCommunityId] = useState<string>('');
  const [communityName, setCommunityName] = useState<string>('');
  const [totalQuestions, setTotalQuestions] = useState<number>(0);
  const [memberViews, setMemberViews] = useState<number>(0);
  const [nonMemberViews, setNonMemberViews] = useState<number>(0);
  const [aiResponse, setAiResponse] = useState<string>('');

  useEffect(() => {
    // Fetch the community stats initially
    const getCommunityStats = async () => {
      const communityResult = await getCommunityQuestionViewStats();
      setCommunities(communityResult);
    };

    getCommunityStats();
  }, []);

  const updateCommunityMetrics = async (event: ChangeEvent<HTMLSelectElement>) => {
    const selectedCommunity = communities.find(
      com => com.communityId.toString() === event.target.value,
    );

    if (selectedCommunity === undefined) {
      return;
    }

    setCommunityId(selectedCommunity.communityId);
    setCommunityName(selectedCommunity.communityName);
    setTotalQuestions(selectedCommunity.totalQuestions);
    setMemberViews(selectedCommunity.memberViews);
    setNonMemberViews(selectedCommunity.nonMemberViews);

    // Get AI to create a summary of the data
    const prompt = `Create a brief 1-sentence recommendation to improve user activity based on the following data for a community. Keep it under 30 words. Name: ${selectedCommunity.communityName}. Total Questions: ${selectedCommunity.totalQuestions}. Member Views: ${selectedCommunity.memberViews}. Non-Member Views: ${selectedCommunity.nonMemberViews}`;
    const resp: AIAnswerResponse = await queryAI(prompt);

    if ('error' in resp) {
      setAiResponse(`Error occurred fetching AI summary. ${resp.error}`);
      return;
    }

    setAiResponse(resp.response);
  };

  return {
    communities,
    communityId,
    setCommunityId,
    communityName,
    totalQuestions,
    memberViews,
    nonMemberViews,
    updateCommunityMetrics,
    aiResponse,
  };
};

export default useGetCommunityViews;
