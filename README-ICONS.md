# Icons & PWA

This project now includes generated app icons and a web manifest for PWA install.

Generated files (in `icons/`):

- `icon-192.png` — general favicon (192×192)
- `icon-512.png` — large favicon (512×512)
- `desktop-icon.png` — desktop/tile icon (256×256)
- `app-icon-192.png` — apple-touch icon (192×192)
- `app-icon-512.png` — app icon (512×512)

How to regenerate icons locally (if you replace the source image):

1. Place your source image at `scripts/icon.png`.
2. Install `sharp` (dev dependency):

```powershell
npm install --save-dev sharp
```

3. Run the icon generator:

```powershell
node scripts/make-icons.cjs
```

Testing the PWA and sync:

1. Start the mock server (if used):

```powershell
npm run mock-server
```

2. Start the dev server:

```powershell
npm run dev
# or
npx vite
```

3. Open the app in Chrome, open DevTools → Application → Manifest to verify icons and try Install.
