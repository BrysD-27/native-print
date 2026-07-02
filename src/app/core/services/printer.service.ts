import { Injectable } from '@angular/core';
import { ZebraPrinter } from '../plugins/zebra-printer.plugin';

@Injectable({ providedIn: 'root' })
export class PrinterService {
  async printOrderSlip(zpl: string): Promise<void> {
    const { connected } = await ZebraPrinter.isConnected();
    if (!connected) {
      throw new Error('No paired printer found');
    }
    const result = await ZebraPrinter.printZPL({ zpl });
    if (!result.success) {
      throw new Error('Print failed');
    }
  }
}
