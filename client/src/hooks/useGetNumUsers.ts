import { getNumUsers } from '../services/userService';
import { useState } from 'react';

/**
 * Custom hook for fetching number of users for today's date
 *
 */
const useGetNumUsers = () => {
  const [newUsers, setNewUsers] = useState<string>('');
  const [activeUsers, setActiveUsers] = useState<string>('');

  const getUsers = async () => {
    const userResult = await getNumUsers();
    // Ensure arrays exist before accessing length
    const newUsersCount = userResult.newUsers?.length ?? 0;
    const activeUsersCount = userResult.activeUsers?.length ?? 0;

    setNewUsers(newUsersCount.toString());
    setActiveUsers(activeUsersCount.toString());
  };

  return {
    getUsers,
    newUsers,
    activeUsers,
  };
};

export default useGetNumUsers;
