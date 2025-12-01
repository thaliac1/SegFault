import './index.css';
import useTagTrends from '../../../../hooks/useTagTrends';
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

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7c7c', '#8dd1e1'];

const TagTrendsChart = () => {
  const {
    allTags,
    selectedTags,
    trendData,
    loading,
    errorMessage,
    setSelectedTags,
    fetchTrends,
    fetchAllTags,
  } = useTagTrends();

  // ✅ REMOVED the useEffect - no auto-fetching!

  const handleTagChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const options = e.target.options;
    const selected: string[] = [];

    for (let i = 0; i < options.length; i += 1) {
      if (options[i].selected) {
        selected.push(options[i].value);
      }
    }

    // Limit to 5 tags
    if (selected.length <= 5) {
      setSelectedTags(selected);
    }
  };

  // ✅ NEW: Combined button that loads tags AND trends
  const handleLoadTrends = async () => {
    // Fetch tags first if we don't have them
    if (allTags.length === 0) {
      await fetchAllTags();
    }
    // Then fetch trends
    await fetchTrends(30);
  };

  return (
    <div className='admin-chart-section'>
      <h2>Tag Trends - Questions Created Per Day</h2>

      <div className='tag-selector'>
        <label htmlFor='tag-select'>Select Tags (max 5):</label>
        <select
          id='tag-select'
          multiple
          value={selectedTags}
          onChange={handleTagChange}
          className='tag-select'>
          {allTags?.map(tag => (
            <option key={tag.name} value={tag.name}>
              {tag.name}
            </option>
          ))}
        </select>
        <p className='help-text'>Hold Ctrl (Cmd on Mac) to select multiple tags</p>
      </div>

      {/* ✅ Button now fetches BOTH tags and trends */}
      <button onClick={handleLoadTrends} disabled={loading} className='load-data-btn'>
        {loading ? 'Loading...' : allTags.length === 0 ? 'Load Tags & Trends' : 'Load Trends'}
      </button>

      {errorMessage && <p className='error-message'>{errorMessage}</p>}

      {trendData && trendData.length > 0 && (
        <ResponsiveContainer width='100%' height={400}>
          <LineChart data={trendData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
            <CartesianGrid strokeDasharray='3 3' />
            <XAxis dataKey='date' />
            <YAxis />
            <Tooltip />
            <Legend verticalAlign='top' height={36} />
            {selectedTags?.map((tagName, index) => (
              <Line
                key={tagName}
                type='monotone'
                dataKey={tagName}
                stroke={COLORS[index % COLORS.length]}
                name={tagName}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
};

export default TagTrendsChart;
