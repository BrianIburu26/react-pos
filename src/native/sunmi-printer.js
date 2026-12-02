import { Capacitor, registerPlugin } from "@capacitor/core";

const SunmiPrinter = registerPlugin("SunmiPrinter");

export function isSunmiNativeApp() {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === "android";
}

export async function connectSunmiPrinter() {
  if (!isSunmiNativeApp()) {
    return { connected: false, supported: false, message: "Open Counter POS in the Android app on a supported SUNMI terminal." };
  }
  return SunmiPrinter.connect();
}

export async function getSunmiPrinterStatus() {
  if (!isSunmiNativeApp()) {
    return { connected: false, supported: false, message: "SUNMI printing is available in the Counter POS Android app." };
  }
  return SunmiPrinter.getStatus();
}

export async function printSunmiText(text) {
  if (!isSunmiNativeApp()) {
    throw new Error("Direct SUNMI printing requires the Counter POS Android app on a supported SUNMI terminal.");
  }
  await SunmiPrinter.printText({ text: String(text ?? "") });
  return { printed: true };
}
