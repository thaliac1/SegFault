import './index.css';
import useUserContext from '../../../hooks/useUserContext';
import NumAnswersComponent from './numAnswersComponent';
import NumUsersComponent from './numUsersComponent';
import dayjs from 'dayjs';

/**
 * AdminPage component that shows relevant information to the system administrator
 */
const AdminPage = () => {
  const { user } = useUserContext();
  // Temporary hack: only allow 'admin' user
  if (user.username !== 'admin') {
    return (
      <div className='admin-page'>
        <h1>Access Denied</h1>
        <p>This page is only accessible to administrators.</p>
      </div>
    );
  }

  const today = dayjs().format('YYYY-MM-DD');

  return (
    <div className='admin-page'>
      <h1>System Administration</h1>
      <h3>Current Date: {today}</h3>
      <div className='num-metrics'>
        <NumAnswersComponent />
        <NumUsersComponent />
      </div>
    </div>
  );
};

export default AdminPage;
