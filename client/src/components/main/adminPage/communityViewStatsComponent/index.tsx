import './index.css';
import useGetCommunityViews from '../../../../hooks/useGetCommunityViews';

/**
 * CommunityViewStats component that shows question views for a given community
 */
const CommunityViewStatsComponent = () => {
  const {
    communities,
    totalQuestions,
    memberViews,
    nonMemberViews,
    updateCommunityMetrics,
    aiResponse,
  } = useGetCommunityViews();

  return (
    <div>
      <div className='select-wrapper'>
        <select className='form_community_select' onChange={updateCommunityMetrics}>
          <option key='' value=''>
            Select Community
          </option>
          {communities.map(com => (
            <option key={com.communityId.toString()} value={com.communityId.toString()}>
              {com.communityName}
            </option>
          ))}
        </select>
      </div>
      {aiResponse != '' ? <p>{aiResponse}</p> : ''}
      <div className='box'>
        <p className='total-questions-heading'>Total Questions</p>
        <p className='total-questions-stat'>{totalQuestions}</p>
      </div>
      <div className='community-metrics'>
        <div className='box'>
          <p className='non-member-heading'>Non-Member Views</p>
          <p className='non-member-stat'>{nonMemberViews}</p>
        </div>
        <div className='box'>
          <p className='member-heading'>Member Views</p>
          <p className='member-stat'>{memberViews}</p>
        </div>
      </div>
    </div>
  );
};

export default CommunityViewStatsComponent;
