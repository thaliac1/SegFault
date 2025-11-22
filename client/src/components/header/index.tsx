import { useNavigate } from 'react-router-dom';
import useHeader from '../../hooks/useHeader';
import './index.css';
import useUserContext from '../../hooks/useUserContext';
import { useAuth0 } from '@auth0/auth0-react';

/**
 * Header component that renders the main title and a search bar.
 * The search bar allows the user to input a query and navigate to the search results page
 * when they press Enter.
 */
const Header = () => {
  const { val, handleInputChange, handleKeyDown } = useHeader();
  const { user: currentUser } = useUserContext();
  const { logout } = useAuth0();
  const navigate = useNavigate();
  return (
    <div id='header' className='header'>
      <div className='left'>
        <div className='title'>SegFault</div>
      </div>
      <div className='right'>
        <input
          className='search-bar'
          id='searchBar'
          placeholder='Search questions...'
          type='text'
          value={val}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
        />
        <button
          onClick={() => {
            logout({ logoutParams: { returnTo: window.location.origin } });
          }}
          className='logout-button'>
          Log out
        </button>
        <button
          className='view-profile-button'
          onClick={() => navigate(`/user/${currentUser.username}`)}>
          View Profile
        </button>
      </div>
    </div>
  );
};

export default Header;
