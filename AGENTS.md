# Repository Guidance

## Purpose

This repository powers the Nikki Dodge Photography website. Treat it as a lead-generation site for a real business, not a template demo.

## Content guardrails

- Remove contest, marketplace, user-profile, and template-placeholder language when you touch a page.
- Do not introduce fake awards, fake participation counts, fake deadlines, fake client IDs, or invented performance stats.
- Prefer clear calls to action that move a visitor toward inquiry: portfolio, pricing, and contact.
- Keep geography aligned to Colorado, Highlands Ranch, Denver, and real destination coverage only when the copy supports it.

## App structure

- Frontend: React + TypeScript + Vite.
- Main routes live under [`src/pages`](/Users/rtm/Developer/NikkiDodgePhotography.com/src/pages).
- Shared portfolio media definitions live under [`src/components/MediaLibrary`](/Users/rtm/Developer/NikkiDodgePhotography.com/src/components/MediaLibrary).
- Primary site styling lives in [`src/NikkiDodgePhotography.css`](/Users/rtm/Developer/NikkiDodgePhotography.com/src/NikkiDodgePhotography.css).

## Local workflow

- Use the Node version pinned in `.nvmrc`.
- Install dependencies with `npm install`.
- Start the local site with `npm run dev`.
- Verify production output with `npm run build`.

## Deployment

- GitHub Actions deployment is defined in [`deploy.yml`](/Users/rtm/Developer/NikkiDodgePhotography.com/.github/workflows/deploy.yml).
- Kubernetes manifests are applied by [`scripts/deploy-k8s.sh`](/Users/rtm/Developer/NikkiDodgePhotography.com/scripts/deploy-k8s.sh).
- After Codex finishes work that changes this repo, it should commit and push those changes, then watch the rollout against the local cluster with `KUBECONFIG=~/.kube/local.yaml` to confirm the update lands there successfully.
- For local cluster checks, use `KUBECONFIG=~/.kube/local.yaml kubectl ...`.
- If `kubectl` is missing from PATH on macOS, try `/usr/local/bin/kubectl`.
- Prefer moving portfolio binaries to object storage and serving them via `VITE_PORTFOLIO_IMAGE_BASE_URL` rather than baking 4GB+ of images into the app image forever.
- The helper for pushing portfolio assets lives at [`scripts/sync-portfolio-images.sh`](/Users/rtm/Developer/NikkiDodgePhotography.com/scripts/sync-portfolio-images.sh).

## Editing preference

- Reuse the real portfolio assets already in the repo.
- Favor deleting dead template code over leaving unreachable placeholder files around.
- When updating copy, optimize for trust, clarity, and booking intent.

## Harvester administration and hosted email

- This Mac has administrator access to the Harvester cluster through `~/.kube/local.yaml` (context `local`, API endpoint `https://lab.assessorly.com/k8s/clusters/local`). Use this existing access when investigating infrastructure or hosted email issues.
- Use `KUBECONFIG=~/.kube/local.yaml kubectl ...`. If kubectl is unavailable, authenticated Kubernetes API requests using the local kubeconfig are also supported.
- The mail server is the KubeVirt virtual machine `mailcow` in namespace `mailcow`. Check its run strategy, status, and associated service endpoints when mail is unavailable: `KUBECONFIG=~/.kube/local.yaml kubectl -n mailcow get vm,vmi,pods,svc,endpoints`.
- Public mail host: `mail.miles.systems`; business address: `hello@nikkidodgephotography.com`. Check SMTP, IMAPS, and webmail as well as VM readiness; verify actual mailbox delivery before declaring an outage resolved.
- Keep kubeconfig tokens, mailbox passwords, and other credentials out of repository files, commits, logs, and chat output. Document access paths only.

## OpenReplay session replay

- Dashboard: `https://openreplay.assessorly.com`, project `Nikki Dodge Photography` (ID `3`). The backend runs in the `openreplay` namespace.
- Tracking is configured in `src/site/SessionReplay.tsx`, inside the React router. The project key is a public browser identifier; administrator credentials must never be added to the frontend.
- Only production visits on `nikkidodgephotography.com` and `www.nikkidodgephotography.com` are eligible. Local development and `/admin` pages are excluded. Honor Do Not Track and Global Privacy Control.
- Keep input values ignored, editable DOM obscured, and network payload/header and console recording disabled. Do not identify visitors with inquiry form details.
- Verify a real production visit reaches project 3 after changing the tracker; a successful website deployment alone does not prove recording works.
