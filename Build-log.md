# Build Log

This document records the development work for the LLM cost optimization application across five working days. Update any entry that does not match the work actually completed.

**Total estimated time:** 17 hours  
**Working period:** December 17–21, 2026  
**Estimated daily effort:** 2–4 hours

---

## Day 1 — December 17, 2026
**Time spent:** 3 hours

### Work completed
- Set up the application using Next.js and TypeScript.
- Configured Tailwind CSS and the initial project structure.
- Installed and organized the main development dependencies.
- Started a centralized catalog for LLM models and pricing information.
- Began implementing the cost-calculation logic.

### Challenges and decisions
- Different providers present model pricing in different formats, so a consistent structure was needed for comparison.
- I chose to keep model pricing in one centralized catalog rather than scattering pricing values throughout the application.

### Tools used
Next.js, TypeScript, Tailwind CSS, npm, and an AI coding assistant for setup and implementation support.

### Next steps
- Complete the cost engine and optimization calculations.
- Connect the calculations to the workload form and results view.

---

## Day 2 — December 18, 2026
**Time spent:** 4 hours

### Work completed
- Continued and completed the main cost-calculation flow.
- Added optimization options such as lower-cost model selection, model routing, caching, and batching.
- Added a flat 20% service commitment as a separate calculation, avoiding double counting with optimization savings.
- Built the workload input form and a results view for estimated costs and potential savings.
- Started adding unit tests for the calculation logic.

### Challenges and decisions
- Cost calculations needed to remain predictable and easy to test.
- I kept the core calculation logic separate from the UI so it could be tested independently.

### Tools used
Next.js, TypeScript, and an AI coding assistant for implementation and debugging support.

### Next steps
- Connect the application to Supabase.
- Add report saving and report-sharing functionality.

---

## Day 3 — December 19, 2026
**Time spent:** 3 hours

### Work completed
- Connected the application to Supabase.
- Worked on the database structure for saved reports, leads, and daily LLM spending records.
- Implemented report saving and investigated a server error affecting the save operation.
- Added a public report page using a report-specific URL (`/r/[id]`).
- Adjusted the shared report view so it does not expose the user's email address or company name.
- Worked on Open Graph metadata and images for shared reports.

### Challenges and decisions
- A database setup query initially failed because the `reports` table already existed. I checked the existing database state and adjusted the setup rather than creating the table again.
- Supabase PostgreSQL was used for persistent report data.

### Tools used
Supabase, PostgreSQL, Next.js, and an AI coding assistant for integration and debugging support.

### Next steps
- Finish and test the report-sharing flow.
- Add the AI-assisted workload intake feature.

---

## Day 4 — December 20, 2026
**Time spent:** 4 hours

### Work completed
- Continued work on the public report page and its sharing metadata.
- Added an AI-assisted intake flow to convert a plain-English workload description into structured input.
- Added JSON validation to check generated output before the application uses it.
- Added a character limit to the intake input and worked on request rate limits and a daily usage cap.
- Configured the project for deployment through GitHub and Vercel.
- Added the required deployment environment variables.

### Challenges and decisions
- The initial Gemini model configuration sometimes exceeded the request timeout.
- Some generated JSON responses were incomplete. I adjusted the output budget and made parsing more tolerant of code-fenced JSON while retaining validation.
- I used available free-tier services where practical to keep development costs controlled.

### Tools used
Gemini, Supabase, GitHub, Vercel, Next.js, and an AI coding assistant.

### Next steps
- Review the interface and improve the overall user experience.
- Check the deployed application and investigate any remaining issues.

---

## Day 5 — December 21, 2026
**Time spent:** 3 hours

### Work completed
- Worked on the interface redesign and dark-mode styling.
- Reviewed the main application screens for consistency and usability.
- Investigated a hydration warning during browser testing. The issue appeared to be associated with a browser extension, so I checked the application in a clean browser session.
- Ran Lighthouse checks and reviewed performance, accessibility, best practices, and SEO.
- Prepared a project retrospective and a demo outline.

### Challenges and decisions
- Browser extensions can inject or modify page content and may cause warnings that do not originate in the application. Testing in a clean session helped isolate the source.
- Lighthouse results were used to review the application beyond visual inspection.

### Tools used
Next.js, Tailwind CSS, browser developer tools, Lighthouse, and an AI coding assistant.

### Next steps
- Verify any reported Lighthouse scores against the final deployed build.
- Complete remaining tests and review the application before submission.
- Add genuine customer interview findings after speaking with real users.

---

## Notes on accuracy

- The daily hours are estimates. Change them to match the time actually spent.
- Keep only tasks that were genuinely completed. Move unfinished work into the relevant **Next steps** section.
- Do not present hypothetical customer feedback as real interviews or customer quotes. Add findings only after speaking with actual participants and recording their responses with permission.
- Confirm test results, deployment status, and Lighthouse scores against the final application before submitting this log.
