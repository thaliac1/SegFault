import './index.css';
import { PopulatedDatabaseQuestion } from '../../../types/types';
import { reportQuestion } from '../../../services/questionService';
import useUserContext from '../../../hooks/useUserContext';

/**
 * Interface representing the props for the Flag component.
 *
 * q - The question object containing details about the question.
 */
interface FlagProps {
  question: PopulatedDatabaseQuestion;
}

/**
 * A Flag component that allows users to report a question.
 *
 * @param question - The question object containing question information.
 */
const FlagComponent = ({ question }: FlagProps) => {
  const { user } = useUserContext();
  /**
   * Function to handle confirmation of flagging a question.
   */
  const handleFlag = async () => {
    try {
      if (question._id) {
        if (confirm('Would you like to report this question?')) {
          await reportQuestion(question._id.toString(), user.username);
          alert('Question reported successfully');
        }
      }
    } catch (error) {
      alert('Failed to report question');
    }
  };

  return (
    <div className='flag-container'>
      <button className='flag-button'>
        <img src='/images/flag-icon.png' className='flag-img' onClick={() => handleFlag()} />
      </button>
    </div>
  );
};

export default FlagComponent;
