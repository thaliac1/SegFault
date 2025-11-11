import './index.css';
import useGetNumQuestions from '../../../../hooks/useGetNumQuestions';

/**
 * numQuestions component that shows number of questions posted today
 */
const NumQuestionsComponent = () => {
  const { numQuestions, getQuestions } = useGetNumQuestions();
  getQuestions();

  return (
    <div className='box'>
      <p className='question-heading'>Questions Created</p>
      <p className='question-stat'>{numQuestions}</p>
    </div>
  );
};

export default NumQuestionsComponent;
