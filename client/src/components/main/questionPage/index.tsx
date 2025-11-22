import './index.css';
import QuestionHeader from './header';
import QuestionView from './question';
import useQuestionPage from '../../../hooks/useQuestionPage';

/**
 * QuestionPage component renders a page displaying a list of questions
 * based on filters such as order and search terms.
 * It includes a header with order buttons and a button to ask a new question.
 */
const QuestionPage = () => {
  const { titleText, qlist, setQuestionOrder, aiResponse } = useQuestionPage();

  return (
    <>
      <QuestionHeader
        titleText={titleText}
        qcnt={qlist.length}
        setQuestionOrder={setQuestionOrder}
      />
      {aiResponse != '' ? (
        <p className='ai-response'>{aiResponse}</p>
      ) : (
        <p className='ai-response'>Generating Recommendations...</p>
      )}
      <div id='question_list' className='question_list'>
        {qlist
          .filter(q => !q.isHidden)
          .map(q => (
            <QuestionView question={q} key={q._id.toString()} />
          ))}
      </div>

      {titleText === 'Search Results' && !qlist.length && (
        <div className='bold_title right_padding'>No Questions Found</div>
      )}
    </>
  );
};

export default QuestionPage;
