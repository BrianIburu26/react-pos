# SUNMI V2 Pro receipt printing

## Current browser/PWA support

The sales receipt can be printed from Chrome or the installed Counter POS PWA using the Android print dialog. The receipt print stylesheet targets the existing receipt modal and uses the configured 58mm or 80mm paper width.

## Direct built-in SUNMI printer support

A normal Chrome tab or an installed PWA does not automatically receive access to the SUNMI V2 Pro's internal printer service. SUNMI's developer documentation describes H5 printing through a JavaScript bridge supplied by an Android host application/WebView. The host app must expose that bridge and call the SUNMI print service.

This repository is currently a React/Vite web application and does not contain an Android host app or a configured SUNMI JavaScript bridge. Do not assume that the browser print dialog will route to the built-in printer.

## Next integration step

To enable one-tap direct printing, provide a SUNMI-supported browser/host environment that exposes its documented printer JavaScript SDK, or add a small Android WebView wrapper that exposes a controlled print interface. Then connect that documented bridge to the receipt data in `sales-receipt.jsx`. Keep Chrome/PWA printing as the fallback for other devices.

Official references:
- SUNMI printer SDK demo: https://h5.sunmi.com/printer-sdk/demo.html
- SUNMI printer developer documentation: https://file.cdn.sunmi.com/SUNMIDOCS/商米内置打印机开发者文档EN-0224.pdf
