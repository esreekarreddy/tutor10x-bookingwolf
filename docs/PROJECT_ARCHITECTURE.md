# BookingWolf Project Technical Overview

## 1. Executive Summary

**BookingWolf** is a "Content Intelligence" system designed to automate the analysis, strategy, and creation of travel content. Its core value proposition is saving travelers 10-40% by bypassing booking platforms. The technical system uses a sophisticated **Multi-Agent AI Pipeline** to observe high-performing social media content and scientifically reverse-engineer it for the BookingWolf brand.

## 2. Technology Stack & Framework

### Core Framework

- **Next.js 15.5.9**: The latest React framework, handling both the frontend UI and the server-side API routes for the agents.
- **React 19**: Utilizing the newest React features (likely Server Components and Actions) for high performance.
- **TypeScript 5.6**: Enforcing strict type safety across the entire agent pipeline (inputs, outputs, and intermediate states).

### Styling & UI

- **Tailwind CSS 3.4**: Utility-first CSS for styling.
- **Lucide React**: Icon library.
- **Class Variance Authority (CVA) & clsx**: For managing dynamic component styles.

### AI & Data Infrastructure

- **Custom AI Client**: Unlike standard Next.js AI apps, this project **does NOT use the Vercel AI SDK** (`ai` package) at runtime, despite it being listed in dependencies.
- **Direct Ollama Integration**: `src/lib/ai-provider.ts` implements a custom, lightweight text-generation client using native `fetch` to communicate with `https://api.ollama.com`.
  - _Why?_ This provides full control over the JSON parsing and error handling without the overhead of streaming abstractions.
- **Data Source**: The system currently ingests data from a static dataset located at `data/sample-posts/posts.json` (verified via `src/app/api/posts/route.ts`), simulating a live feed for the hackathon context.

---

## 3. Agent Architecture: The "Pipeline" System

Unlike chaotic "agent swarms" that talk to each other randomly, this project uses a specific **Linear Functional Pipeline** pattern (defined in `src/lib/pipeline.ts`). Agents are specialized functions that strictly transform data from one state to another in parallel batches.

### The 5 Core Agents

All agents are defined in `src/lib/agents.ts` and share a common "BookingWolf Knowledge Base".

#### 1. AnalyzerAgent (`runAnalyzerAgent`)

- **Role**: The Observer.
- **Input**: Raw `SourcePost` (from `posts.json`).
- **Task**: Dissects a post into structured data: hook type, emotional drivers, narrative structure, and BookingWolf relevance.
- **Output**: `PostAnalysis` JSON.
- **Tech Detail**: Uses `cloudModels.primary` (Gemini 3 Flash). Run in parallel batches of 5 (defined in `src/lib/pipeline.ts`).

#### 2. PatternAgent (`runPatternAgent`)

- **Role**: The Scientist.
- **Input**: Array of `PostAnalysis` objects (Aggregated data).
- **Task**: Identifies recurring formulas across multiple successful posts (min. frequency: 2).
- **Output**: `PatternExtractionResult` JSON containing reusable "Templates".
- **Tech Detail**: Uses `cloudModels.reasoning` (GPT-OSS 20B).

#### 3. ScorerAgent (`runScorerAgent`)

- **Role**: The Strategist.
- **Input**: A `Pattern`.
- **Task**: Scores the opportunity on a 100-point rubric.
- **Output**: `ScoringResult` JSON.
- **Tech Detail**: Threshold is configurable (default 65). If no patterns pass, it auto-retries with a lower threshold (50).

#### 4. GeneratorAgent (`runGeneratorAgent`)

- **Role**: The Creative.
- **Input**: A validated `Pattern` + Configuration.
- **Task**: Generates a _new_, original Content Brief. It applies the pattern's formula but injects BookingWolf's value prop.
- **Output**: `PostBrief` JSON.
- **Tech Detail**: Configured to generate max 5 briefs per run to manage costs.

#### 5. SafetyGateAgent (`runSafetyGateAgent`)

- **Role**: The Compliance Officer.
- **Input**: Generated `PostBrief` + Original `SourcePattern`.
- **Task**: Checks for originality (80% linguistic diff), brand safety, and compliance with 18 specific refusal rules.
- **Output**: `SafetyGateResult` JSON.
- **Tech Detail**: Can return `escalate` status if it detects edge cases.

---

## 4. Detailed Data Flow (How it works)

1.  **Ingestion**: `src/lib/pipeline.ts` loads raw posts from `data/sample-posts/posts.json`.
2.  **Analysis Phase**: `analyzePostsInParallel` processes posts in batches of 5.
3.  **Pattern Recognition**: `runPatternAgent` aggregates all analyses.
4.  **Strategy & Creation**: `scorePatternsInParallel` -> `generateBriefsInParallel`.
5.  **Output**: Results are stored in `localstorage` on the client (via `src/app/page.tsx`) for persistence across reloads.

## 5. Technical Integrity & "The Glue"

