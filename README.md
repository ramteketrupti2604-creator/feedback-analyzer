📊 Feedback Analyzer System (AI + KPI Evaluation Engine)

🚀 Overview
This project is an AI-powered Feedback Analyzer that evaluates employee performance based on structured transcripts.
It converts unstructured feedback into a strict JSON-based evaluation including score, KPIs, evidence, gaps, and follow-up questions.

🧠 Problem Statement
Unstructured workplace feedback is difficult to evaluate consistently.
This system solves it by:
#Standardizing evaluation using AI
#Preventing hallucinated or invalid outputs
#Structuring insights into KPIs and performance metrics

⚙️ Tech Stack
#Node.js
#Express.js
#JavaScript
#Ollama (phi3 model)
#REST API

🏗️ System Architecture
User Input → API (/analyze) → LLM (phi3) → JSON Parser → Sanitizer → Final Structured Output

🧩 Key Features
#Strict JSON enforcement prompt system
#AI hallucination control using sanitizer
#KPI mapping system (Quality, TAT, NPS, etc.)
#Evidence-based evaluation
#Gap analysis & follow-up questions
#Retry mechanism for invalid AI outputs

🛡️ Hallucination Control Strategy
1.Strict prompt constraints
2.JSON extraction using regex
3.Sanitizer function for validation
4.Auto-fix invalid fields
5.Fallback response system

📊 Output Structure
#Score (1–10)
#Evidence (structured observations)
#KPI Mapping
#Gap Analysis
#Follow-up Questions

📂 How to Run
npm install
node server.js

Server runs on:
http://localhost:3000/

📌 Example Input
“She created an order tracker and SOP but it is not used. 14% rejection in line 3.”

📌 Example Output
Structured JSON with:
#Score
#KPI impact
#Evidence mapping
#Gaps
#Recommendations

👩‍💻 Author
Trupti Ramteke
