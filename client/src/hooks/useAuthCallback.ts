import { useAuth0 } from '@auth0/auth0-react';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import useLoginContext from './useLoginContext';
import { getUserByUsername, createUser, loginUser } from '../services/userService';

/**
 * Custom hook for handling an Auth0 login/signup callback.
 */
const useAuthCallback = () => {
  const { user, isAuthenticated, isLoading } = useAuth0();
  const navigate = useNavigate();
  const { setUser } = useLoginContext();

  // useEffect for new user and existing user auth handling, callback is to here
  useEffect(() => {
    // wait if loading
    if (isLoading) {
      return;
    }
    // wrap logic in async function to allow await
    const authenticate = async () => {
      if (user && user.sub && isAuthenticated) {
        // user is authenticated with Auth0, create in DB or login

        // create user identifier
        const random = Math.random().toString(36).slice(2)); // base36 (alphanumeric) random string
        const username = `${user.nickname}_${random}`;

        // determine if user exists
        let existing = null; // default to null, user does not exist
        try {
          existing = await getUserByUsername(username);
        } catch {
          // do nothing, object is null and we will null check it
        }

        let dbUser;
        if (existing == null) {
          // user does not exist, create user
          dbUser = await createUser({ username, password: user.sub });
        } else {
          // user does exist, login with Auth0 credential
          dbUser = await loginUser({ username, password: user.sub });
        }

        // set user and send them to the webapp
        setUser(dbUser);
        navigate('/home');
      } else {
        // user is not authenticated, redirect to login
        navigate('/');
      }
    };

    authenticate();
  }, [user, isAuthenticated, isLoading, navigate, setUser]);
};

export default useAuthCallback;
