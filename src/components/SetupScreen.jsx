// src/components/SetupScreen.jsx
// ----------------------------------------------------------------------------
// Friendly onboarding screen shown when Supabase env vars are not configured.
// ----------------------------------------------------------------------------
import { Database, Terminal, ExternalLink } from 'lucide-react';
import { ROOM_NAME } from '../lib/supabaseClient';

export default function SetupScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 grain">
      <div className="max-w-2xl w-full relative z-[2]">
        <div className="card p-8 md:p-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-ink-900 flex items-center justify-center">
              <Database className="text-brass-400" size={22} />
            </div>
            <div>
              <h1 className="font-display text-2xl font-semibold text-ink-900">
                Welcome
              </h1>
              <p className="text-sm text-ink-500">
                {ROOM_NAME} · setup
              </p>
            </div>
          </div>

          <p className="text-ink-700 leading-relaxed mb-6">
            This app needs a Supabase project to store bookings. Follow these
            three steps and you&rsquo;ll be running in a couple of minutes.
          </p>

          <ol className="space-y-5 mb-8">
            <Step n={1} title="Create a Supabase project">
              Sign up at{' '}
              <a
                href="https://supabase.com"
                target="_blank"
                rel="noreferrer"
                className="underline decoration-brass-500 underline-offset-2 hover:text-brass-600 inline-flex items-center gap-1"
              >
                supabase.com <ExternalLink size={12} />
              </a>{' '}
              and create a new project (free tier is enough).
            </Step>
            <Step n={2} title="Run the SQL schema">
              In the Supabase dashboard, open <em>SQL Editor</em> and paste the
              contents of{' '}
              <code className="font-mono text-xs bg-ink-100 px-1.5 py-0.5 rounded">
                supabase/schema.sql
              </code>
              . Click Run.
            </Step>
            <Step n={3} title="Add your credentials">
              Create a file named{' '}
              <code className="font-mono text-xs bg-ink-100 px-1.5 py-0.5 rounded">
                .env.local
              </code>{' '}
              in the project root with:
              <pre className="mt-3 bg-ink-900 text-cream-100 text-xs p-4 rounded-lg overflow-x-auto font-mono">
{`VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR-ANON-KEY`}
              </pre>
              <p className="text-xs text-ink-500 mt-2">
                Find these in <em>Project Settings → API</em>. Email and other
                optional features are described in UPGRADE.md.
              </p>
            </Step>
          </ol>

          <div className="bg-ink-50 border border-ink-100 rounded-lg p-4 flex gap-3">
            <Terminal size={18} className="text-brass-600 shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-ink-800 mb-1">
                Then restart the dev server:
              </p>
              <code className="font-mono text-xs text-ink-700">npm run dev</code>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Step({ n, title, children }) {
  return (
    <li className="flex gap-4">
      <div className="shrink-0 w-7 h-7 rounded-full bg-brass-500 text-ink-900 flex items-center justify-center font-display font-semibold text-sm">
        {n}
      </div>
      <div className="flex-1">
        <h3 className="font-display font-semibold text-ink-900 mb-1">{title}</h3>
        <div className="text-sm text-ink-600 leading-relaxed">{children}</div>
      </div>
    </li>
  );
}
