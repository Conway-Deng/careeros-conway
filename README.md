# CareerOS Compass Prototype

CareerOS Compass is a static student career workspace backed by a fixed Malaysia job-market snapshot.

The final demo does not crawl the web, call a search provider, require an administrator token, or use API keys at runtime. During the prototype build, Codex performed a one-time public-web research pass and saved the processed results to `data/market-jobs.json`.

## Run

```bash
npm install
npm start
```

Open:

```text
http://127.0.0.1:4173/index.html
```

The local server binds only to `127.0.0.1` and serves:

- `index.html`
- `app.js`
- `styles.css`
- `data/market-jobs.json`

## Static Snapshot

Collection date: 2026-06-15

Snapshot size:

- 688 active Malaysia vacancy records
- 644 verified records
- 44 likely-valid records
- 337 companies
- 30 career families / industries
- 15 Malaysia states or federal territories represented
- Posting dates found from 2025-06-30 to 2026-06-15

Source-domain breakdown:

- `my.hiredly.com`: 688 records

Locations represented:

Johor, Kedah, Kelantan, Kuala Lumpur, Labuan, Melaka, Negeri Sembilan, Pahang, Penang, Perak, Putrajaya, Sabah, Sarawak, Selangor, Terengganu.

No verified Perlis vacancy was found in the public source set used for this snapshot. Cyberjaya roles are represented through Selangor-area vacancies when the source location text provides them.

## Validation

Each included record has:

- specific job title
- company or hiring organisation
- Malaysia location or Malaysia remote eligibility
- original public URL / apply URL
- verification status
- confidence score

The snapshot keeps concise summaries and structured fields. It does not store full copied third-party job descriptions, executable HTML, scripts, styles, or event handlers.

Confidence scoring follows the prototype rules:

- 85-100: `verified`
- 70-84: `likely valid`
- below 70: excluded

Restricted platforms such as LinkedIn, Indeed, and JobStreet were not scraped or bypassed. The final dataset uses normally accessible public vacancy pages.

## Stored Fields

`data/market-jobs.json` stores fields such as:

- `id`, `externalId`
- `title`, `company`, `companyLogo`
- `source`, `sourceDomain`, `originalUrl`, `applyUrl`
- `location`, `state`, `country`, `remoteEligibility`
- `workMode`, `employmentType`, `seniority`
- `careerFamily`, `industry`, `department`
- `descriptionSummary`
- `responsibilities`, `qualifications`
- `requiredSkills`, `preferredSkills`
- `educationRequirements`, `experienceRequirements`
- `salaryText`, `salaryMinimum`, `salaryMaximum`, `salaryCurrency`
- `datePosted`, `expiresAt`, `fetchedAt`, `snapshotCollectedAt`
- `jobConfidenceScore`, `confidenceReasons`, `verificationStatus`, `activeStatus`

## CareerOS Matching

The Opportunity Marketplace loads only `data/market-jobs.json`. It compares each job with:

- student profile
- education
- selected skills
- interests
- experience
- target industry
- work-mode preference
- Living Portfolio evidence

The `CareerOS fit signal` is a transparent matching score, not a hiring probability.

The Marketplace has two modes:

- `Browse all jobs`: shows the full fixed Malaysia snapshot and lets the user filter manually.
- `Best matches for my profile`: scores the same jobs against the current student profile and ranks the strongest matches first.

The fit score is a 100-point model:

- required skills: 30
- Living Portfolio evidence: 18
- career alignment: 18
- bonus / preferred skills: 8
- work-mode preference: 7
- career interests: 7
- seniority / experience fit: 7
- location fit: 5

Marketplace filters include keyword, company, career family, industry, location, state, work mode, employment type, seniority, career stage, source, posted date, verification status, newest, and highest CareerOS fit.

## Replacing The Snapshot

To replace the job snapshot later:

1. Prepare a new processed JSON array using the same field structure.
2. Validate that each record has title, company, Malaysia location or Malaysia remote eligibility, URL, verification status, and confidence score.
3. Replace `data/market-jobs.json`.
4. Run `node --check app.js` and `node --check server.js`.
5. Start the site with `npm start` and verify the Marketplace loads.

## Limitations

This is a broad fixed demonstration snapshot of verified and likely-valid publicly discoverable Malaysia vacancies collected during the CareerOS prototype build. It does not represent every available job in Malaysia, and availability can change after collection. Users should verify requirements and application status on the original source page.
