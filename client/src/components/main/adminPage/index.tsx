import './index.css';
import useUserContext from '../../../hooks/useUserContext';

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

  return (
    <div className='admin-page'>
      <h1>System Administration</h1>
      <p>Admin features coming soon...</p>
    </div>
  );
};

export default AdminPage;
