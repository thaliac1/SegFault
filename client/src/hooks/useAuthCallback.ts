import { useAuth0 } from '@auth0/auth0-react';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import md5 from 'md5';
import useLoginContext from './useLoginContext';
import { getUserByUsername, createUser, loginUser } from '../services/userService';

/**
 * Custom hook for handling an Auth0 login/signup callback.
 */
const useAuthCallback = () => {
  const { user, isAuthenticated, logout, isLoading } = useAuth0();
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
        const platform = user.sub.split('|')[0];
        const random = md5(`${user.nickname}|${platform}`).substring(0, 6);
        const username = `${user.nickname}_${random}`;

        // determine if user exists
        let existing = null; // default to null, user does not exist
        try {
          existing = await getUserByUsername(username);
        } catch {
          // do nothing, object is null and we will null check it
        }

        let dbUser = null;
        if (existing == null) {
          // user does not exist, create user
          try {
            dbUser = await createUser({ username, password: user.sub });
          } catch (error) {
            if (error) {
              // user could not be registered, show error and redirect to root
              alert(error);
              setUser(null);
              logout({
                logoutParams: { returnTo: window.location.origin },
              });
              return;
            }
          }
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
  }, [user, isAuthenticated, isLoading, navigate, setUser, logout]);
};

export default useAuthCallback;
