#import <Capacitor/Capacitor.h>

CAP_PLUGIN(ZebraPrinterPlugin, "ZebraPrinterPlugin",
    CAP_PLUGIN_METHOD(printZPL, CAPPluginReturnPromise);
    CAP_PLUGIN_METHOD(isConnected, CAPPluginReturnPromise);
)
