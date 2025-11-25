import './index.css';
import useUserContext from '../../../hooks/useUserContext';
import useAdminPage from '../../../hooks/useAdminPage';
import NumAnswersComponent from './numAnswersComponent';
import NumUsersComponent from './numUsersComponent';
import dayjs from 'dayjs';
import NumQuestionsComponent from './numQuestionsComponent';
import MostViewedQuestionsChart from './mostViewedQuestionsChart';
import MostViewedCollectionsChart from './mostViewedCollectionsChart';
import CommunityViewStatsComponent from './communityViewStatsComponent';
import MostPopularCollectionsChart from './mostPopularCollectionsChart';
import TagTrendsChart from './tagTrendsChart';

/**
 * AdminPage component that shows relevant information to the system administrator
 */
const AdminPage = () => {
  const { user } = useUserContext();
  const { aiResponse } = useAdminPage();

  // only allow access to users with the ADMIN role
  if (user.role !== 'admin') {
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
      <h2>Current Date: {today}</h2>
      <h3>
        System Summary: <br></br>
      </h3>
      <h4>{aiResponse}</h4>
      <h3>Usage Metrics</h3>
      <div className='num-metrics'>
        <NumAnswersComponent />
        <NumQuestionsComponent />
      </div>
      <div className='num-merics'>
        <NumUsersComponent />
      </div>
      <h3>Community Metrics</h3>
      <CommunityViewStatsComponent />
      <div className='admin-chart-section'>
        <MostViewedQuestionsChart />
        <MostViewedCollectionsChart />
        <MostPopularCollectionsChart />
        <TagTrendsChart />
      </div>
    </div>
  );
};

export default AdminPage;
