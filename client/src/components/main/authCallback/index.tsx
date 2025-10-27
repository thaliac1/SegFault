import useAuthCallback from '../../../hooks/useAuthCallback';

/**
 * AuthCallback is a blank page that calls the auth callback hook. It always results
 * in a redirect
 */
const AuthCallback = () => {
  useAuthCallback();

  return <div />;
};

export default AuthCallback;
