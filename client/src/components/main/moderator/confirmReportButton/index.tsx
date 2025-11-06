import './index.css';
import { PopulatedDatabaseQuestion } from '@fake-stack-overflow/shared';
import { hideQuestion } from '../../../../services/questionService';

/**
 * Interface representing the props for the confirm report button.
 *
 * q - The question object containing details about the question.
 */
interface ConfirmReportProps {
  question: PopulatedDatabaseQuestion;
}

const ConfirmReportButton = ({ question }: ConfirmReportProps) => {
  const handleConfirmReport = async () => {
    try {
      if (question._id) {
        if (
          confirm(
            'Would you like to confirm the reported question? Doing so will hide the reported question from view and alert involved parties',
          )
        ) {
          await hideQuestion(question._id.toString());
          alert('Question report confirmed successfully');
        }
      }
    } catch (error) {
      alert('Failed to report question');
    }
  };

  return (
    <button
      className='confirm-report-button'
      onClick={e => {
        e.stopPropagation();
        handleConfirmReport();
      }}>
      Confirm report
    </button>
  );
};

export default ConfirmReportButton;
