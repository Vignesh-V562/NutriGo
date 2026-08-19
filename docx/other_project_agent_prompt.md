# 🤖 AI Agent Code-Base Audit & Resume Generator Prompt

Copy and paste the prompt block below into another AI coding assistant or workspace agent (like Claude, ChatGPT, or another workspace copilot). It instructs the agent to audit your other repository and write the exact same style of professional resume bullet points.

---

### 📋 Copy-Paste Prompt:

```markdown
You are an expert Senior Staff Software Engineer and Technical Recruiter. Your task is to perform a deep codebase audit of my project and generate a professional, high-impact, and ATS-optimized resume entry.

Please scan my codebase to identify:
1. The Core Architecture & Frameworks used.
2. High-value engineering choices (e.g., Caching, Database Indexing/Geospatial queries, Queues/Background Workers, concurrency handling, transactions, custom Middleware, and state machines).
3. Security practices (e.g., cryptographic verification, role-based checks, rate limiting, and sanitization).
4. Complex third-party integrations (payments, map features, media assets APIs).
5. Development practices (Docker configurations, Test configurations, and CI/CD pipelines).

Once your analysis is complete, generate a resume rewrite document structured EXACTLY like this:

### 1. ATS-OPTIMIZED PROJECT BULLETS
Write 5-7 highly technical, impact-driven bullet points for this project. Focus on concrete engineering actions. Start each bullet point with a strong action verb (e.g., Engineered, Optimized, Containerized, Secured) and explain the system-design rationale. Do not write generic CRUD bullets.

### 2. TECH STACK KEYWORDS (For Resume Skills Section)
Group the identified languages, backend libraries, database technologies, testing frameworks, and developer tools into clean, comma-separated lists.

### 3. INTERVIEW TALKING POINTS CHEAT SHEET (Situation-Action-Result)
Provide 3 specific system-design scenario narratives based on my codebase that I can practice speaking out loud during hiring interviews. Structure each scenario as:
- **Situation**: The technical challenge or scaling/security problem in this feature.
- **Action**: How I programmatically resolved it in the codebase.
- **Result**: The performance, security, or consistency benefit achieved.

Begin your scan now. Look at package.json/requirements.txt/gemfiles, directory structure, schemas/models, middleware, and controllers to gather details.
```
