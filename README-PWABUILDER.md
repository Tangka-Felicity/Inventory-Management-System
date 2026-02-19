PWABuilder packaging
-------------------

To create a Windows installer (MSIX/EXE) using PWABuilder:

1. Ensure your app is publicly reachable via HTTPS. For local testing you can create a tunnel:

```powershell
npx localtunnel --port 5175
# or using ngrok
npx ngrok http 5175
```

2. Copy the generated public URL (HTTPS) and open https://www.pwabuilder.com.
3. Paste the URL and follow the wizard. Choose the "Windows" platform and PWABuilder will create a package for you.
4. Download the produced MSIX/EXE. You can provide a custom `.ico` during PWABuilder packaging; otherwise supply the `icons/app.ico` we added.

Notes:
- MSIX packages may require signing for production distribution. PWABuilder can create unsigned packages for testing.
- For convenient local installs on another PC, distribute the generated EXE installer.
