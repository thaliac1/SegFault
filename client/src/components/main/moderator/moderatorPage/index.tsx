import './index.css';
import useUserContext from '../../../../hooks/useUserContext';
import useModeratorPage from '../../../../hooks/useModeratorPage';
import QuestionView from '../../questionPage/question';
import ConfirmReportButton from '../confirmReportButton';
import PermDeleteButton from '../permDeleteButton';
import RejectReportButton from '../rejectReportButton';
import AIRecommendationButton from '../aiRecommendationButton';

const ModeratorPage = () => {
  const { user } = useUserContext();
  const { reportedQuestions, loading, errorMessage, refreshReportedQuestions } = useModeratorPage();

  // only allow access to users with MODERATOR role
  if (user.role === 'moderator' || user.role === 'admin') {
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
                {/* Line 1: Report count and status */}
                <div className='report-meta'>
                  <p className='report-count'>
                    Reported by {question.reportedBy?.length || 0}{' '}
                    {(question.reportedBy?.length || 0) === 1 ? 'user' : 'users'}
                  </p>
                  <p className='report-status'>Status: {question.isHidden ? 'Hidden' : 'Public'}</p>
                </div>

                {/* Line 2: AI Recommendation */}
                <AIRecommendationButton question={question} />

                {/* Line 3: Moderator Actions */}
                <div className='moderator-actions'>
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
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ModeratorPage;
