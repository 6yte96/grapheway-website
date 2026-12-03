# AGENTS.md


<!-- BEGIN ecosys -->
## Team ecosystem (IWE)

This project uses an isolated team graph at `docs/team/` with its own `.iwe/config.toml`.
Run `iwe` from this directory.

- Start: `iwe retrieve -k index -d 2 -c 1`, then `product`, `brief`, and the latest
  `handoffs/step<N>`.
- End: write `docs/team/handoffs/step<N>.md`, link it from `handoffs.md`, append to `log.md`.
- Gate: `/home/byte/Area_51/agents/verify-handoff.sh "handoffs/step<N>"`.
- One project, one graph. No cross-project links.

Team: 6yte96 (supervisor and single entry point), Product Designer (product UX and direction),
Product Researcher (research, spawnable), Solution Architect (tech stack and system security),
DevOps Engineer (CI/CD, environments, deploys, rollback, incidents), Frontend Designer (design and
frontend code), Backend Engineer (backend and AI), QA Engineer (release gate), SEO Engineer
(indexing, crawlability, canonicals, structured data). Maintainer sits outside the product chain
and owns team config and hiring.

Commands: `/ecosys`, `/team`, `/ship`, `/research`, `/attack`, `/seo`, `/deploy`, `/ops`, `/hire`,
`/handoff`.
<!-- END ecosys -->
