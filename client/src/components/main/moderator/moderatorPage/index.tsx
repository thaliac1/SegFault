import './index.css';
import useUserContext from '../../../../hooks/useUserContext';
import useModeratorPage from '../../../../hooks/useModeratorPage';
import QuestionView from '../../questionPage/question';
import ConfirmReportButton from '../confirmReportButton';
import PermDeleteButton from '../permDeleteButton';
import RejectReportButton from '../rejectReportButton';

const ModeratorPage = () => {
  const { user } = useUserContext();
  const { reportedQuestions, loading, errorMessage, refreshReportedQuestions } = useModeratorPage();

  // Only allow 'moderator' user
  if (user.username !== 'moderator') {
    return (
      <div className='moderator-page'>
        <h1>Access Denied</h1>
        <p>This page is only accessible to moderators.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className='moderator-page'>
        <h1>Reported Questions</h1>
        <p>Loading reported questions...</p>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className='moderator-page'>
        <h1>Reported Questions</h1>
        <p className='error-message'>{errorMessage}</p>
      </div>
    );
  }

  return (
    <div className='moderator-page'>
      <h1>Reported Questions</h1>
      <p>Total reported questions: {reportedQuestions.length}</p>

      {reportedQuestions.length === 0 ? (
        <p>No reported questions.</p>
      ) : (
        <div className='reported-questions-list'>
          {reportedQuestions.map(question => (
            <div key={question._id.toString()} className='reported-question-item'>
              <QuestionView question={question} />
              <div className='report-information'>
                <p className='report-count'>
                  Reported by {question.reportedBy?.length || 0}{' '}
                  {(question.reportedBy?.length || 0) === 1 ? 'user' : 'users'}
                </p>
                <p>Status: {question.isHidden ? 'Hidden' : 'Public'}</p>
                <ConfirmReportButton
                  question={question}
                  refreshReportedQuestions={refreshReportedQuestions}
                />
                <PermDeleteButton
                  question={question}
                  refreshReportedQuestions={refreshReportedQuestions}
                />
                <RejectReportButton
                  question={question}
                  refreshReportedQuestions={refreshReportedQuestions}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ModeratorPage;
