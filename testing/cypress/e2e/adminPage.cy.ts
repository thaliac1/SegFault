import { loginUser, setupTest, teardownTest } from "../support/helpers";

describe("Cypress Tests to verify admin page loads", () => {
  beforeEach(() => {
    cy.intercept("POST", "/api/ai/queryAI", { body: { answer: "mock" } });
    cy.intercept("GET", "/api/answer/getNumAnswers", { body: { num: 0 } });
    cy.intercept("GET", "/api/question/getNumQuestions", { body: { num: 0 } });
    cy.intercept("GET", "/api/user/getNumUsers", { body: { num: 0 } });
    cy.intercept("GET", "/api/tags/getTagsWithQuestionNumber", {
      statusCode: 200,
      body: [],
    });

    setupTest();
  });

  afterEach(() => {
    teardownTest();
  });

  it("6.1 | Admin page loads and displays required metrics sections", () => {
    loginUser("admin", "admin");

    cy.contains("Admin").click();

    cy.contains("System Administration").should("be.visible");
    cy.contains("Usage Metrics").should("be.visible");

    cy.contains("Current Date:").should("be.visible");

    cy.contains("Most Viewed Questions").should("exist");
    cy.contains("Most Viewed Collections").should("exist");

    cy.contains("Log out").click();

    loginUser("user123");
    cy.contains("Admin").should("not.be.visible");
  });
});
