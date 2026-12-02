package com.counterpos.app;

import android.os.RemoteException;
import android.util.Log;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.sunmi.peripheral.printer.InnerPrinterCallback;
import com.sunmi.peripheral.printer.InnerPrinterManager;
import com.sunmi.peripheral.printer.InnerResultCallback;
import com.sunmi.peripheral.printer.SunmiPrinterService;

@CapacitorPlugin(name = "SunmiPrinter")
public class SunmiPrinterPlugin extends Plugin {
    private static final String TAG = "CounterSunmiPrinter";
    private SunmiPrinterService printerService;
    private boolean binding = false;

    @Override
    public void load() {
        connectToPrinter(null);
    }

    private void connectToPrinter(PluginCall call) {
        if (printerService != null) {
            JSObject result = new JSObject();
            result.put("connected", true);
            result.put("device", "SUNMI built-in printer");
            if (call != null) call.resolve(result);
            return;
        }
        if (binding) {
            if (call != null) call.reject("SUNMI printer connection is still starting. Try again shortly.");
            return;
        }
        binding = true;
        boolean accepted;
        try {
            accepted = InnerPrinterManager.getInstance().bindService(getContext(), new InnerPrinterCallback() {
                @Override
                protected void onConnected(SunmiPrinterService service) {
                    printerService = service;
                    binding = false;
                    Log.i(TAG, "SUNMI printer service connected");
                    if (call != null) {
                        JSObject result = new JSObject();
                        result.put("connected", true);
                        result.put("device", "SUNMI built-in printer");
                        call.resolve(result);
                    }
                }

                @Override
                protected void onDisconnected() {
                    printerService = null;
                    binding = false;
                    Log.w(TAG, "SUNMI printer service disconnected");
                }
            });
        } catch (Exception error) {
            binding = false;
            if (call != null) call.reject("Could not connect to SUNMI printer service: " + error.getMessage());
            return;
        }
        if (!accepted) {
            binding = false;
            if (call != null) call.reject("SUNMI printer service refused the connection.");
        }
    }

    @PluginMethod
    public void connect(PluginCall call) {
        connectToPrinter(call);
    }

    @PluginMethod
    public void getStatus(PluginCall call) {
        if (printerService == null) {
            call.reject("SUNMI printer is not connected. Try reconnecting.");
            return;
        }
        try {
            printerService.updatePrinterState(new InnerResultCallback() {
                @Override public void onRunResult(boolean success) throws RemoteException {
                    JSObject result = new JSObject();
                    result.put("connected", true);
                    result.put("ready", success);
                    result.put("status", success ? "ready" : "not_ready");
                    call.resolve(result);
                }
                @Override public void onReturnString(String value) throws RemoteException {}
                @Override public void onRaiseException(int code, String message) throws RemoteException {
                    call.reject("Printer status error (" + code + "): " + message);
                }
                @Override public void onPrintResult(int code, String message) throws RemoteException {}
            });
        } catch (RemoteException error) {
            call.reject("Could not read printer status: " + error.getMessage());
        }
    }

    @PluginMethod
    public void printText(PluginCall call) {
        String text = call.getString("text", "");
        if (text.trim().isEmpty()) {
            call.reject("There is no receipt text to print.");
            return;
        }
        if (printerService == null) {
            connectToPrinter(null);
            call.reject("SUNMI printer is connecting. Please try printing again in a moment.");
            return;
        }
        try {
            printerService.printerInit(new InnerResultCallback() {
                @Override public void onRunResult(boolean success) throws RemoteException {
                    if (!success) {
                        call.reject("SUNMI printer could not initialize.");
                        return;
                    }
                    try {
                        printerService.printText(text + "\n", new InnerResultCallback() {
                            @Override public void onRunResult(boolean success) throws RemoteException {
                                if (success) {
                                    JSObject result = new JSObject();
                                    result.put("printed", true);
                                    call.resolve(result);
                                } else {
                                    call.reject("SUNMI printer did not accept the receipt.");
                                }
                            }
                            @Override public void onReturnString(String value) throws RemoteException {}
                            @Override public void onRaiseException(int code, String message) throws RemoteException {
                                call.reject("SUNMI print error (" + code + "): " + message);
                            }
                            @Override public void onPrintResult(int code, String message) throws RemoteException {
                                if (code != 0) call.reject("SUNMI print failed (" + code + "): " + message);
                            }
                        });
                        printerService.lineWrap(3, null);
                    } catch (RemoteException error) {
                        call.reject("Could not send receipt to SUNMI printer: " + error.getMessage());
                    }
                }
                @Override public void onReturnString(String value) throws RemoteException {}
                @Override public void onRaiseException(int code, String message) throws RemoteException {
                    call.reject("SUNMI initialization error (" + code + "): " + message);
                }
                @Override public void onPrintResult(int code, String message) throws RemoteException {}
            });
        } catch (RemoteException error) {
            call.reject("Could not initialize SUNMI printer: " + error.getMessage());
        }
    }
}
