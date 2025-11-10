import { toggleHideQuestion } from '../services/questionService';
import { PopulatedDatabaseQuestion } from '../types/types';
import { sendReportMessages } from '../services/chatService';
import useUserContext from './useUserContext';

/**
 * A custom hook for the moderator hide a reported question component
 *
 * @returns errorMessage - error message if fetching fails
 */
const useModeratorToggleHideQuestion = (question: PopulatedDatabaseQuestion) => {
  const { user } = useUserContext();

  const handleToggleMessages = async () => {
    try {
      // Set the question owner and reporter messages based on the question's original visibility
      if (!question.isHidden) {
        sendReportMessages(
          user.username,
          question,
          'Thank you for reporting a question! The moderator team is currently evaluating your report and the reported question is currently hidden from public view.',
          `Your question "${question.title}" has been reported for inappropriate content. The moderator team has removed it from public view while it is being evaluated.`,
        );
      } else {
        sendReportMessages(
          user.username,
          question,
          "Thank you for reporting a question! The moderator team is currently evaluating your report. The reported question is available to the public but may be removed based on the team's evaluation.",
          `Your question "${question.title}" has been reported for inappropriate content. It is currently available to the public but may be removed based on the moderator team's evaluation.`,
        );
      }
    } catch (error) {
      alert('Failed to send messages');
    }
  };

  const handleToggleHideQuestion = async () => {
    try {
      if (question._id) {
        if (
          confirm(
            'Would you like to toggle visibility for the reported question? The user who reported and the owner of the question will get a notification of this action.',
          )
        ) {
          await handleToggleMessages();
          await toggleHideQuestion(question._id.toString());
        }
      }
    } catch (error) {
      alert('Failed to report question');
    }
  };

  return {
    handleToggleHideQuestion,
  };
};

export default useModeratorToggleHideQuestion;
