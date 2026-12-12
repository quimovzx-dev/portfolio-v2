# Portfolio v2

Static single page portfolio. No build step, no framework, no dependencies.

## Files

- `index.html` - the page
- `styles.css` - all styling
- `script.js` - reveal on scroll, card tilt, cursor glow, magnetic button
- `resume.html` - linked from the Resume button. `resume.pdf` is a printable copy of the same CV; replace either and the button keeps working.

## Upload to Hostinger

1. Open hPanel, then File Manager for the domain.
2. Go into `public_html`.
3. Delete the old site files there (keep a backup first if you want).
4. Upload the contents of this zip, so `index.html` sits directly inside `public_html`.
5. Open the domain. Hard refresh once (Ctrl+Shift+R) to clear the old cache.

Fonts load from Google Fonts. Everything else is local, so it also works from a plain folder or any static host.
