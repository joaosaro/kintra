# Vendor and international-transfer diligence register

Status: in progress · owner: engineering + privacy · review before launch

This is the working evidence checklist for KIN-37. A provider is not approved
until its current terms, DPA or equivalent, subprocessors, hosting region,
retention/deletion behavior, security measures, and transfer mechanism are
recorded by the owner.

| Provider | Purpose and data | Role / region evidence | Required action |
| --- | --- | --- | --- |
| Supabase | Auth, database, private files; account and contribution records | Confirm project EU region, support access, subprocessors, backups, and DPA | Attach DPA/TOMs and deletion/backup terms; test account deletion and restore handling |
| Resend | Minimized transactional email and delivery metadata | Confirm processing role, sending/log region, retention, subprocessors | Record DPA/SCC or adequacy basis and set the shortest useful log retention |
| Google OAuth | Login identifier and profile claims returned by OAuth | Confirm controller/processor role and transfer terms | Minimize scopes; document provider notice and lawful transfer basis |
| OpenFreeMap / Cloudflare | Map tile requests, IP/referer, browser metadata | Confirm edge locations, role, and retention | Publish attribution/privacy links; decide whether a minimizing proxy is required |
| Photon | User-entered geocoding query and network data | Confirm deployment operator, region, terms, and rate limits | Never send confidential addresses; identify the service and enforce rate limits |
| Nominatim / OpenStreetMap | Boundary and location queries plus network data | Follow the current usage policy and identify Kintrae | Include attribution, a descriptive User-Agent, caching, and low-volume requests; proxy or self-host before sensitive use |

## Browser-disclosure checklist

- Remove third-party font requests from the browser path by serving the chosen
  font from Kintrae-controlled assets (or use a system fallback) before launch.
- Keep geocoding inputs out of logs and error reports; reject confidential or
  free-form personal notes before provider calls.
- Prefer a server-side minimizing proxy for Photon/Nominatim when a query could
  reveal a home, shelter, health, or other sensitive location.
- Re-check attribution, rate limits, and provider terms whenever a deployment,
  region, or API integration changes.
