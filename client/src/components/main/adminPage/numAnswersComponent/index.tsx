import './index.css';
import useGetNumAnswers from '../../../../hooks/useGetNumAnswers';

/**
 * numAnswers component that shows number of answers posted today
 */
const NumAnswersComponent = () => {
  const { numAnswers, getAnswers } = useGetNumAnswers();
  getAnswers();

  return (
    <div className='box'>
      <p className='answer-heading'>Answers Created</p>
      <p className='answer-stat'>{numAnswers}</p>
    </div>
  );
};

export default NumAnswersComponent;
