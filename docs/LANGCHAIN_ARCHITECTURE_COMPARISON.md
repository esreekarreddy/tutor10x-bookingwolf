# Architecture Comparison: Native vs. LangChain vs. LangGraph

This document illustrates how the **BookingWolf** architecture would differ if likely built with popular frameworks.

## 1. The Core Philosophy Difference

| Methodology      | **Current (Native)**       | **LangChain**                       | **LangGraph**                 |
| :--------------- | :------------------------- | :---------------------------------- | :---------------------------- |
| **Mental Model** | Programming (Functions)    | Pipelines (Chains)                  | State Machines (Graphs)       |
| **Data Passing** | `const data = func(input)` | `chain.invoke(input)`               | `state['key']` (Global State) |
| **Control Flow** | `if`, `for`, `try/catch`   | `RunnableBranch`, `RouterChain`     | Conditional Edges             |
| **Visibility**   | 100% visible (Glass Box)   | Hidden behind `.pipe()` (Black Box) | Hidden in Graph definition    |

---

## 2. Code Comparison: "Analyzer Agent"

How the code looks to the developer.

### Option A: Current Native Approach (What we have)

_Simple, readable TypeScript. You know exactly what `payload` is sent._

```typescript
// src/lib/agents.ts
export async function runAnalyzerAgent(
  post: SourcePost,
): Promise<PostAnalysis> {
  // 1. We construct the prompt ourselves. Zero magic.
  const prompt = `Analyze this post: ${post.caption}...`;

  // 2. We call the model directly.
  return ollamaChatJSON({
    model: "gemini-3-flash",
    messages: [{ role: "user", content: prompt }],
  });
}
```

### Option B: The LangChain Approach

_Heavier abstraction. The "Chain" hides the actual prompt and call._

```typescript
// HYPOTHETICAL LangChain Code
import { PromptTemplate } from "langchain/prompts";
import { ChatOllama } from "langchain/chat_models/ollama";
import { JsonOutputFunctionsParser } from "langchain/output_parsers";

// 1. Define specific "Runnables"
const model = new ChatOllama({ model: "gemini-3-flash" });
const parser = new JsonOutputFunctionsParser();
const prompt = PromptTemplate.fromTemplate("Analyze this post: {caption}...");

// 2. Create a "Chain" using pipe syntax
const chain = prompt.pipe(model).pipe(parser);

// 3. Invoke it (Magic happens inside)
const result = await chain.invoke({ caption: post.caption });
```

- **Critique**: If `chain.invoke` fails, the stack trace points effectively to "LangChain Internal Error", not your prompt.

---

## 3. Code Comparison: The "Pipeline" (Control Flow)

How we connect the agents together.

### Option A: Current Native Approach

_Standard JavaScript control flow. Loops look like loops._

```typescript
// src/lib/pipeline.ts (Current)
async function runPipeline() {
  // 1. Simple Array Map
  const analyses = await Promise.all(posts.map(runAnalyzerAgent));

  // 2. Explicit Function Call
  const patterns = await runPatternAgent(analyses);

  // 3. Standard 'If' statement logic
  if (patterns.length > 0) {
    await runGeneratorAgent(patterns);
  }
}
```

### Option C: The LangGraph Approach

_Defining a "Graph" topology. Use for very complex cycles, but overkill for linear pipelines._

```typescript
// HYPOTHETICAL LangGraph Code
import { StateGraph, END } from "@langchain/langgraph";

// 1. Define a "Global State" object
const graphState = {
  posts: [],
  analyses: [],
  patterns: [],
};

// 2. Define the Graph Topology
const workflow = new StateGraph({ channels: graphState })
  .addNode("analyzer", analyzerNode)
  .addNode("pattern_maker", patternNode)
  .addEdge("analyzer", "pattern_maker") // Connect them
  .addConditionalEdges("pattern_maker", (state) => {
    // Special 'Graph' logic for if/else
    return state.patterns.length > 0 ? "generator" : END;
  });

// 3. Compile the graph
const app = workflow.compile();

// 4. Run it
await app.invoke({ posts: rawPosts });
```

- **Critique**: You stop writing code and start "Configuring a Topology". It's powerful for agents that loop forever, but harder to read for a simple A->B->C process.

---

## 4. Why we chose Native (Summary)

1.  **Debuggability**: In the Native approach, if the AI output is bad, you can `console.log(prompt)` right before the call. In LangChain, getting the "final formatted prompt" often requires digging into internal class methods.
2.  **Stability**: AI libraries change weekly. `fetch()` and `JSON.parse()` have not changed in 10 years. Our code is "Future Proof" by being boring.
3.  **Performance**: We don't load 20MB of LangChain dependencies. We just send text to an API.

**Conclusion**: We built a **Production System**, not a **Prototype**. Native code is harder to write initially (you have to handle your own errors), but much easier to maintain long-term.
