# Project rules — Mostafij Emon portfolio

## Design
- The current design (white #FFFFFF background, navy #0D152C text (matching the live site), light tint #F4F5F8 for inner panels, teal #17896A accent, Syne headings + Lexend body, 8px radius white cards) is final. Page background stays white; #0D152C section backgrounds are allowed only where the live site uses them (e.g. Happy Clients band).
- Every page is a separate file; shared header/footer via `SiteHeader` / `SiteFooter`. Content lives in `site-data.js`.

## Image standard (from the owner's Commercial Image Master Prompt)
- Images must be realistic, relevant and meaningful. No abstract 3D objects, floating shapes, robots, glowing brains, cartoon or decorative AI art, random handshakes.
- Source priority: 1) owner's real screenshots/mockups in `assets/` 2) owner's Higgsfield exports 3) Unsplash/Pexels with specific, relevant subjects.
- Never fabricate product screenshots, client results or statistics. Concepts must be labelled "Concept".
- Prefer transparent PNG/WebP for isolated subjects; verify alpha before claiming transparency. Photos stay as photos in proper crops.
- Don't reuse the same stock photo in multiple sections.
- Keep `assets/MANIFEST.md` updated (file, section, source, format, alpha, license, status).
