import './index.css';
import useGetMostPopularCollections from '../../../../hooks/useGetMostPopularCollections';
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

const MostPopularCollectionsChart = () => {
  const { mostPopularCollections, loading, errorMessage, fetchMostPopular, aiResponse } =
    useGetMostPopularCollections();

  // Transform data for chart
  const chartData = mostPopularCollections.map(c => ({
    name: c.name.substring(0, 30) + (c.name.length > 30 ? '...' : ''),
    questions: c.questions.length,
  }));

  return (
    <div className='admin-chart-section'>
      <h2>Top 20 Collections by Question Count (All Time)</h2>
      <button onClick={() => fetchMostPopular(20)} disabled={loading} className='load-data-btn'>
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
            <Bar dataKey='questions' fill='#ffc658' name='Questions' />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
};

export default MostPopularCollectionsChart;
