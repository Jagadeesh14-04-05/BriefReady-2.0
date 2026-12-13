# BriefReady — Think Together

**Read the request. See the gaps. Ask the right questions.**

BriefReady turns an informal project request into an evidence-based draft brief. The core review runs locally in the browser using TypeScript pattern matching and project-specific checklists. No API key, account, database or external integration is required for the core workflow.

## Features

- Paste a client request or load one of five sample requests, including a complete website brief designed to exercise every website checklist field.
- Auto-detect or manually select one of six project types: Website, App, Design, Online store, Content and Other.
- Classify checklist fields as Confirmed, Unclear or Missing.
- View matched phrases as evidence in the requirement cards and in the annotated original message.
- Flag known vague wording.
- Generate an editable brief using matched confirmed details; unresolved fields remain marked To be confirmed.
- Generate up to seven prioritised client questions.
- Switch between friendly and formal question wording.
* Copy the question pack or brief, or download the project brief as a PDF file.
* Enter a custom project name, which is used as the downloaded PDF filename.
- Responsive desktop and mobile interface.

## Technology

- React + TypeScript
- Vite
- Tailwind CSS utilities and a dedicated responsive CSS design system
* Lucide React icons
* jsPDF for downloadable PDF generation
* Embedded Noto Sans font for Indian rupee (₹) symbol support in PDFs
* Browser-side rules engine and checklist data
* Vitest for automated engine tests

## Run locally

Install Node.js (LTS), then run:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## Build and preview

```bash
npm run build
npm run preview
```

## Run tests

```bash
npm test
```

## Deploy

### Vercel
1. Push this project folder to a GitHub repository.
2. Sign in to Vercel and import that repository.
3. Select the Vite framework preset.
4. Set build command to `npm run build`.
5. Set output directory to `dist`.
6. Deploy. No environment variables are required for the core application.

### Netlify
1. Import the GitHub repository.
2. Set build command to `npm run build`.
3. Set publish directory to `dist`.

## Architecture

```text
React interface
  ├── Client request input and project-type selector
  ├── Requirement review cards and annotated original message
  ├── Editable project brief, custom project name, question pack and PDF export
  └── Local React state
       |
       v
TypeScript analysis engine
  ├── Project-type detection
  ├── Project-specific checklist pattern matching
  ├── Vague-term scan
  ├── Confirmed / Unclear / Missing classification
  └── Question and brief generation
       |
       v
Project checklist and vague-term definitions
```

## Important interpretation and limitations

- A Confirmed result means a checklist pattern found a matching phrase in the original request. It does not mean the client has formally approved the requirement.
- Unclear wording is flagged when a matched phrase contains a known vague term.
- Missing means the current project's checklist did not find a matching phrase. It does not prove the detail is universally required.
- Pattern matching is deterministic and may miss unusual wording, synonyms, spelling errors or context. Review the quote and classification before sending a brief.
- The clarity score is the percentage of checklist fields classified Confirmed. It is a checklist coverage indicator, not project completion or a guarantee of request quality.
- The tone selector changes the wording of generated questions using a local text transformation; it is not an AI language model.
- Optional LLM support, reply-paste and client integrations are not implemented in this build. No external AI model or API is called.

## Team contributions

Confirm this description against the work actually completed by each member before final submission.

- **THATHAPPAGARI ANITHA — Team Leader:** product scope, checklist/rules engine, analysis logic, question and brief generation, test cases and documentation.
- **JAGADEESH KRISHNA — Team Member:** frontend/UI, responsive layout, result presentation, editing/export interactions, integration and deployment.

## AI and external-tool disclosure

This project uses React, TypeScript, Vite, Tailwind CSS and Lucide React. AI assistance was used during development; the team must review, understand, test and accurately disclose that assistance in the event submission. No external AI API, model, dataset or server-side service is used by the core application.
