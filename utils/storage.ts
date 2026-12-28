import { localDatabase } from "@/lib/localDatabase";

export function getStorage<T>(
  key: string,
  fallback: T
): T {
  return localDatabase.read<T>(
    key,
    fallback
  );
}

export function setStorage<T>(
  key: string,
  value: T
): void {
  localDatabase.write(key, value);
}

export function removeStorage(
  key: string
): void {
  localDatabase.clear(key);
}

export function hasStorage(
  key: string
): boolean {
  return localDatabase.exists(key);
}

export function initializeStorage<T>(
  key: string,
  value: T
): void {
  localDatabase.seed(key, value);
}

export const storage = {
  get: getStorage,
  set: setStorage,
  remove: removeStorage,
  has: hasStorage,
  initialize: initializeStorage,
};

export default storage;