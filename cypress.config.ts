import { defineConfig } from 'cypress';

export default defineConfig({
  e2e: {
    setupNodeEvents(on, config) {
      /** EMPTY */
    },
    baseUrl: 'http://localhost:4000',
    experimentalModifyObstructiveThirdPartyCode: true,
    watchForFileChanges: false,
  },
});
