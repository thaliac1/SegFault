import './index.css';
import { Link } from 'react-router-dom';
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

  return (
    <div className='container'>
      <h2>Welcome to FakeStackOverflow!</h2>
      <h3>To get started, log in with Auth0 below</h3>
      <Link to='https://www.youtube.com/watch?v=dQw4w9WgXcQ' className='signup-link'>
        <h4>Pretend this is a Universal Login modal, or redirect link :)))) </h4>
      </Link>
      <Link to='/oldlogin' className='old-login-link'>
        <h4>Or use this old login link rn for testing </h4>
      </Link>
    </div>
  );
};

export default AuthZeroLogin;
