import './index.css';
import useGetMostViewedQuestions from '../../../../hooks/useGetMostViewedQuestions';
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

const MostViewedQuestionsChart = () => {
  const { mostViewedQuestions, loading, errorMessage, fetchMostViewed, aiResponse } =
    useGetMostViewedQuestions();

  // Transform data for chart
  const chartData = mostViewedQuestions.map(q => ({
    title: q.title.substring(0, 30) + (q.title.length > 30 ? '...' : ''),
    views: q.views.length,
  }));

  return (
    <div className='admin-chart-section'>
      <h2>Top 20 Most Viewed Questions (All Time)</h2>
      <button onClick={() => fetchMostViewed(20)} disabled={loading} className='load-data-btn'>
        {loading ? 'Loading...' : 'Load Data'}
      </button>
      {aiResponse != '' ? <p>{aiResponse}</p> : ''}

      {errorMessage && <p className='error-message'>{errorMessage}</p>}

      {chartData.length > 0 && (
        <ResponsiveContainer width='100%' height={400}>
          <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 80 }}>
            <CartesianGrid strokeDasharray='3 3' />
            <XAxis dataKey='title' angle={-45} textAnchor='end' height={100} />
            <YAxis />
            <Tooltip />
            <Legend verticalAlign='top' height={36} />
            <Bar dataKey='views' fill='#8884d8' name='Views' />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
};

export default MostViewedQuestionsChart;
