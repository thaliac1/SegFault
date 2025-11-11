import './index.css';
import useGetDailyViewCounts from '../../../../hooks/useGetDailyViewCounts';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const DailyViewsChart = () => {
  const { dailyViewCounts, loading, errorMessage, fetchDailyCounts } = useGetDailyViewCounts();

  return (
    <div className='admin-chart-section'>
      <h2>Total Question Views Over Time</h2>
      <button onClick={() => fetchDailyCounts(30)} disabled={loading} className='load-data-btn'>
        {loading ? 'Loading...' : 'Load Data'}
      </button>

      {errorMessage && <p className='error-message'>{errorMessage}</p>}

      {dailyViewCounts.length > 0 && (
        <ResponsiveContainer width='100%' height={400}>
          <LineChart data={dailyViewCounts} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
            <CartesianGrid strokeDasharray='3 3' />
            <XAxis dataKey='date' />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type='monotone' dataKey='totalViews' stroke='#82ca9d' name='Total Views' />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
};

export default DailyViewsChart;
