# PolicyApp

[Back to the main project README](../README.md)

This is the Angular 20 standalone application. Use Node.js 20.19 or later, or
Node.js 22.12 or later.

## Development

Run `npm install` once, then `npm start` to start the development server at
`http://localhost:4200/`. The API base URL is configured in
`src/environments/environment.ts` and `src/environments/environment.prod.ts`.

## Build and checks

- `npm run build` generates the production browser build in
  `dist/policy-app/browser`.
- `npm test` runs the Karma/Jasmine unit tests. Use
  `npm test -- --browsers=ChromeHeadless` for headless Chrome.
- `npm run lint` runs ESLint for TypeScript and templates.

## End-to-end tests

The Angular 8 project had one Protractor smoke test: the generated welcome-title
check (`workspace-project App`), plus a browser-console error assertion. It
checked the CLI starter screen rather than application behavior. Protractor and
its CLI integration have been removed; there were no application-specific
Protractor scenarios to migrate.

The current unit tests check the preserved route paths/redirect and the five
existing HTTP API contracts. Login against the authorization service and the
full browser flow still require the backend services to be running.
