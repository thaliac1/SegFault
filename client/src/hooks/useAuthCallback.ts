import { useAuth0 } from '@auth0/auth0-react';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { getUserByUsername } from '../services/userService';

/**
 * Custom hook for handling an Auth0 login/signup callback.
 */
const useAuthCallback = () => {
  const { user, isAuthenticated, isLoading, getAccessTokenSilently } = useAuth0();
  const navigate = useNavigate();

  // useEffect for new user and existing user auth handling, callback is to here
  useEffect(() => {
    if (user && isAuthenticated) {
      // TODO: user is authenticated with Auth0, create in DB or login
      //navigate('/home');
    } else {
      // TODO: user is not authenticated, redirect to login
      //navigate('/');
    }
  }, [user, isAuthenticated, isLoading]);
};

export default useAuthCallback;
