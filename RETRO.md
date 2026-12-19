# Project Retrospective

## What was the hardest part, and how did you handle it?

The trickiest part was making the cost calculations and AI-assisted workload input reliable. Different LLM providers use different pricing structures, and Gemini sometimes timed out or returned incomplete JSON. I handled this by keeping the pricing data and calculation logic organized, validating the AI response before using it, and adjusting the output and parsing settings when problems came up.

## What would you do differently with more time?

I would start testing with realistic workloads much earlier and add more automated tests as each feature was built. I would also speak to people who actually use or pay for LLM APIs sooner, so their feedback could shape the features and help me check whether the estimated savings are useful in practice.

## Which AI tools did you use, and for what?

I used Claude mainly as a coding assistant. It helped with a large part of the implementation, writing and refining code, setting up components, and investigating errors. I also integrated Gemini for the feature that turns a plain-English workload description into structured input. I used the AI tools to speed up development, not as a replacement for testing the application.

## What did you check yourself rather than trusting the AI?

I personally configured the Supabase and Vercel environment variables and checked the application and database behaviour. I also reviewed the cost-calculation results, checked that the AI-generated JSON was valid before it was used, and tested important flows such as saving and sharing reports. I treated AI-generated code and suggestions as a starting point and checked the result in the running application.

## Final reflection

This project showed me that AI can make development faster, especially when setting up features or working through errors, but it does not guarantee that the result is correct. I learned to break problems into smaller steps, verify important outputs, and leave time for testing instead of relying only on code that appears to work.

---

**Before submitting:** Adjust any details that do not exactly reflect your work. Add customer feedback only after speaking with real users; do not present planned interviews or hypothetical comments as completed research.
