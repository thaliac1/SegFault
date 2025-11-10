import { rejectQuestionReport } from '../services/questionService';
import { sendReportMessages } from '../services/chatService';
import { PopulatedDatabaseQuestion } from '../types/types';
import useUserContext from './useUserContext';

/**
 * A custom hook for rejecting a question report.
 */
const useModeratorRejectReport = (question: PopulatedDatabaseQuestion) => {
  const { user } = useUserContext();

  const handleRejectMessages = async () => {
    try {
      sendReportMessages(
        user.username,
        question,
        'Thank you for reporting a question! After review, the moderator team has determined the question does not violate our guidelines.',
        `Your question "${question.title}" was reported but has been reviewed and approved by the moderator team.`,
      );
    } catch (error) {
      alert('Failed to send messages');
    }
  };

  const handleRejectReport = async () => {
    try {
      if (question._id) {
        if (
          confirm(
            'Reject this report? The reportedBy list will be cleared and users will be notified.',
          )
        ) {
          await handleRejectMessages();
          await rejectQuestionReport(question._id.toString());
        }
      }
    } catch (error) {
      alert('Failed to reject report');
    }
  };

  return {
    handleRejectReport,
  };
};

export default useModeratorRejectReport;
