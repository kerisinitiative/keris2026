# Summary

<!-- Briefly describe what changed and why. -->

## Release & Safety Checklist

- [ ] Tested locally with `npm run dev` and `npm run build` (no errors)
- [ ] Confirmed `.env` and secret keys are **not** included in this PR
- [ ] Checked the GitHub Actions `build` check is green
- [ ] Checked the Vercel Preview URL (`keris2026-*-kerismy.vercel.app`) works as expected (read-only — preview shares live Supabase DB)
- [ ] **Database changes (if any):** Applied only incremental SQL (`ALTER` / `CREATE POLICY`) to production Supabase — **never** ran `DROP TABLE` from `supabase/schema.sql`
