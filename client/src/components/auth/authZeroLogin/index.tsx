import './index.css';
import { Link } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
// import useAuth from '../../../hooks/useAuth';

/**
 * Renders an Auth0 login page
 */
const AuthZeroLogin = () => {
  // const {
  //   username,
  //   password,
  //   showPassword,
  //   err,
  //   handleSubmit,
  //   handleInputChange,
  //   togglePasswordVisibility,
  // } = useAuth('login');

  // Auth0 login function
  const { isLoading, isAuthenticated, loginWithRedirect } = useAuth0();

  // wait for Auth0 to load
  if (isLoading) {
    return <div>Loading...</div>;
  }

  // check if the user is authenticated
  if (isAuthenticated) {
    // user is authenticated, hard redirect them to the login callback and it will handle their database login
    window.location.href = '/callback';
  }

  // user is not authenticated, show them the login page
  return (
    <div
      aria-label="The landing page for FakeStackOverflow. 
    In the center of the screen, it reads 'Welcome to FakeStackOverflow!'
    Below, it says 'To get started, login with Auth0 below'.
    A gray 'Log In' button beneath can be pressed to log in with a third-party."
      className='container'>
      <h2>Welcome to SegFault!</h2>
      <button className='login-button' onClick={() => loginWithRedirect()}>
        Log In
      </button>
      <h4>
        Log in powered by Auth0. By logging in, you agree to our{' '}
        <Link to='/tos'>Terms of Service</Link>
      </h4>
      <Link to='/oldlogin' className='old-login-link'>
        <h4>Or use this old login link rn for testing </h4>
      </Link>
    </div>
  );
};

export default AuthZeroLogin;
