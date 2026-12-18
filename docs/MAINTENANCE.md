# MAINTENANCE.md

## 1. Service levels

| Item | Target |
|---|---|
| Public read API availability | 99.5 percent monthly |
| Alert approval to delivery start | under 5 minutes for 95 percent |
| Report to staff queue | under 1 minute |
| Feed freshness | Each source within 2x its cadence, else flagged |
| Restore time (RTO) | 4 hours |
| Data loss window (RPO) | 24 hours for database, raw feeds can be replayed |

Tighten RPO later with provider point-in-time recovery if available on your plan.

## 2. Monitoring

Metrics to watch:
- API latency (p50, p95), error rate, WebSocket connections and reconnect rate.
- Queue depth and job age per queue (ingest, ai, alerts).
- Feed freshness per source and consecutive failures.
- SMS: sent, delivered, failed, spend vs daily cap, provider status.
- AI: calls, cost, invalid output rate, review rate.
- Database: connections, slow queries, disk use.
- Redis memory. Neo4j size.
- Mapbox map loads against free tier.

Alerts go to the on-call person by WhatsApp or SMS and email. Page only on these:
- API down or error rate above 5 percent for 5 minutes.
- Alert fan-out stuck or failing.
- Database or Redis unavailable.
- SMS spend at 80 percent of daily cap.
- Auth abuse spike.

Everything else goes to a daily digest.

## 3. Backups

| Data | Method | Frequency | Retention |
|---|---|---|---|
| PostgreSQL | Provider backup if available plus logical `pg_dump` to R2 | Nightly | 30 daily, 12 monthly |
| Neo4j | Provider snapshots, plus rebuild from Postgres | Daily | 7 days |
| R2 media | Versioning and a second bucket copy of originals | Continuous and weekly | 90 days of versions |
| Config and secrets | Documented list, secrets in a password manager | On change | n/a |

Encrypt backups. Restrict access. Test restores:
- Monthly: restore latest dump to a scratch database and run integrity checks.
- Quarterly: full drill, restore to a fresh Railway project, point staging at it, time it.

## 4. Routine schedule

| Cadence | Task |
|---|---|
| Daily | Check digest, SMS spend, feed freshness, review queue age |
| Weekly | Merge dependency updates, review error trends, check Mapbox and API quotas |
| Monthly | Patch releases, restore test, rotate any short-lived credentials, review access list |
| Quarterly | Full restore drill, rotate secrets, review thresholds against actual events, review AI accuracy sample |
| Yearly | Security review, refresh WorldPop and boundaries, legal and privacy review, renew domains |

## 5. Release process

- Small releases, at least weekly. Tag every production release.
- Pre-release: backup, staging smoke test, migration dry run.
- Post-release: watch dashboards for 30 minutes.
- Feature flags for AI tasks, new channels and new sources.
- Changelog kept in the repo. API deprecations announced 6 months before removal.

## 6. Incident severity

| Level | Example | Response |
|---|---|---|
| S1 | Wrong alert sent, data breach, platform down during active disaster | Immediate. Stop sends, notify partners, write postmortem |
| S2 | A major feed down, SMS provider down, queue stuck | Within 1 hour |
| S3 | Minor bug, slow page | Next working day |

Every S1 and S2 gets a short postmortem: timeline, cause, fix, prevention. No blame.

## 7. Runbooks

### Feed failing
1. Check source status and the adapter error in Sentry.
2. Confirm raw payload format changed or the API is down.
3. UI shows "last updated" for that source. Do not hide the failure.
4. Fix the adapter, replay stored raw payloads, confirm no duplicates.

### SMS provider down
1. Switch to the secondary provider with the feature flag.
2. Re-queue failed deliveries (unique key prevents duplicates).
3. Notify the on-call and, for critical alerts, use WhatsApp and web push as backup.

### Wrong or harmful alert sent
1. Freeze all sends (kill switch).
2. Send a correction through the same channels and areas, approved by two approvers.
3. Mark the alert corrected in the UI and record in the audit log.
4. Postmortem within 48 hours. Review templates and approval rules.

### AI outage or bad output
1. Turn off the affected AI feature flag.
2. Reports continue to the manual review queue.
3. Review recent `ai_runs` for bad outputs. Fix prompt version and re-enable.

### Database problem
1. Check connection limits, slow queries and disk.
2. If corruption or loss: put the app in read-only mode, restore from the last good backup, replay raw feeds since backup, rebuild Neo4j.

### Redis down
1. Realtime and rate limits degrade. API falls back to polling responses.
2. Restore Redis. Workers resume from the database state. Re-enqueue stuck jobs.

### Mapbox quota or token issue
1. Check usage and token restrictions.
2. Rotate token, redeploy web, reduce map initializations. Consider MapLibre as a fallback.

### Suspected breach
1. Rotate all secrets and tokens, revoke sessions and API keys.
2. Review audit log and access logs, preserve evidence.
3. Notify affected users and the regulator where the law requires, after legal advice.

## 8. Data quality upkeep

- Weekly review of rejected and duplicate reports to tune matching.
- Monthly check that blast radii and exposure estimates look sane against known events.
- Close stale disasters (no update for a set period) with a status review.
- Corrections to published figures are new rows with a visible note, never silent edits.

## 9. Cost control

- Daily SMS budget cap and per-alert recipient limit with approver confirmation above the limit.
- AI spend cap per day and per task, with alerts at 80 percent.
- Cache forecast and tile requests.
- Monthly cost review against the budget in BUSINESS_PROPOSAL.md.

## 10. Documentation and handover

- Keep these md files current. Update them in the same pull request as the change.
- Keep a short on-call guide: where dashboards are, how to freeze alerts, who to call.
- Record every manual production change in the audit log or a changelog entry.
- Keep a second person with emergency access to hosting accounts and the password manager.
