import { loginUser, setupTest, teardownTest } from "../support/helpers";

describe("Cypress Tests to verify moderator page loads", () => {
  beforeEach(() => {
    setupTest();
  });

  afterEach(() => {
    teardownTest();
  });

  it("7.1 | Moderator page loads and displays reported questions section", () => {
    loginUser("moderator", "moderator");

    cy.contains("Moderator").click();

    cy.contains("Reported Questions").should("be.visible");
    cy.contains("Total reported questions:").should("be.visible");

    cy.contains("Log out").click();

    loginUser("user123");
    cy.contains("Moderator").should("not.be.visible");
  });
});
