import { deleteQuestion } from '../services/questionService';
import { sendReportMessages } from '../services/chatService';
import { PopulatedDatabaseQuestion } from '../types/types';
import useUserContext from './useUserContext';

/**
 * A custom hook for the moderator hide a reported question component
 *
 * @returns errorMessage - error message if fetching fails
 */
const useModeratorPermDeleteQuestion = (question: PopulatedDatabaseQuestion) => {
  const { user } = useUserContext();

  const handleToggleMessages = async () => {
    try {
      sendReportMessages(
        user.username,
        question,
        'Thank you for reporting a question! The moderator team has removed the question due to its inappropriate content.',
        `Your question "${question.title}" has been removed due to its inappropriate content. Continuing to post content that violates the Terms of Service may result in a permanent ban.`,
      );
    } catch (error) {
      alert('Failed to send messages');
    }
  };

  const handleDeleteQuestion = async () => {
    try {
      if (question._id) {
        if (
          confirm(
            'Would you like to permanently delete this question? The user who reported and the owner of the question will get a notification of this action.',
          )
        ) {
          await handleToggleMessages();
          await deleteQuestion(question._id.toString());
        }
      }
    } catch (error) {
      alert('Failed to delete question');
    }
  };

  return {
    handleDeleteQuestion,
  };
};

export default useModeratorPermDeleteQuestion;
