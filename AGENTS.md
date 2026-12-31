<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project architecture
- Use TanStack Start with shared typed translation and demo-data modules; keep demo content explicitly separate from future live integrations.
- Preview member verification is explicitly simulated and transient; it unlocks sample scripts only, never confirms a real email or authorizes live AI, billing, or admin data.
- Live AI calls run only in server functions behind requireSupabaseAuth (Lovable Cloud email or Google sign-in), because each call bills the workspace; preview member access never gates them. Signed-out visitors and preview members get the template fallback.
- PWA installation is manifest-only; no offline service worker is requested.

- Full buyer scripts stay in server-only data modules; the public pool returns teasers, verified members receive their allowed subset, and the explicitly public preview flow returns sample scripts only. This keeps real sign-in separate from demo content.
- Every admin read and write verifies a signed-in user role with the caller’s own client, or a short-lived signed footer-lock pass. Owner roles live separately from editable profiles; credentials stay in Secrets. This prevents client-side privilege escalation.
- PayPal is the source of truth for subscriptions: the server creates them, re-reads them from PayPal on approval, cancellation and every signed webhook, and only then writes the member's row; the browser never writes billing state. This keeps paid access from being forged or rolled back by out-of-order events.
