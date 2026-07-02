import Foundation
import Capacitor
import ExternalAccessory

@objc(ZebraPrinterPlugin)
public class ZebraPrinterPlugin: CAPPlugin {

    @objc func printZPL(_ call: CAPPluginCall) {
        guard let zpl = call.getString("zpl") else {
            call.reject("Missing zpl string")
            return
        }

        DispatchQueue.global(qos: .userInitiated).async {
            guard let serialNumber = self.findConnectedPrinterSerial() else {
                call.reject("No paired Zebra printer found")
                return
            }

            guard let connection = MfiBtPrinterConnection(serialNumber: serialNumber) else {
                call.reject("Could not create printer connection")
                return
            }

            guard connection.open() else {
                call.reject("Could not open connection to printer")
                return
            }

            var error: NSError?
            let data = zpl.data(using: .utf8) ?? Data()
            let success = connection.write(data, error: &error)

            connection.close()

            DispatchQueue.main.async {
                if success {
                    call.resolve(["success": true])
                } else {
                    call.reject(error?.localizedDescription ?? "Print failed")
                }
            }
        }
    }

    @objc func isConnected(_ call: CAPPluginCall) {
        call.resolve(["connected": findConnectedPrinterSerial() != nil])
    }

    private func findConnectedPrinterSerial() -> String? {
        let accessories = EAAccessoryManager.shared().connectedAccessories
        for accessory in accessories {
            if accessory.protocolStrings.contains("com.zebra.rawport") {
                return accessory.serialNumber
            }
        }
        return nil
    }
}