### Type Safety

The system uses **TypeScript Interfaces** (`types/content-intelligence`) to rigidly define the Input/Output of every agent.

### Security & Rate Limiting (`src/lib/security.ts`)

- **IP-Based Rate Limiting**: Limit of 5 pipeline runs per minute per IP to prevent abuse/cost overruns.
- **Input Sanitization**: `sanitizeInput` function recursively cleans all incoming JSON to prevent XSS-like injection attacks, stripping `<script>` tags.
- **Headers**: Standard security headers (X-Frame-Options, X-Content-Type-Options) are applied to all API responses.

### Prompt Engineering Integrity

- **Context Injection**: Every agent uses `BOOKINGWOLF_CONTEXT` (mission, refusal rules, brand voice).
- **System Personas**: Each agent has a distinct "Job Description".
- **JSON Enforcement**: `ollamaChatJSON` in `ai-provider.ts` captures the raw string and rigorously regex-matches the JSON block.

---

## 6. Architectural FAQ

### Q: What Framework is used?

**A:** The project is built on **Next.js 15.5.9** (the latest React framework) using **React 19** and **TypeScript**. It is NOT a standard "Python AI script" but a full-stack web application that runs 5 intelligent agents on the server side.

### Q: Are we using LangChain or LangGraph?

**A: NO.** We use a **Native Functional Pipeline**.

#### The Difference Explained:

| Feature         | LangChain / LangGraph                                                     | Our "Bare Metal" Approach                                                        |
| :-------------- | :------------------------------------------------------------------------ | :------------------------------------------------------------------------------- |
| **What it is**  | A massive "helper library" that wraps LLM calls in layers of abstraction. | Pure TypeScript functions calling the API directly.                              |
| **Data Flow**   | Hidden inside "Chains" and "Graphs". Hard to see the raw input/output.    | Visible in plain sight. `Function A` returns data, `Function B` takes it.        |
| **Prompting**   | prompts are often hidden in library defaults or complex templates.        | Prompts are constant strings at the top of the file (`src/lib/agents.ts`).       |
| **Debugging**   | "Abstraction Hell". If it breaks, you dig through their library code.     | "What you see is what you get". If it breaks, it's just a variable in your code. |
| **Type Safety** | Loose. Often relies on "Strings" passing between agents.                  | **Strict.** We use Zod & TypeScript interfaces for valid JSON everywhere.        |

**In short:** LangChain is great for prototyping quickly. But for a production system where you need to know _exactly_ what the AI is doing and _why_ it failed, "Bare Metal" code is superior. We traded "magic" for **control**.

### Q: Is this "Agentic AI"?

**A: YES.**

- **Definition**: Agentic AI differs from a simple Chatbot because it **acts autonomously** to achieve a multi-step goal.
- **Evidence**:
  1.  **Multi-Step Reasoning**: The system doesn't just "summarize a post". It observes -> hypothesizes (Pattern Agent) -> strategies (Scorer) -> creates (Generator) -> critiques (Safety Gate).
  2.  **Tool Use/Flow**: It automates a workflow that would normally take a human 4 hours, handling inputs and outputs programmatically.
  3.  **Self-Correction**: The Scorer Agent can reject a bad idea before it wastes tokens generating it.

### Q: What are the files in `.antigravity/skills`?

**A:** Those are **Developer Documentation** files for the IDE AI (the assistant you are talking to right now). They are NOT used by the running application. They simply describe _how_ we built the agents so the AI assistant can help maintain them.

### Q: How would this look in "Real Life" (No Mock Data)?

**A: The Brain stays the same, only the Eyes change.**

- **The Change**: Instead of reading `posts.json`, we would simply swap **Step 1 (Ingestion)** to call the **Instagram Graph API** or a service like **Apify**.
- **The Constant**: The agents (Analyzer, Pattern, Scorer) don't care where the text comes from. They would still perform the same high-level reasoning on live data. The "Agentic" nature is in the **processing**, not the data source.

### Q: How is this different from n8n or Zapier?

**A: Reasoning vs. Routing.**

| Feature           | n8n / Zapier                                     | Agentic AI (This Project)                                                                                        |
| :---------------- | :----------------------------------------------- | :--------------------------------------------------------------------------------------------------------------- |
| **Core Function** | **Automation**. "If X happens, do Y."            | **Cognition**. "Here is a goal, figure out Y."                                                                   |
| **Logic**         | Deterministic (A always leads to B).             | Probabilistic (It judges quality, creative fit, and safety).                                                     |
| **Example**       | "When a post arrives, save it to a spreadsheet." | "When a post arrives, **read it**, **understand** why it's funny, and **write** a better version for our brand." |
| **Intelligence**  | None. It just moves data.                        | High. It "thinks" about the content.                                                                             |

**Summary**: Zapier is a **Mail Carrier** (moves letters). This system is a **Marketing Team** (reads letters, writes strategy, drafts replies).
