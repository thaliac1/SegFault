import { useState } from 'react';
import { getDailyQuestionViewCounts } from '../services/questionService';

/**
 * Hook to fetch daily question view counts.
 *
 * @returns dailyViewCounts - array of daily view statistics
 * @returns loading - loading state
 * @returns errorMessage - error message if fetch fails
 * @returns fetchDailyCounts - function to fetch the data
 */
const useGetDailyViewCounts = () => {
  const [dailyViewCounts, setDailyViewCounts] = useState<
    Array<{ date: string; totalViews: number }>
  >([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchDailyCounts = async (days: number = 30) => {
    try {
      setLoading(true);
      setErrorMessage(null);
      const data = await getDailyQuestionViewCounts(days);
      setDailyViewCounts(data);
    } catch (error) {
      setErrorMessage('Error fetching daily view counts');
      setDailyViewCounts([]);
    } finally {
      setLoading(false);
    }
  };

  return {
    dailyViewCounts,
    loading,
    errorMessage,
    fetchDailyCounts,
  };
};

export default useGetDailyViewCounts;
