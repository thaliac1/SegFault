import { toggleHideQuestion } from '../services/questionService';
import { PopulatedDatabaseQuestion, Message } from '../types/types';
import { sendMessage, createChat } from '../services/chatService';
import useUserContext from './useUserContext';

/**
 * A custom hook for the moderator hide a reported question component
 *
 * @returns errorMessage - error message if fetching fails
 */
const useModeratorToggleHideQuestion = (question: PopulatedDatabaseQuestion) => {
  const { user } = useUserContext();

  // Send appropriate messages to users when visibility is toggled
  const sendToggleMessages = async () => {
    const moderatorName = user.username;
    const questionOwner = question.askedBy;
    const reporterChatIds = [];

    // For each question reporter, create a group chat with moderator & reporter
    if (question.reportedBy) {
      for (const r of question.reportedBy) {
        const chat = await createChat([moderatorName, r]);
        reporterChatIds.push(chat._id);
      }
    }

    // Create group chat with moderator & question owner
    const ownerChat = await createChat([moderatorName, questionOwner]);
    const ownerChatId = ownerChat._id;

    let reporterBody = '';
    let ownerBody = '';

    // Set the question owner and reporter messages based on the question's original visibility
    if (!question.isHidden) {
      reporterBody =
        'Thank you for reporting a question! The moderator team is currently evaluating your report and the reported question is currently hidden from public view.';
      ownerBody = `Your question "${question.title}" has been reported for inappropriate content. The moderator team has removed it from public view while it is being evaluated.`;
    } else {
      reporterBody =
        "Thank you for reporting a question! The moderator team is currently evaluating your report. The reported question is available to the public but may be removed based on the team's evaluation.";
      ownerBody = `Your question "${question.title}" has been reported for inappropriate content. It is currently available to the public but may be removed based on the moderator team's evaluation.`;
    }

    // Construct the messages
    const reporterMsg: Omit<Message, 'type'> = {
      msg: reporterBody,
      msgFrom: moderatorName,
      msgDateTime: new Date(),
    };

    const ownerMsg: Omit<Message, 'type'> = {
      msg: ownerBody,
      msgFrom: moderatorName,
      msgDateTime: new Date(),
    };

    // Send out reporter and owner mssages
    for (const id of reporterChatIds) {
      await sendMessage(reporterMsg, id);
    }
    await sendMessage(ownerMsg, ownerChatId);
  };

  const handleToggleHideQuestion = async () => {
    try {
      if (question._id) {
        if (
          confirm(
            'Would you like to toggle visibility for the reported question? The user who reported and the owner of the question will get a notification of this action.',
          )
        ) {
          await sendToggleMessages();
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
