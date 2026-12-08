# SkillScope — AI-Powered Job Description Skill Analyzer

SkillScope is a Next.js web application that turns job descriptions into structured, actionable skill insights. It helps job seekers, career changers, students, professionals, and recruiters understand the requirements behind a role, compare them with a resume, and plan practical next steps.

## What the project includes

- Landing page for the SkillScope product with responsive navigation, hero section, feature overview, insights, benefits, workflow, FAQ, and calls to action.
- Interactive job analyzer modal for analyzing pasted job descriptions or supported job-posting URLs.
- Skill extraction across technical skills, tools and technologies, soft skills, qualifications, core competencies, and related categories.
- Skill importance classification into **Core**, **Important**, and **Bonus** requirements.
- Language detection for multilingual job descriptions.
- Resume comparison with matched skills, missing skills, additional skills, compatibility score, and grade.
- Learning recommendations based on missing skills and their importance.
- Resume optimization suggestions for tailoring applications to a specific role.
- Interview-question generation using behavioral, technical, and situational templates.
- Built-in skill database with aliases, categories, weights, and learning-resource metadata.
- Optional Supabase integration for fetching job-posting text from supported domains.
- Supabase database migration for storing analyses.
- Reusable shadcn/Radix-style UI primitives and Tailwind CSS utilities.
- Netlify configuration for deployment.

## Technology stack

- **Framework:** Next.js 13.5.1 with React 18 and TypeScript
- **Styling:** Tailwind CSS, custom CSS, `tailwindcss-animate`
- **UI:** Radix UI primitives, Lucide React icons, reusable components under `components/ui`
- **Forms and validation:** React Hook Form and Zod-compatible tooling
- **Data visualization:** Recharts
- **Backend integration:** Supabase JavaScript client and Supabase Edge Functions
- **Deployment:** Netlify-compatible Next.js configuration

## Project structure

```text
.
├── app/
│   ├── globals.css                 # Global styles and visual system
│   ├── layout.tsx                  # Root layout and metadata
│   └── page.tsx                    # Main SkillScope landing page
├── components/
│   ├── analyzer-modal.tsx          # Interactive analyzer experience
│   └── ui/                         # Reusable Radix/shadcn-style primitives
├── hooks/
│   └── use-toast.ts                # Toast state hook
├── lib/
│   ├── analyzer.ts                 # Analysis, resume matching, recommendations,
│   │                                # optimization, and interview-question logic
│   ├── skill-database.ts            # Skill catalog and aliases
│   ├── supabase.ts                  # Supabase client setup
│   └── utils.ts                     # Shared utility helpers
├── supabase/
│   ├── config.toml                 # Supabase local configuration
│   ├── functions/
│   │   └── fetch-job-posting/      # URL fetch and HTML-to-text Edge Function
│   └── migrations/
│       └── 20260901071502_create_analyses_table.sql
├── .bolt/                          # Bolt project metadata and prompt files
├── components.json                 # UI component configuration
├── netlify.toml                    # Netlify deployment configuration
├── next.config.js                  # Next.js configuration
├── package.json                    # Scripts and dependencies
├── package-lock.json               # Locked dependency versions
├── postcss.config.js               # PostCSS configuration
├── tailwind.config.ts              # Tailwind theme configuration
├── tsconfig.json                   # TypeScript configuration
├── .env.example                    # Required environment variable names
└── README.md                       # Project documentation
```

## Getting started

### Prerequisites

- Node.js 18 or newer
- npm
- A Supabase project if URL-based job fetching or analysis persistence is enabled

### Installation

```bash
npm install
cp .env.example .env
```

Fill in the Supabase values in `.env` when using Supabase-backed features. Never commit `.env` or any file containing real credentials.

### Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in a browser.

### Available scripts

```bash
npm run dev        # Start the local development server
npm run build      # Create a production build
npm run start      # Serve the production build
npm run lint       # Run the Next.js lint command
npm run typecheck  # Check TypeScript without emitting files
```

## Environment variables

The application expects the following public Supabase configuration values when Supabase features are used:

```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

These are client-side Supabase values, but they should still be supplied through local or deployment environment configuration rather than committed to the repository.

## Supabase components

### `fetch-job-posting` Edge Function

The `supabase/functions/fetch-job-posting/index.ts` function:

1. Accepts a job-posting URL.
2. Restricts requests to a curated list of job and professional-network domains.
3. Fetches the page with a descriptive user agent.
4. Removes scripts, styles, and HTML tags.
5. Decodes common HTML entities.
6. Extracts a page title and limits returned text to 12,000 characters.
7. Returns clear error responses for unsupported domains, failed requests, or pages with insufficient text.

### Database migration

The migration in `supabase/migrations/20260901071502_create_analyses_table.sql` creates the storage required for analysis records. Apply it through the Supabase CLI or SQL editor according to your deployment workflow.

## Analysis flow

1. A user opens the analyzer from the landing page.
2. The job description is pasted or loaded from a supported URL.
3. `analyzeJobDescription` identifies known skills, aliases, categories, mentions, evidence, language, and estimated seniority.
4. The result is displayed as structured categories and importance levels.
5. A resume can be compared with `compareResume` to calculate matched, missing, and additional skills.
6. `getLearningRecommendations` and `getResumeOptimizations` turn the comparison into next steps.
7. `generateInterviewQuestions` produces role-relevant preparation prompts.

## Deployment

The repository includes `netlify.toml` for Netlify deployments. Configure the required environment variables in the hosting provider before deploying. For Supabase Edge Functions, deploy the function using the Supabase CLI and apply the database migration to the target project.

## Security and privacy notes

- Local `.env` files are ignored by Git and are not part of this repository.
- Do not commit Supabase credentials, service-role keys, API keys, or other secrets.
- The job-posting fetch function uses an allowlist to limit URL fetching to supported domains.
- SkillScope provides analysis and preparation guidance; it does not make hiring decisions or guarantee interviews.

## License

No license has been specified yet. Add a license file before distributing the project publicly or accepting external contributions.
