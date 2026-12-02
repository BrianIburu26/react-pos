# Counter POS Android host (SUNMI V2 Pro)

This project uses Capacitor to package the existing React/Vite POS in an Android application. The native printer plugin uses SUNMI's official built-in printer service library.

## Build prerequisites

- Node.js 22 or newer
- Android Studio with Android SDK installed
- JDK 17
- A SUNMI V2 Pro for physical printer testing

## Generate the Android project

From the repository root:

```bash
npm install
npx cap add android
```

Then add the native integration files from `android/native-template` into the generated Android project as described below, open the generated `android` folder in Android Studio, and sync Gradle.

## SUNMI SDK

The native app must include:

```gradle
implementation "com.sunmi:printerlibrary:1.0.24"
```

The artifact is published on Maven Central. The SUNMI SDK binds asynchronously to the terminal's built-in print service. A successful Android build does not prove printer hardware access; test on the V2 Pro itself.

## Native plugin installation

Copy `android/native-template/SunmiPrinterPlugin.java` to:

`android/app/src/main/java/com/counterpos/app/SunmiPrinterPlugin.java`

Replace the generated `MainActivity.java` with the template in this folder, or add its `registerPlugin(SunmiPrinterPlugin.class)` call to your existing MainActivity.

Add the `<queries>` package visibility declaration from `AndroidManifest-additions.xml` to the generated app manifest.

## Build and sync

```bash
npm run build
npx cap sync android
npx cap open android
```

Build a debug APK from Android Studio (Build > Build Bundle(s) / APK(s) > Build APK(s)). Install it on the SUNMI V2 Pro.

## Printer test

Open Counter POS in the Android app, complete a test sale, then tap Print. The app should bind to SUNMI's print service and send receipt text directly to the built-in 58mm printer. Chrome/PWA remains available on other devices and continues to use browser printing.

## Important

The source includes the native integration and web bridge, but an APK has not been built or tested in this environment. Final validation must be done on the physical V2 Pro. If the SUNMI service is unavailable, the app reports a connection error rather than claiming a successful print.


Cloud build note: GitHub Actions builds this Android package from the feature branch; install the generated debug APK on the SUNMI V2 Pro for hardware validation.
