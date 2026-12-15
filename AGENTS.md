# Working on Chikkapa

- Work in this repository. Keep the origin private under snxzone/chikkapa-the-game. Check the owner and visibility with GitHub before pushing. Inspect the diff, explicitly stage intended files, commit completed work and push to the same branch. Verify the remote SHA. Never force push or overwrite user work.
- Keep all source photos, likenesses, keys and personal data out of Git and out of public assets. Use fictional avatars and anonymous local profiles. Nothing should contact a service during play.
- Use Node 24 and npm. Keep the lockfile. Run npm test, npm run build and npm run test:browser for gameplay changes. Check phone and desktop layouts. A browser test needs local Chrome or Playwright Chromium.
- Keep simulation independent of the DOM and renderer. Make additions data driven and preserve saved slot indices. Use explicit units and a bounded fixed time step.
- Keep the first island free. No ads, purchases, random paid rewards, accounts or telemetry. New content must be original or licensed for redistribution.
- Update README.md, this file and docs/DESIGN.md when controls, gameplay or extension points change. Report actual device coverage and size measurements. Keep release builds private unless the owner explicitly requests public distribution.
