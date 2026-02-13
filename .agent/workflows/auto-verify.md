---
description: Automatically run all verification and build steps for the Recruitment App
---

# Automatic Verification Workflow
// turbo-all

This workflow handles the build and verification of the Recruitment App without requiring manual approval for each step.

1. Install dependencies (if needed)
```bash
npm install
```

2. Build the application to check for TypeScript and Vite errors
```bash
npm run build
```

3. Start the dev server in the background (if not already running)
```bash
npm run dev
```

4. Run the browser verification suite
// This step will be executed by the browser subagent to verify the full flow:
// - Navigation to localhost:5173
// - Candidate data entry (Trigramme, Date, Recruiter)
// - Folder generation
// - Open folder action
// - Toast confirmation
