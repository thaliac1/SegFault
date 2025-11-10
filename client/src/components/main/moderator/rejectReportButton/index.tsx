import './index.css';
import { PopulatedDatabaseQuestion } from '@fake-stack-overflow/shared';
import useModeratorRejectReport from '../../../../hooks/useModeratorRejectReport';

interface RejectReportProps {
  question: PopulatedDatabaseQuestion;
  refreshReportedQuestions: () => Promise<void>;
}

const RejectReportButton = ({ question, refreshReportedQuestions }: RejectReportProps) => {
  const { handleRejectReport } = useModeratorRejectReport(question);

  return (
    <button
      className='reject-report-button'
      onClick={async e => {
        e.stopPropagation();
        await handleRejectReport();
        refreshReportedQuestions();
      }}>
      Reject Report
    </button>
  );
};

export default RejectReportButton;
