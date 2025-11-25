// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })

Cypress.Commands.add("auth0Login", () => {
  cy.window().then((win) => {
    const clientId = "toryIJ8RauD1t1aaYsmNamuwIdVOeFMm";

    // Global cache index key
    const CACHE_KEY = "@@auth0spajs@@::cache";

    // Token storage key that Auth0 React will read
    const ENTRY_KEY = `@@auth0spajs@@::${clientId}::undefined::openid profile email`;

    const now = Math.floor(Date.now() / 1000);

    const tokenData = {
      body: {
        client_id: clientId,
        access_token: "fake_access_token_12345",
        id_token: "header.payload.signature",
        scope: "openid profile email",
        expires_in: 7200,
        token_type: "Bearer",
        decodedToken: {
          claims: {
            sub: "auth0|123456",
            email: "test@example.com",
            exp: now + 7200,
            iat: now,
          },
          encoded: {
            header: "header",
            payload: "payload",
            signature: "signature",
          },
        },
      },
      expiresAt: now + 7200,
    };

    // Store token entry
    win.localStorage.setItem(ENTRY_KEY, JSON.stringify(tokenData));

    // Store the global cache index
    win.localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({
        keys: [ENTRY_KEY],
      })
    );
  });
});
