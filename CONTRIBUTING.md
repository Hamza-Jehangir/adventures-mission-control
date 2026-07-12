# Contributing

## Workflow

1. Pull the latest code.
2. Create a feature branch.
3. Make focused changes.
4. Run validation before pushing:

```bash
npm run build
npm run lint
```

5. Open a pull request with a clear summary and test notes.

## Code Standards

- Keep role logic aligned to the 4-tier model:
  - `super_admin`
  - `admin`
  - `team_member`
  - `management_trainee`
- Do not reintroduce obsolete role strings.
- Keep Supabase table access behind service helpers in `src/services/backendData.ts`.
- Keep `.env.local` and all secrets out of Git.
- Prefer small, reviewable changes over broad rewrites.

## Pull Request Checklist

- Build passes.
- No secrets are committed.
- Supabase schema changes are documented.
- New environment variables are added to `.env.example`.
- Auth, RLS, and role implications are noted.
- Screenshots or test notes are included for UI changes.
