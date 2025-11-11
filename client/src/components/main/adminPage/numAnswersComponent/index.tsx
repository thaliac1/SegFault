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
      <p className='heading'>Answers Created</p>
      <p className='stat'>{numAnswers}</p>
    </div>
  );
};

export default NumAnswersComponent;
