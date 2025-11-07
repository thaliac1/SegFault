import { toggleHideQuestion } from '../services/questionService';
import { PopulatedDatabaseQuestion } from '../types/types';

/**
 * A custom hook for the moderator hide a reported question component
 *
 * @returns errorMessage - error message if fetching fails
 */
const useModeratorToggleHideQuestion = (question: PopulatedDatabaseQuestion) => {
  const handleToggleHideQuestion = async () => {
    try {
      if (question._id) {
        if (
          confirm(
            'Would you like to toggle visibility for the reported question? The user who reported and the owner of the question will get a notification of this action.',
          )
        ) {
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
