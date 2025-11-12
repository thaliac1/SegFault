import { useState } from 'react';
import { getMostViewedCollections } from '../services/collectionService';
import { PopulatedDatabaseCollection } from '../types/types';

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

  const fetchMostViewed = async (limit: number = 20) => {
    try {
      setLoading(true);
      setErrorMessage(null);
      const data = await getMostViewedCollections(limit);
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
  };
};

export default useGetMostViewedCollections;
