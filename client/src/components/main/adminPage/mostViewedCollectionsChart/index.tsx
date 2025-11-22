import './index.css';
import useGetMostViewedCollections from '../../../../hooks/useGetMostViewedCollections';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const MostViewedCollectionsChart = () => {
  const { mostViewedCollections, loading, errorMessage, fetchMostViewed, aiResponse } =
    useGetMostViewedCollections();

  // Transform data for chart
  const chartData = mostViewedCollections.map(c => ({
    name: c.name.substring(0, 30) + (c.name.length > 30 ? '...' : ''),
    views: c.views?.length || 0,
  }));

  return (
    <div className='admin-chart-section'>
      <h2>Top 20 Most Viewed Collections (All Time)</h2>
      <button onClick={() => fetchMostViewed(20)} disabled={loading} className='load-data-btn'>
        {loading ? 'Loading...' : 'Load Data'}
      </button>
      {aiResponse != '' ? <p>{aiResponse}</p> : ''}

      {errorMessage && <p className='error-message'>{errorMessage}</p>}

      {chartData.length > 0 && (
        <ResponsiveContainer width='100%' height={400}>
          <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 80 }}>
            <CartesianGrid strokeDasharray='3 3' />
            <XAxis dataKey='name' angle={-45} textAnchor='end' height={100} />
            <YAxis />
            <Tooltip />
            <Legend verticalAlign='top' height={36} />
            <Bar dataKey='views' fill='#82ca9d' name='Views' />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
};

export default MostViewedCollectionsChart;
