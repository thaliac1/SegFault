import './index.css';
import { PopulatedDatabaseQuestion } from '@fake-stack-overflow/shared';
import useModeratorPermDeleteQuestion from '../../../../hooks/useModeratorPermDeleteQuestion';

/**
 * Interface representing the props for the confirm report button.
 *
 * q - The question object containing details about the question.
 */
interface PermDeleteProps {
  question: PopulatedDatabaseQuestion;
  refreshReportedQuestions: () => Promise<void>;
}

const PermDeleteButton = ({ question, refreshReportedQuestions }: PermDeleteProps) => {
  const { handleDeleteQuestion } = useModeratorPermDeleteQuestion(question);

  return (
    <button
      className='perm-delete-button'
      onClick={async e => {
        e.stopPropagation();
        await handleDeleteQuestion();
        refreshReportedQuestions();
      }}>
      Approve Report
    </button>
  );
};

export default PermDeleteButton;
