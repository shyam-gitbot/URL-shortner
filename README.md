# Minimal URL Shortener

A sleek, minimalist, dark-themed URL shortener web application that uses the is.gd API for shortening, with a client-side fallback when the API is unavailable.

## Features
- Clean dark UI with:
  - Input field to paste long URLs
  - Transform button with loading state
  - Result area showing shortened URL
  - Copy button with visual feedback
- Core functionality:
  - Shorten via is.gd API (`create.php?format=json`)
  - Fallback client-side short link using hash mapping
  - Clipboard copy support
  - Responsive design
- Error handling for invalid URLs
- Visual feedback on copy and processing
- Configured for GitHub Pages deployment (static site)

## Setup
No build step is required. This is a static site.

1. Clone or download this repository into a local folder.
2. Ensure the following files exist in the project root:
   - `index.html`
   - `styles.css`
   - `script.js`
   - `favicon.svg`
3. Open `index.html` in a modern browser.

## Usage
1. Paste a valid http or https URL in the input field.
2. Click "Transform".
3. If successful, a shortened URL appears. Click "Copy" to copy it to your clipboard.
4. Click the shortened URL to open it in a new tab.
5. If the external service is blocked or unavailable, the app generates a local short link using the current page URL with a hash code. This link only redirects within your current session (mapping stored in `sessionStorage`).

## Technical Details
- Primary shortener: is.gd API.
  - Endpoint: `https://is.gd/create.php?format=json&url=<ENCODED_URL>`.
  - Successful JSON response includes `shorturl`.
  - Error responses include `errorcode` and `errormessage`.
- Fallback algorithm:
  - FNV-1a hash of the long URL converted to Base62, truncated to 7 characters.
  - Mapping saved to `sessionStorage` under key `map:<code>`.
  - On page load, the app checks `location.hash` and redirects if mapping exists.
- Clipboard: `navigator.clipboard.writeText(...)` with success/failure feedback.
- Accessibility:
  - `aria-live` regions for status updates.
  - Buttons and inputs labeled appropriately.
- Dependencies: None beyond browser APIs.

## Deployment (GitHub Pages)
This app is a static site and can be deployed via GitHub Pages.

1. Create a new GitHub repository and push the project files to the repository root.
2. In GitHub, go to Settings → Pages.
3. Under "Build and deployment", set Source to "Deploy from a branch".
4. Select branch `main` (or `master`) and folder `/root` (if files are at the repository root).
5. Save. Pages will generate a URL like `https://<username>.github.io/<repo>/`.
6. Optional: Set a custom domain under GitHub Pages settings.

### Using a Custom Domain
- Add your custom domain in GitHub Pages settings.
- Create a `CNAME` file containing your domain (e.g., `example.com`) at the repository root.
- Configure your DNS with:
  - A records to GitHub Pages IPs
  - or CNAME `www` → `<username>.github.io`
- Propagation may take up to 24–48 hours.

## Analytics
- This project does not include analytics by default.
- If you need analytics, you can add privacy-friendly options (e.g., Plausible, Simple Analytics) by injecting their script into `index.html`.

## Limitations
- is.gd API has rate limits; heavy server-side usage may not be suitable.
- The fallback short link is session-scoped and not globally resolvable.
- Some browsers restrict clipboard APIs if not served over HTTPS or without user interaction.

## Development
- You can use any static server (e.g., VS Code Live Server) to preview locally.
- No build tools required.

## License
MIT