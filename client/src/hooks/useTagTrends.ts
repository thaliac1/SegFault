import { useState } from 'react';
import { getTagTrends, getTagsWithQuestionNumber } from '../services/tagsService';

/**
 * Hook to manage tag trend data with tag selection.
 *
 * @returns allTags - all available tags
 * @returns selectedTags - currently selected tag names
 * @returns trendData - trend data for selected tags
 * @returns loading - loading state
 * @returns errorMessage - error message if fetch fails
 * @returns setSelectedTags - function to update selected tags
 * @returns fetchTrends - function to fetch trend data
 * @returns fetchAllTags - function to fetch available tags
 */
const useTagTrends = () => {
  const [allTags, setAllTags] = useState<Array<{ name: string }>>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [trendData, setTrendData] = useState<Array<Record<string, number | string>>>([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchAllTags = async () => {
    try {
      const tags = await getTagsWithQuestionNumber();
      setAllTags(tags.map((t: { name: string }) => ({ name: t.name })));
    } catch (error) {
      setErrorMessage('Error fetching tags');
    }
  };

  const fetchTrends = async (days: number = 30) => {
    if (selectedTags.length === 0) {
      setErrorMessage('Please select at least one tag');
      return;
    }

    if (selectedTags.length > 5) {
      setErrorMessage('Maximum 5 tags allowed');
      return;
    }

    try {
      setLoading(true);
      setErrorMessage(null);
      const result = await getTagTrends(selectedTags, days);
      setTrendData(result.data);
    } catch (error) {
      setErrorMessage('Error fetching tag trends');
      setTrendData([]);
    } finally {
      setLoading(false);
    }
  };

  return {
    allTags,
    selectedTags,
    trendData,
    loading,
    errorMessage,
    setSelectedTags,
    fetchTrends,
    fetchAllTags,
  };
};

export default useTagTrends;
