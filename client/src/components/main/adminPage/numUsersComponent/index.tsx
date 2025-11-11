import './index.css';
import useGetNumUsers from '../../../../hooks/useGetNumUsers';

/**
 * numUsers component that shows number of answers posted today
 */
const NumUsersComponent = () => {
  const { newUsers, activeUsers, getUsers } = useGetNumUsers();
  getUsers();

  return (
    <div className='user-metrics'>
        <div className='box'>
        <p className='new-user-heading'>Users Created</p>
        <p className='new-user-stat'>{newUsers}</p>
        </div>
        <div className='box'>
        <p className='active-user-heading'>Active Users</p>
        <p className='active-user-stat'>{activeUsers}</p>
        </div>
    </div>
  );
};

export default NumUsersComponent;
