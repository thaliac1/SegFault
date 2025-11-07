import './index.css';
import { PopulatedDatabaseQuestion } from '@fake-stack-overflow/shared';
import useModeratorToggleHideQuestion from '../../../../hooks/useModeratorToggleHideQuestion';

/**
 * Interface representing the props for the confirm report button.
 *
 * q - The question object containing details about the question.
 */
interface ConfirmReportProps {
  question: PopulatedDatabaseQuestion;
  refreshReportedQuestions: () => Promise<void>;
}

const ConfirmReportButton = ({ question, refreshReportedQuestions }: ConfirmReportProps) => {
  const { handleToggleHideQuestion } = useModeratorToggleHideQuestion(question);

  return (
    <button
      className='confirm-report-button'
      onClick={async e => {
        e.stopPropagation();
        await handleToggleHideQuestion();
        refreshReportedQuestions();
      }}>
      {question.isHidden ? 'Show question' : 'Hide question'}
    </button>
  );
};

export default ConfirmReportButton;
