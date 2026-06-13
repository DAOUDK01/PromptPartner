import type { FileReference, FileType } from '@promptious/shared';
export declare function detectFileType(filename: string): FileType;
export declare function createFileReference(name: string, content: string, path?: string): FileReference;
