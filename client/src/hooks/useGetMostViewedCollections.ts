import { useState } from 'react';
import { getMostViewedCollections } from '../services/collectionService';
import { PopulatedDatabaseCollection, AIAnswerResponse } from '../types/types';
import queryAI from '../services/aiService';

/**
 * Hook to fetch most viewed collections of all time.
 *
 * @returns mostViewedCollections - array of most viewed collections
 * @returns loading - loading state
 * @returns errorMessage - error message if fetch fails
 * @returns fetchMostViewed - function to fetch the data
 */
const useGetMostViewedCollections = () => {
  const [mostViewedCollections, setMostViewedCollections] = useState<PopulatedDatabaseCollection[]>(
    [],
  );
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [aiResponse, setAiResponse] = useState<string>('');

  const fetchMostViewed = async (limit: number = 20) => {
    try {
      setLoading(true);
      setErrorMessage(null);
      const data: PopulatedDatabaseCollection[] = await getMostViewedCollections(limit);
      let collectionStr = '';

      for (const collection of data) {
        collectionStr += `Title: ${collection.name}\nText: ${collection.description}\nViews: ${collection.views ? collection.views.length : '0'}\n---`;
      }

      // Get AI to create a summary of the data
      const prompt = `Create a brief 1-sentence recommendation to improve user activity based on the following data for the 20 most viewed colections. Keep it under 30 words. ${collectionStr}`;
      const resp: AIAnswerResponse = await queryAI(prompt);

      if ('error' in resp) {
        setAiResponse(`Error occurred fetching AI summary. ${resp.error}`);
        return;
      }

      setAiResponse(resp.response);
      setMostViewedCollections(data);
    } catch (error) {
      setErrorMessage('Error fetching most viewed collections');
      setMostViewedCollections([]);
    } finally {
      setLoading(false);
    }
  };

  return {
    mostViewedCollections,
    loading,
    errorMessage,
    fetchMostViewed,
    aiResponse,
  };
};

export default useGetMostViewedCollections;
