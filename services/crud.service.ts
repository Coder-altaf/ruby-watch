import { api } from "@/lib/api";

import { isLocalMode } from "@/config/dataSource";

import {
  localDatabase,
  type DatabaseRecord,
  type DatabaseTransaction,
} from "@/lib/localDatabase";

import { ApiError } from "@/lib/apiError";

import type { ApiResponse } from "@/types/api";

// ==========================================
// RUBY WATCH — GENERIC CRUD SERVICE
// ==========================================

// ==========================================
// CRUD CONFIGURATION TYPES
// ==========================================

export interface CrudConfig<T extends DatabaseRecord> {
  storageKey: string;

  endpoint: string;

  initialData?: T[];
}

// ==========================================
// CREATE GENERIC CRUD SERVICE
// ==========================================

export function createCrudService<
  T extends DatabaseRecord
>(config: CrudConfig<T>) {
  // ========================================
  // CONFIGURATION
  // ========================================

  const {
    storageKey,

    endpoint,

    initialData = [],
  } = config;

  // ========================================
  // INITIALIZE LOCAL DATABASE
  // ========================================

  function initialize(): void {
    if (!isLocalMode) {
      return;
    }

    localDatabase.seed(
      storageKey,
      initialData
    );
  }

  // ========================================
  // CHECK BROWSER ENVIRONMENT
  // ========================================

  function isBrowser(): boolean {
    return typeof window !== "undefined";
  }

  // ========================================
  // VALIDATE RECORD ID
  // ========================================

  function validateId(
    id: string
  ): void {
    if (
      typeof id !== "string" ||
      !id.trim()
    ) {
      throw new Error(
        "Record ID is required."
      );
    }
  }

  // ========================================
  // CREATE RECORD ENDPOINT
  // ========================================

  function getRecordEndpoint(
    id: string
  ): string {
    validateId(id);

    return `${endpoint.replace(
      /\/+$/,
      ""
    )}/${encodeURIComponent(id)}`;
  }

  // ========================================
  // INITIALIZE COLLECTION IN TRANSACTION
  // ========================================

  function initializeTransaction(
    database: DatabaseTransaction
  ): void {
    if (
      !database.exists(storageKey)
    ) {
      database.replaceAll<T>(
        storageKey,
        initialData
      );
    }
  }

  // ========================================
  // EXECUTE LOCAL DATABASE TRANSACTION
  // ========================================

  function runLocalTransaction<TResult>(
    action: (
      database: DatabaseTransaction
    ) => TResult
  ): Promise<TResult> {
    return localDatabase.transaction(
      [storageKey],

      (database) => {
        initializeTransaction(
          database
        );

        return action(database);
      }
    );
  }

  // ========================================
  // FETCH ALL RECORDS
  // ========================================

  async function getAll(): Promise<T[]> {
    // ======================================
    // LOCAL DATABASE MODE
    // ======================================

    if (isLocalMode) {
      // SSR fallback

      if (!isBrowser()) {
        return localDatabase.read<T[]>(
          storageKey,
          initialData
        );
      }

      // Initialize missing collection or
      // recover an interrupted transaction.

      if (
        !localDatabase.exists(
          storageKey
        ) ||

        localDatabase.hasPendingTransaction()
      ) {
        return runLocalTransaction(
          (database) =>
            database.getAll<T>(
              storageKey
            )
        );
      }

      // Read existing records.

      return localDatabase.getAll<T>(
        storageKey
      );
    }

    // ======================================
    // API DATABASE MODE
    // ======================================

    const response =
      await api.get<ApiResponse<T[]>>(
        endpoint
      );

    return response.data;
  }

  // ========================================
  // FETCH RECORD BY ID
  // ========================================

  async function getById(
    id: string
  ): Promise<T | null> {
    validateId(id);

    // ======================================
    // LOCAL DATABASE MODE
    // ======================================

    if (isLocalMode) {
      const records =
        await getAll();

      return (
        records.find(
          (item) =>
            item.id === id
        ) ?? null
      );
    }

    // ======================================
    // API DATABASE MODE
    // ======================================

    try {
      const response =
        await api.get<ApiResponse<T>>(
          getRecordEndpoint(id)
        );

      return response.data;
    } catch (error) {
      // Record not found

      if (
        error instanceof ApiError &&

        error.status === 404
      ) {
        return null;
      }

      throw error;
    }
  }

  // ========================================
  // CREATE RECORD
  // ========================================

  async function create(
    item: T
  ): Promise<T> {
    validateId(item.id);

    // ======================================
    // LOCAL DATABASE MODE
    // ======================================

    if (isLocalMode) {
      return runLocalTransaction(
        (database) =>
          database.create<T>(
            storageKey,
            item
          )
      );
    }

    // ======================================
    // API DATABASE MODE
    // ======================================

    const response =
      await api.post<ApiResponse<T>>(
        endpoint,
        item
      );

    return response.data;
  }

  // ========================================
  // UPDATE EXISTING RECORD
  // ========================================

  async function update(
    id: string,

    changes: Partial<Omit<T, "id">>
  ): Promise<T> {
    validateId(id);

    // ======================================
    // LOCAL DATABASE MODE
    // ======================================

    if (isLocalMode) {
      return runLocalTransaction(
        (database) =>
          database.update<T>(
            storageKey,

            id,

            changes
          )
      );
    }

    // ======================================
    // API DATABASE MODE
    // ======================================

    const response =
      await api.patch<ApiResponse<T>>(
        getRecordEndpoint(id),

        changes
      );

    return response.data;
  }

  // ========================================
  // DELETE RECORD
  // ========================================

  async function remove(
    id: string
  ): Promise<boolean> {
    validateId(id);

    // ======================================
    // LOCAL DATABASE MODE
    // ======================================

    if (isLocalMode) {
      return runLocalTransaction(
        (database) =>
          database.remove<T>(
            storageKey,
            id
          )
      );
    }

    // ======================================
    // API DATABASE MODE
    // ======================================

    await api.delete(
      getRecordEndpoint(id)
    );

    return true;
  }

  // ========================================
  // CHECK RECORD EXISTS
  // ========================================

  async function exists(
    id: string
  ): Promise<boolean> {
    const record =
      await getById(id);

    return record !== null;
  }

  // ========================================
  // COUNT TOTAL RECORDS
  // ========================================

  async function count(): Promise<number> {
    const records =
      await getAll();

    return records.length;
  }

  // ========================================
  // SUBSCRIBE TO DATABASE CHANGES
  // ========================================

  function subscribe(
    callback: () => void
  ): () => void {
    if (!isLocalMode) {
      return () => {};
    }

    return localDatabase.subscribe(
      (key) => {
        // Listen for collection changes
        // and multi-collection transactions.

        if (
          key === storageKey ||

          key === "*"
        ) {
          callback();
        }
      }
    );
  }

  // ========================================
  // PUBLIC CRUD SERVICE METHODS
  // ========================================

  return {
    // Initialization

    initialize,

    // Read operations

    getAll,

    getById,

    // Write operations

    create,

    update,

    remove,

    // Utility operations

    exists,

    count,

    // Database subscriptions

    subscribe,
  };
}

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default createCrudService;