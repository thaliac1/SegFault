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
  const { loginWithRedirect } = useAuth0();

  return (
    <div className='container'>
      <h2>Welcome to FakeStackOverflow!</h2>
      <h3>To get started, log in with Auth0 below</h3>
      <button onClick={() => loginWithRedirect()}>Log In</button>
      <Link to='/oldlogin' className='old-login-link'>
        <h4>Or use this old login link rn for testing </h4>
      </Link>
    </div>
  );
};

export default AuthZeroLogin;
