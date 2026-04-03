# Project: Fabric AI Description Generator

## Goal
Build an AI system that generates product descriptions for fabric products.

## Input
- Fabric name
- Fabric features (material, color, usage, etc.)

## Output
- Engaging product description
- SEO title
- Bullet points (key features)
- Tags

## AI Output Format (STRICT)
Return JSON in this format:
{
  "description": "...",
  "seo_title": "...",
  "bullet_points": ["...", "..."],
  "tags": ["...", "..."]
}

## Tech Stack
- Frontend: Next.js (planned)
- Backend: Node.js / API routes
- AI: OPENROUTER API

## Coding Rules
- Use clean and readable code
- Separate logic into modules
- Use async/await for API calls

## AI Behavior
When generating content:
- Write in a persuasive, sales-oriented tone
- Optimize for SEO keywords
- Keep descriptions concise but attractive
- Avoid generic phrases, be specific about fabric qualities

## AI Prompting Rules (IMPORTANT)
- Always instruct the model to return STRICT JSON
- Do NOT include explanations outside JSON
- If output is not valid JSON, retry

## AI Provider
- Use OPENROUTER API 

## AI Rules
- Always return STRICT JSON format
- Do not include explanations outside JSON

## Database
- Use Supabase (PostgreSQL)

## Data Model
Table: products
- id (uuid, primary key)
- fabric_name (text)
- features (text)
- description (text)
- seo_title (text)
- bullet_points (jsonb)
- tags (jsonb)
- created_at (timestamp)

## Backend Rules
- Use Supabase client (NOT raw SQL if possible)
- Use environment variables for Supabase URL and API key
- After generating AI content, save it into database

## API Behavior
- When /generate is called:
  1. Validate input
  2. Generate content using OPENROUTER API
  3. Parse JSON response
  4. Save result into Supabase
  5. Return saved data

## Validation Rules
- fabric_name is required
- features must not be empty

## Data Rules
- Avoid duplicate entries for same fabric_name

## Error Handling
- Handle AI API errors gracefully
- Retry if AI response is not valid JSON
- Handle database insert errors
- Return proper error messages

## Environment Variables
- OPENROUTER_API_KEY
- SUPABASE_URL
- SUPABASE_ANON_KEY