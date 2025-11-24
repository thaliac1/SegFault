import { useState } from 'react';
import { getMostPopularCollections } from '../services/collectionService';
import { PopulatedDatabaseCollection, AIAnswerResponse } from '../types/types';
import queryAI from '../services/aiService';

/**
 * Hook to fetch most popular collections by question count.
 *
 * @returns mostPopularCollections - array of most popular collections
 * @returns loading - loading state
 * @returns errorMessage - error message if fetch fails
 * @returns fetchMostPopular - function to fetch the data
 */
const useGetMostPopularCollections = () => {
  const [mostPopularCollections, setMostPopularCollections] = useState<
    PopulatedDatabaseCollection[]
  >([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [aiResponse, setAiResponse] = useState<string>('');

  const fetchMostPopular = async (limit: number = 20) => {
    try {
      setLoading(true);
      setErrorMessage(null);
      const data: PopulatedDatabaseCollection[] = await getMostPopularCollections(limit);

      let collectionStr = '';

      for (const collection of data) {
        collectionStr += `Title: ${collection.name}\nText: ${collection.description}\nViews: ${collection.views ? collection.views.length : '0'}\n---`;
      }

      // Get AI to create a summary of the data
      const prompt = `Create a brief 1-sentence recommendation to improve user activity based on the following data for the 20 most viewed colections by question count. Keep it under 30 words. ${collectionStr}`;
      const resp: AIAnswerResponse = await queryAI(prompt);

      if ('error' in resp) {
        setAiResponse(`Error occurred fetching AI summary. ${resp.error}`);
        return;
      }

      setAiResponse(resp.response);
      setMostPopularCollections(data);
    } catch (error) {
      setErrorMessage('Error fetching most popular collections');
      setMostPopularCollections([]);
    } finally {
      setLoading(false);
    }
  };

  return {
    mostPopularCollections,
    loading,
    errorMessage,
    fetchMostPopular,
    aiResponse,
  };
};

export default useGetMostPopularCollections;
