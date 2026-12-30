<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep Backroom Finder room discovery at the index route with reusable feed and overlay components; the portrait scrolling experience is the application's first screen.
- Keep listing fixtures separate from pure search, distance and budget filtering functions; deterministic mock behavior is testable without external services.
- All interactions use React state, with rooms shared between the feed and /admin through src/lib/listing-store.ts (mirrored to localStorage); no outbound demo contact; the application is deliberately frontend-only. The one exception is /admin sign-in, which uses Firebase Authentication (src/lib/admin-auth.ts); only emails in VITE_ADMIN_EMAILS are admins.
- Use the shared Button and centralized CSS semantic tokens for feed, sheets, search, and controls; keep a white (light) app shell, with dark-media tokens only for text overlaid on listing photos.
- Prebundle React and the feed's shared UI dependencies in Vite together; late dependency discovery can leave an open preview using incompatible React module instances.
