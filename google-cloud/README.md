# NESAKA CBT PRO — Google Cloud migration foundation
This directory is an isolated backend connectivity prototype, not an exam application and not production-ready. Do not deploy the inherited root index.html against live student data as a Google Cloud edition: it still calls Supabase.
 
## Provisioning prerequisites
- User-owned Google Cloud project with billing enabled and explicit approval of the estimated recurring cost.
- Cloud SQL for PostgreSQL and Cloud Run in the same supported region (Jakarta preferred; verify availability).
- Dedicated Cloud Run service account with Cloud SQL Client permission and narrowly scoped Secret Manager access.
- Attach Cloud SQL instance using Cloud Run Cloud SQL connections. PGHOST=/cloudsql/PROJECT:REGION:INSTANCE, PGDATABASE and PGUSER are configuration, PGPASSWORD from Secret Manager. Never commit credentials.
- Use a dedicated least-privilege PostgreSQL role. Keep public database access disabled where supported by the chosen network configuration.
- Initially require IAM authentication on Cloud Run. This prototype exposes only /healthz and /readyz; no student data.
- Build from this directory, not repository root. Before production pin image digest and generate and commit dependency lockfile; Dockerfile currently uses npm install for initial development.
- Starting pool limit 5 per instance; choose Cloud Run max instances and Cloud SQL connection budget together. Benchmark before scaling.

## Migration gates
1. Export schema and review Supabase-specific auth.uid(), auth.jwt(), role grants, extensions, triggers, RPC functions and storage dependencies. Never copy auth secrets or real student records into a test database.
2. Implement server-side admin and proctor authentication and session authorization, participant token login, question snapshot, durable saves, server deadlines, guard events, submission receipts, scoring, and monitoring. Use parameterized SQL and transactions. Replace existing Supabase API calls.
3. Test with synthetic participant records, 1050 and 1500 concurrent participants; verify reconnect, retry/idempotency, expiry, access control, answer integrity and restore from backups.
4. Only after passing, plan encrypted data migration, reconciliation, cutover and rollback with school authorization.
5. Keep original production website unchanged until acceptance.
 
No cloud instance has been created by this commit. Actual compute sizing and prices must be verified in Google Cloud Console.
