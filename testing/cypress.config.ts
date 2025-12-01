import { defineConfig } from 'cypress';
import dotenv from 'dotenv';
import path from 'path';

// Load server's .env file
dotenv.config({ path: path.resolve(__dirname, '../server/.env') });

export default defineConfig({
  e2e: {
    specPattern: 'cypress/e2e/**/*.cy.{js,jsx,ts,tsx}',
    baseUrl: 'http://localhost:4530',
    supportFile: 'cypress/support/e2e.js',
    
    setupNodeEvents(on, config) {
      config.env = {
        ...process.env, // This now includes MONGODB_URI from server/.env
        ...config.env,
      };

      return config;
    },
  },
});