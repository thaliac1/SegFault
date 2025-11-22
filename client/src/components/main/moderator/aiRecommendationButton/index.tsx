import './index.css';
import { PopulatedDatabaseQuestion } from '../../../../types/types';
import useGetAIRecommendation from '../../../../hooks/useGetAIRecommendation';

interface AIRecommendationProps {
  question: PopulatedDatabaseQuestion;
}

const AIRecommendationButton = ({ question }: AIRecommendationProps) => {
  const { recommendation, loading, errorMessage, fetchRecommendation } = useGetAIRecommendation(
    question._id.toString(),
  );

  return (
    <div className='ai-recommendation-section'>
      <button onClick={fetchRecommendation} disabled={loading} className='ai-recommendation-btn'>
        {loading ? 'Getting AI Recommendation...' : 'Get AI Recommendation'}
      </button>

      {errorMessage && <p className='error-message'>{errorMessage}</p>}

      {recommendation && (
        <div className='ai-recommendation-box'>
          <strong>AI Recommendation:</strong>
          <p>{recommendation}</p>
        </div>
      )}
    </div>
  );
};

export default AIRecommendationButton;
