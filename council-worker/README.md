# Council operations

The share URL is https://www.sapienzasystems.com/council. The Next app, adviser directory, routing and the inference service live in this repository. The separate screening room remains at /council/index.html and the page redirects historical episode links there.

## Release

From the repository root run `npm ci`, `npm run build` and `npm run start -- -H 127.0.0.1 -p 5191`. The app uses the same cloud inference endpoint locally and in production. Never use real personal or client information in tests.

The Worker is a separate deployment from the website. Deploy compatible changes to the inference protocol, prompts or adviser data first using the owner's signed-in Cloudflare account with `npx wrangler@4.177.0 deploy --config council-worker/wrangler.jsonc`. The Worker uses the AI binding. No personal tokens belong in this repository or in the client. Verify the service URL matches src/lib/council/relay.ts. The main branch publishes the Next app through Vercel. For rollback, use the last known compatible Worker version and website deployment. A Git revert alone does not roll back the Worker.

## Boundaries

The Worker accepts three constrained operations and never accepts a model selector or arbitrary upstream URL. The relay passes the form content without cookies, account credentials or browser headers. The Worker is public. The Worker rate limit is per location and source IP, and the Next burst counter is per warm instance. Neither is authentication or a global spending limit. Keep the Workers free allocation in mind before sharing widely. Monitor daily AI usage and errors. Stop accepting traffic before electing to enable any paid usage. There is no automatic recharge in this application.

The model receives the question, chosen notes and abstracts, previous answer and a bounded history. The app has no conversation database. Provider infrastructure may handle or retain requests under its own policies. Notebook saves are local to a browser profile. Guest introductions come from English Wikipedia. Research keywords are sent to OpenAlex with Crossref as a fallback. A reference is an orientation, not proof of a synthesized claim.

## Acceptance checks

- Ask a single adviser about a promise. Look for a maxim, a counterexample and a clearly conditional conclusion.
- Give a panel a staffing problem and verify required shifts against actual capacity. Distinguish feasibility from resilience.
- Ask about a research design, attach a selected abstract and check every numbered reference.
- Inspect which answer won and why. Challenge it with a binding new fact, then direct a question to one speaker.
- Save, reload, resume and download. Confirm /council?episode=humility still plays and the home site opens.

## Optional GPT-5.2 consultations

The production form defaults to **Best available**. Choosing **GPT-OSS only** bypasses the gateway. Requests from older clients use the standard route. Automatic panel selection and guest lookup always use the Worker. The Next route uses the deployment's own OIDC token with the Vercel AI Gateway REST API. It never accepts a client model ID, key or provider URL. Both transports share the same case schema, prompts, stopping rules and output checks. A new Vercel grant may require a single initial request. The initial check contains only a fixed readiness question. Access, capacity and balance failures fall back to the existing Worker. Explicit safety refusals stop instead. A mid-round fallback clears the earlier partial response. Only the completed round gets a model label.

Keep the team on free AI Gateway credits with auto top-up off. The balance endpoint reports amount and lifetime spend, not funding source. The application skips balances above $5, active Token Pass balances, invalid responses and amounts below $0.25 after first use. It limits rounds to 16 completions of at most 2,300 tokens each. These checks are not a shared spending ledger. If switching the team to paid billing, disable this route first. For local testing without a project token the standard Worker is selected automatically.

Run the paired cases in scripts/council-compare.mjs with Node, passing the public origin and either standard or enhanced. Optional case IDs follow. Each case makes a real public request. Use synthetic questions only. The script stops enhanced testing on fallback and records the actual engine. Grade the final answers against the same constraints and examples before reading the model scores. Compare completed pairs only. Do not interpret the in-app revision score as a model benchmark.
