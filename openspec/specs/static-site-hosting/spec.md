# static-site-hosting Specification

## Purpose
TBD - created by archiving change hosting-provider-decision. Update Purpose after archive.

## Requirements
### Requirement: Cloudflare Workers production deployment
The production site SHALL be hosted on Cloudflare Workers for serving static assets of `allbugsarefixed.com`.

#### Scenario: Production build deployment
- **WHEN** changes land on `main` branch
- **THEN** Cloudflare Workers deploys the static build artifacts to production.


