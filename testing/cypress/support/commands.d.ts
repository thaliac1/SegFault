declare namespace Cypress {
  interface Chainable {
    auth0Login(): Chainable<void>;
  }
}
