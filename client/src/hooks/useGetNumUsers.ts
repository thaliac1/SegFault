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
    setNewUsers(userResult.newUsers.length.toString());
    setActiveUsers(userResult.activeUsers.length.toString());
  };

  return {
    getUsers,
    newUsers,
    activeUsers,
  };
};

export default useGetNumUsers;
