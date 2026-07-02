import { registerPlugin } from '@capacitor/core';

export interface ZebraPrinterPlugin {
  printZPL(options: { zpl: string }): Promise<{ success: boolean }>;
  isConnected(): Promise<{ connected: boolean }>;
}

export const ZebraPrinter = registerPlugin<ZebraPrinterPlugin>('ZebraPrinterPlugin');
