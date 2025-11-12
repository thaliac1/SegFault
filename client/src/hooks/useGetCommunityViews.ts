import { CommunityViewStat } from '@fake-stack-overflow/shared';
import { getCommunityQuestionViewStats } from '../services/questionService';
import { useEffect, useState, ChangeEvent } from 'react';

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

  useEffect(() => {
    // Fetch the community stats initially
    const getCommunityStats = async () => {
      const communityResult = await getCommunityQuestionViewStats();
      setCommunities(communityResult);
    };

    getCommunityStats();
  }, []);

  const updateCommunityMetrics = (event: ChangeEvent<HTMLSelectElement>) => {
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
  };
};

export default useGetCommunityViews;
