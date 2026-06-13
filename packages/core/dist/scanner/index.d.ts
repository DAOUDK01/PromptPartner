import type { ScanResult } from '@promptious/shared';
export declare function scanForSensitiveData(text: string): ScanResult;
export declare function maskSensitiveData(text: string, scanResult: ScanResult): string;
