### Code0 activity 1: Understanding the create flow
- Asked: explain the flow from "Create incident" click to MongoDB
- Code0 said: steps from IncidentForm handleSubmit to Incident.create
- Problem found: it listed connectDB in the request flow, but connectDB runs only at server startup

### Code0 activity 2: Code review
- Asked: top 3 improvements for incidentController.js
- Suggested: (1) shared find-by-id helper, (2) handle ValidationError
- Decision: (1) valid, deferred to avoid changing working code before the deadline. (2) rejected, the error handler already returns 400 for it

### Code0 activity 3: Writing tests
- Asked: API tests using node:test and fetch
- First problem: Code0 imported "node:fetch", which does not exist, so the test file crashed
- Fix: removed the import, fetch is built into Node
- Second problem: one test checked "message" instead of "errors", so it failed although the API was correct
- Fix: assert on data.errors