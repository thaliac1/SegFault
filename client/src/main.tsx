import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Auth0Provider } from '@auth0/auth0-react';
import './index.css';
import App from './App.tsx';

const root = createRoot(document.getElementById('root')!);

root.render(
  <Auth0Provider
    domain='dev-0vmzabint0oawnri.us.auth0.com'
    clientId='toryIJ8RauD1t1aaYsmNamuwIdVOeFMm'
    cacheLocation='localstorage'
    authorizationParams={{
      redirect_uri: window.location.origin + '/callback',
      useRefreshTokens: true,
    }}>
    <StrictMode>
      <App />
    </StrictMode>
  </Auth0Provider>,
);
