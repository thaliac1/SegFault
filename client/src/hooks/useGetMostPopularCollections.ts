import { useState } from 'react';
import { getMostPopularCollections } from '../services/collectionService';
import { PopulatedDatabaseCollection } from '../types/types';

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

  const fetchMostPopular = async (limit: number = 20) => {
    try {
      setLoading(true);
      setErrorMessage(null);
      const data = await getMostPopularCollections(limit);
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
  };
};

export default useGetMostPopularCollections;
