# FORMA project guidance

- Run frontend commands at the repository root with npm. Keep the scope local unless the owner explicitly authorizes publication.
- Keep editorial data in WordPress. Maintain the content model in `wordpress/forma-content` and reproducible demo content in `wordpress/seed`.
- Use the public REST context and server-side cache. Validate renderable HTML through the server allowlist.
- Preserve the Architectural Blue palette, semantic structure and mobile navigation.
- Verify with `npm run lint`, `npm run typecheck`, `npm run build` and the focused browser smoke test where applicable.
- Keep credentials, generated dependencies and local database data out of Git.
