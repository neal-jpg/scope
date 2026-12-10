export const DEMO_PREFIX: string;
export interface DemoStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  clear(): void;
}
export function createDemoStorage(storage?: Storage, prefix?: string): DemoStorage;
