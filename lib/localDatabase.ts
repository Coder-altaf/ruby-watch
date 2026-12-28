import {
  DATABASE_EVENT,
  STORAGE_PREFIX,
} from "@/config/storageKeys";

// ==========================================
// DATABASE RECORD TYPES
// ==========================================

export interface DatabaseRecord {
  id: string;
}

export interface DatabaseChange {
  key: string;
}

// ==========================================
// DATABASE ACCESS INTERFACE
// ==========================================

interface DatabaseAccess {
  exists(key: string): boolean;

  read<T>(
    key: string,
    fallback: T
  ): T;

  write<T>(
    key: string,
    value: T
  ): void;

  clear(key: string): void;
}

// ==========================================
// DATABASE TRANSACTION TYPES
// ==========================================

interface DatabaseJournalEntry {
  key: string;

  before: string | null;

  after: string | null;
}

interface DatabaseJournal {
  id: string;

  status:
    | "prepared"
    | "committed";

  entries: DatabaseJournalEntry[];

  createdAt: string;
}

// ==========================================
// TRANSACTION CONFIGURATION
// ==========================================

const TRANSACTION_JOURNAL_KEY =
  `${STORAGE_PREFIX}database_transaction`;

const DATABASE_LOCK_NAME =
  `${STORAGE_PREFIX}database_lock`;

// ==========================================
// BROWSER VALIDATION
// ==========================================

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function ensureBrowser(): void {
  if (!isBrowser()) {
    throw new Error(
      "LocalStorage is only available in the browser."
    );
  }
}

// ==========================================
// GET BROWSER STORAGE
// ==========================================

function getStorage(): Storage {
  ensureBrowser();

  return window.localStorage;
}

// ==========================================
// VALIDATE STORAGE KEY
// ==========================================

function validateKey(
  key: string
): void {
  if (
    typeof key !== "string" ||
    !key.trim()
  ) {
    throw new Error(
      "Database storage key is required."
    );
  }

  if (
    key === TRANSACTION_JOURNAL_KEY
  ) {
    throw new Error(
      "Reserved database transaction key."
    );
  }
}

// ==========================================
// DATABASE CHANGE NOTIFICATION
// ==========================================

function notifyChange(
  key: string
): void {
  if (!isBrowser()) {
    return;
  }

  window.dispatchEvent(
    new CustomEvent<DatabaseChange>(
      DATABASE_EVENT,

      {
        detail: {
          key,
        },
      }
    )
  );
}

// ==========================================
// SERIALIZE STORAGE VALUE
// ==========================================

function serializeValue<T>(
  value: T
): string {
  const serialized =
    JSON.stringify(value);

  if (
    serialized === undefined
  ) {
    throw new Error(
      "Invalid storage value."
    );
  }

  return serialized;
}

// ==========================================
// PARSE STORAGE VALUE
// ==========================================

function parseValue<T>(
  key: string,

  value: string | null,

  fallback: T
): T {
  if (value === null) {
    return fallback;
  }

  try {
    return JSON.parse(value) as T;
  } catch {
    throw new Error(
      `Invalid LocalStorage data: ${key}`
    );
  }
}

// ==========================================
// NORMALIZE STORAGE ERROR
// ==========================================

function normalizeStorageError(
  error: unknown
): Error {
  if (
    typeof DOMException !==
      "undefined" &&

    error instanceof DOMException &&

    error.name ===
      "QuotaExceededError"
  ) {
    return new Error(
      "LocalStorage is full. Please free some storage."
    );
  }

  if (error instanceof Error) {
    return error;
  }

  return new Error(
    "Unable to complete the database operation."
  );
}

// ==========================================
// WRITE RAW STORAGE VALUE
// ==========================================

function writeRaw(
  storage: Storage,

  key: string,

  value: string | null
): void {
  if (value === null) {
    storage.removeItem(key);

    return;
  }

  storage.setItem(
    key,

    value
  );
}

// ==========================================
// VALIDATE TRANSACTION JOURNAL
// ==========================================

function isJournalEntry(
  value: unknown
): value is DatabaseJournalEntry {
  if (
    typeof value !== "object" ||
    value === null
  ) {
    return false;
  }

  const entry =
    value as Partial<DatabaseJournalEntry>;

  return (
    typeof entry.key === "string" &&

    Boolean(entry.key.trim()) &&

    entry.key !==
      TRANSACTION_JOURNAL_KEY &&

    (
      entry.before === null ||
      typeof entry.before === "string"
    ) &&

    (
      entry.after === null ||
      typeof entry.after === "string"
    )
  );
}

// ==========================================
// READ TRANSACTION JOURNAL
// ==========================================

function readJournal(
  storage: Storage
): DatabaseJournal | null {
  const raw =
    storage.getItem(
      TRANSACTION_JOURNAL_KEY
    );

  if (raw === null) {
    return null;
  }

  let journal: unknown;

  try {
    journal =
      JSON.parse(raw);
  } catch {
    throw new Error(
      "Invalid database transaction journal."
    );
  }

  if (
    typeof journal !== "object" ||
    journal === null
  ) {
    throw new Error(
      "Invalid database transaction journal."
    );
  }

  const record =
    journal as Partial<DatabaseJournal>;

  if (
    typeof record.id !== "string" ||

    !record.id.trim() ||

    (
      record.status !== "prepared" &&
      record.status !== "committed"
    ) ||

    !Array.isArray(
      record.entries
    ) ||

    !record.entries.every(
      isJournalEntry
    ) ||

    typeof record.createdAt !==
      "string"
  ) {
    throw new Error(
      "Invalid database transaction journal."
    );
  }

  const keys =
    record.entries.map(
      (entry) => entry.key
    );

  if (
    new Set(keys).size !==
    keys.length
  ) {
    throw new Error(
      "Duplicate transaction storage keys."
    );
  }

  return record as DatabaseJournal;
}

// ==========================================
// GET CONSISTENT STORAGE VALUE
// ==========================================

function readConsistentRaw(
  storage: Storage,

  key: string
): string | null {
  const journal =
    readJournal(
      storage
    );

  const pendingEntry =
    journal?.entries.find(
      (entry) =>
        entry.key === key
    );

  if (
    journal &&
    pendingEntry
  ) {
    // While a transaction is prepared,
    // return its previous committed data.

    // After commitment, return the new data.

    return journal.status ===
      "committed"
      ? pendingEntry.after
      : pendingEntry.before;
  }

  return storage.getItem(key);
}

// ==========================================
// PROTECT PENDING TRANSACTION WRITES
// ==========================================

function ensureKeyWritable(
  storage: Storage,

  key: string
): void {
  const journal =
    readJournal(storage);

  if (
    journal?.entries.some(
      (entry) =>
        entry.key === key
    )
  ) {
    throw new Error(
      `Database transaction pending for: ${key}. Recover the transaction before updating this collection.`
    );
  }
}

// ==========================================
// CHECK WHETHER KEY EXISTS
// ==========================================

function exists(
  key: string
): boolean {
  if (!isBrowser()) {
    return false;
  }

  validateKey(key);

  return (
    readConsistentRaw(
      getStorage(),

      key
    ) !== null
  );
}

// ==========================================
// READ STORED DATA
// ==========================================

function read<T>(
  key: string,

  fallback: T
): T {
  if (!isBrowser()) {
    return fallback;
  }

  validateKey(key);

  return parseValue(
    key,

    readConsistentRaw(
      getStorage(),

      key
    ),

    fallback
  );
}

// ==========================================
// SAVE DATA
// ==========================================

function write<T>(
  key: string,

  value: T
): void {
  ensureBrowser();

  validateKey(key);

  const storage =
    getStorage();

  try {
    ensureKeyWritable(
      storage,

      key
    );

    const serialized =
      serializeValue(
        value
      );

    writeRaw(
      storage,

      key,

      serialized
    );
  } catch (error) {
    throw normalizeStorageError(
      error
    );
  }

  notifyChange(key);
}

// ==========================================
// INITIALIZE DATA ONLY ONCE
// ==========================================

function seed<T>(
  key: string,

  value: T
): void {
  if (!isBrowser()) {
    return;
  }

  validateKey(key);

  if (!exists(key)) {
    write(
      key,

      value
    );
  }
}

// ==========================================
// REMOVE STORAGE KEY
// ==========================================

function clear(
  key: string
): void {
  ensureBrowser();

  validateKey(key);

  const storage =
    getStorage();

  ensureKeyWritable(
    storage,

    key
  );

  storage.removeItem(key);

  notifyChange(key);
}

// ==========================================
// VALIDATE RECORD
// ==========================================

function validateRecord(
  record: DatabaseRecord
): void {
  if (
    !record ||

    typeof record.id !==
      "string" ||

    !record.id.trim()
  ) {
    throw new Error(
      "Record ID is required."
    );
  }
}

// ==========================================
// VALIDATE COLLECTION RECORDS
// ==========================================

function validateCollection<
  T extends DatabaseRecord
>(
  records: T[]
): void {
  if (
    !Array.isArray(records)
  ) {
    throw new Error(
      "Invalid database collection."
    );
  }

  const ids =
    new Set<string>();

  for (
    const record of records
  ) {
    validateRecord(
      record
    );

    if (
      ids.has(record.id)
    ) {
      throw new Error(
        `Duplicate record ID: ${record.id}`
      );
    }

    ids.add(record.id);
  }
}

// ==========================================
// CREATE REUSABLE CRUD OPERATIONS
// ==========================================

function createCollectionOperations(
  access: DatabaseAccess
) {
  // ========================================
  // GET ALL RECORDS
  // ========================================

  function getAll<
    T extends DatabaseRecord
  >(
    key: string
  ): T[] {
    const records =
      access.read<T[]>(
        key,

        []
      );

    if (
      !Array.isArray(
        records
      )
    ) {
      throw new Error(
        `Invalid database collection: ${key}`
      );
    }

    validateCollection(
      records
    );

    return records;
  }

  // ========================================
  // GET RECORD BY ID
  // ========================================

  function getById<
    T extends DatabaseRecord
  >(
    key: string,

    id: string
  ): T | null {
    return (
      getAll<T>(key).find(
        (item) =>
          item.id === id
      ) ?? null
    );
  }

  // ========================================
  // FIND RECORD
  // ========================================

  function find<
    T extends DatabaseRecord
  >(
    key: string,

    predicate: (
      item: T
    ) => boolean
  ): T | null {
    return (
      getAll<T>(key).find(
        predicate
      ) ?? null
    );
  }

  // ========================================
  // FILTER RECORDS
  // ========================================

  function filter<
    T extends DatabaseRecord
  >(
    key: string,

    predicate: (
      item: T
    ) => boolean
  ): T[] {
    return getAll<T>(
      key
    ).filter(
      predicate
    );
  }

  // ========================================
  // COUNT RECORDS
  // ========================================

  function count<
    T extends DatabaseRecord
  >(
    key: string,

    predicate?: (
      item: T
    ) => boolean
  ): number {
    const records =
      getAll<T>(key);

    return predicate
      ? records.filter(
          predicate
        ).length
      : records.length;
  }

  // ========================================
  // CREATE RECORD
  // ========================================

  function create<
    T extends DatabaseRecord
  >(
    key: string,

    item: T
  ): T {
    ensureBrowser();

    validateRecord(item);

    const records =
      getAll<T>(key);

    const duplicate =
      records.some(
        (record) =>
          record.id === item.id
      );

    if (duplicate) {
      throw new Error(
        `Duplicate record ID: ${item.id}`
      );
    }

    access.write(
      key,

      [...records, item]
    );

    return item;
  }

  // ========================================
  // UPDATE EXISTING RECORD
  // ========================================

  function update<
    T extends DatabaseRecord
  >(
    key: string,

    id: string,

    changes: Partial<
      Omit<T, "id">
    >
  ): T {
    ensureBrowser();

    const records =
      getAll<T>(key);

    const index =
      records.findIndex(
        (record) =>
          record.id === id
      );

    if (index === -1) {
      throw new Error(
        `Record not found: ${id}`
      );
    }

    const updated = {
      ...records[index],

      ...changes,

      id,
    } as T;

    validateRecord(
      updated
    );

    records[index] =
      updated;

    access.write(
      key,

      records
    );

    return updated;
  }

  // ========================================
  // CREATE OR UPDATE RECORD
  // ========================================

  function upsert<
    T extends DatabaseRecord
  >(
    key: string,

    item: T
  ): T {
    ensureBrowser();

    validateRecord(item);

    const existing =
      getById<T>(
        key,

        item.id
      );

    if (!existing) {
      return create(
        key,

        item
      );
    }

    const {
      id,
      ...changes
    } = item;

    return update<T>(
      key,

      id,

      changes as Partial<
        Omit<T, "id">
      >
    );
  }

  // ========================================
  // DELETE RECORD
  // ========================================

  function remove<
    T extends DatabaseRecord
  >(
    key: string,

    id: string
  ): boolean {
    ensureBrowser();

    const records =
      getAll<T>(key);

    const filtered =
      records.filter(
        (record) =>
          record.id !== id
      );

    if (
      filtered.length ===
      records.length
    ) {
      return false;
    }

    access.write(
      key,

      filtered
    );

    return true;
  }

  // ========================================
  // REMOVE MULTIPLE RECORDS
  // ========================================

  function removeMany<
    T extends DatabaseRecord
  >(
    key: string,

    ids: readonly string[]
  ): number {
    ensureBrowser();

    const records =
      getAll<T>(key);

    const selectedIds =
      new Set(ids);

    const remaining =
      records.filter(
        (record) =>
          !selectedIds.has(
            record.id
          )
      );

    const removedCount =
      records.length -
      remaining.length;

    if (
      removedCount > 0
    ) {
      access.write(
        key,

        remaining
      );
    }

    return removedCount;
  }

  // ========================================
  // REPLACE COMPLETE COLLECTION
  // ========================================

  function replaceAll<
    T extends DatabaseRecord
  >(
    key: string,

    records: T[]
  ): void {
    ensureBrowser();

    validateCollection(
      records
    );

    access.write(
      key,

      records
    );
  }

  // ========================================
  // RETURN COLLECTION OPERATIONS
  // ========================================

  return {
    getAll,

    getById,

    find,

    filter,

    count,

    create,

    update,

    upsert,

    remove,

    removeMany,

    replaceAll,
  };
}

// ==========================================
// MAIN DATABASE CRUD OPERATIONS
// ==========================================

const collectionOperations =
  createCollectionOperations({
    exists,

    read,

    write,

    clear,
  });

// ==========================================
// GENERATE UNIQUE ID
// ==========================================

function generateId(
  prefix = "ruby"
): string {
  const safePrefix =
    prefix.trim() || "ruby";

  if (
    typeof globalThis.crypto
      ?.randomUUID ===
    "function"
  ) {
    return (
      `${safePrefix}-${globalThis.crypto.randomUUID()}`
    );
  }

  if (
    typeof globalThis.crypto
      ?.getRandomValues !==
    "function"
  ) {
    throw new Error(
      "Secure ID generation is unavailable."
    );
  }

  const bytes =
    new Uint8Array(16);

  globalThis.crypto.getRandomValues(
    bytes
  );

  const randomId =
    Array.from(bytes)
      .map(
        (byte) =>
          byte
            .toString(16)
            .padStart(2, "0")
      )
      .join("");

  return (
    `${safePrefix}-${randomId}`
  );
}

// ==========================================
// DATABASE TRANSACTION INTERFACE
// ==========================================

export type DatabaseTransaction =
  DatabaseAccess &

  ReturnType<
    typeof createCollectionOperations
  > & {
    generateId:
      typeof generateId;
  };

// ==========================================
// RUN WITH CROSS-TAB DATABASE LOCK
// ==========================================

async function withDatabaseLock<T>(
  callback: () => T
): Promise<T> {
  ensureBrowser();

  const locks =
    window.navigator.locks;

  if (
    !locks ||
    typeof locks.request !==
      "function"
  ) {
    throw new Error(
      "Database transactions require a browser with Web Locks support and a secure context."
    );
  }

  return locks.request(
    DATABASE_LOCK_NAME,

    {
      mode: "exclusive",
    },

    callback
  );
}

// ==========================================
// RECOVER TRANSACTION WITHOUT ACQUIRING
// ANOTHER LOCK
// ==========================================

function recoverTransactionInternal(
  storage: Storage
): boolean {
  const journal =
    readJournal(
      storage
    );

  if (!journal) {
    return false;
  }

  try {
    for (
      const entry of journal.entries
    ) {
      // Prepared transaction:
      // restore previous committed data.

      // Committed transaction:
      // finish applying final data.

      const value =
        journal.status ===
          "committed"
          ? entry.after
          : entry.before;

      writeRaw(
        storage,

        entry.key,

        value
      );
    }

    storage.removeItem(
      TRANSACTION_JOURNAL_KEY
    );
  } catch (error) {
    // Keep the recovery journal if
    // recovery cannot complete.

    throw normalizeStorageError(
      error
    );
  }

  notifyChange("*");

  return true;
}

// ==========================================
// RECOVER INTERRUPTED TRANSACTION
// ==========================================

async function recoverPendingTransaction():
  Promise<boolean> {
  return withDatabaseLock(
    () =>
      recoverTransactionInternal(
        getStorage()
      )
  );
}

// ==========================================
// CHECK PENDING TRANSACTION
// ==========================================

function hasPendingTransaction():
  boolean {
  if (!isBrowser()) {
    return false;
  }

  return Boolean(
    readJournal(
      getStorage()
    )
  );
}

// ==========================================
// MULTI-COLLECTION DATABASE TRANSACTION
// ==========================================

async function transaction<T>(
  keys: readonly string[],

  action: (
    database: DatabaseTransaction
  ) => T
): Promise<T> {
  return withDatabaseLock(
    () => {
      const storage =
        getStorage();

      // Recover an interrupted previous
      // transaction before starting a
      // new one.

      recoverTransactionInternal(
        storage
      );

      const transactionKeys =
        Array.from(
          new Set(keys)
        );

      if (
        transactionKeys.length === 0
      ) {
        throw new Error(
          "At least one database key is required."
        );
      }

      transactionKeys.forEach(
        validateKey
      );

      // ====================================
      // SNAPSHOT EXISTING DATA
      // ====================================

      const originalValues =
        new Map<
          string,
          string | null
        >();

      const stagedValues =
        new Map<
          string,
          string | null
        >();

      for (
        const key of transactionKeys
      ) {
        const currentValue =
          storage.getItem(
            key
          );

        originalValues.set(
          key,

          currentValue
        );

        stagedValues.set(
          key,

          currentValue
        );
      }

      let active = true;

      // ====================================
      // VALIDATE TRANSACTION KEY
      // ====================================

      function checkTransactionKey(
        key: string
      ): void {
        if (!active) {
          throw new Error(
            "Database transaction has ended."
          );
        }

        if (
          !stagedValues.has(
            key
          )
        ) {
          throw new Error(
            `Storage key was not registered for this transaction: ${key}`
          );
        }
      }

      // ====================================
      // TRANSACTION STORAGE ACCESS
      // ====================================

      const access:
        DatabaseAccess = {
          exists(key) {
            checkTransactionKey(
              key
            );

            return (
              stagedValues.get(
                key
              ) !== null
            );
          },

          read<TValue>(
            key: string,

            fallback: TValue
          ): TValue {
            checkTransactionKey(
              key
            );

            return parseValue(
              key,

              stagedValues.get(
                key
              ) ?? null,

              fallback
            );
          },

          write<TValue>(
            key: string,

            value: TValue
          ): void {
            checkTransactionKey(
              key
            );

            stagedValues.set(
              key,

              serializeValue(
                value
              )
            );
          },

          clear(key) {
            checkTransactionKey(
              key
            );

            stagedValues.set(
              key,

              null
            );
          },
        };

      // ====================================
      // TRANSACTION DATABASE OBJECT
      // ====================================

      const transactionDatabase:
        DatabaseTransaction = {
          ...access,

          ...createCollectionOperations(
            access
          ),

          generateId,
        };

      // ====================================
      // EXECUTE TRANSACTION ACTION
      // ====================================

      let result: T;

      try {
        result =
          action(
            transactionDatabase
          );

        // All staged changes must be
        // synchronous. Do not make
        // API requests inside this action.

        if (
          result !== null &&

          (
            typeof result ===
              "object" ||

            typeof result ===
              "function"
          ) &&

          typeof (
            result as {
              then?: unknown;
            }
          ).then === "function"
        ) {
          throw new Error(
            "Database transaction actions must be synchronous."
          );
        }
      } finally {
        active = false;
      }

      // ====================================
      // PREPARE CHANGED VALUES
      // ====================================

      const entries:
        DatabaseJournalEntry[] =
          [];

      for (
        const key of transactionKeys
      ) {
        const before =
          originalValues.get(
            key
          ) ?? null;

        const after =
          stagedValues.get(
            key
          ) ?? null;

        if (
          before !== after
        ) {
          entries.push({
            key,

            before,

            after,
          });
        }
      }

      if (
        entries.length === 0
      ) {
        return result;
      }

      // ====================================
      // CONFLICT DETECTION
      // ====================================

      for (
        const key of transactionKeys
      ) {
        if (
          storage.getItem(
            key
          ) !==
          originalValues.get(
            key
          )
        ) {
          throw new Error(
            `Database data changed during transaction: ${key}`
          );
        }
      }

      // ====================================
      // PREPARE RECOVERY JOURNAL
      // ====================================

      const journal:
        DatabaseJournal = {
          id:
            generateId(
              "transaction"
            ),

          status:
            "prepared",

          entries,

          createdAt:
            new Date()
              .toISOString(),
        };

      let journalWritten =
        false;

      let committed =
        false;

      // ====================================
      // COMMIT ALL CHANGED COLLECTIONS
      // ====================================

      try {
        storage.setItem(
          TRANSACTION_JOURNAL_KEY,

          serializeValue(
            journal
          )
        );

        journalWritten =
          true;

        for (
          const entry of entries
        ) {
          writeRaw(
            storage,

            entry.key,

            entry.after
          );
        }

        storage.setItem(
          TRANSACTION_JOURNAL_KEY,

          serializeValue({
            ...journal,

            status:
              "committed",
          } satisfies DatabaseJournal)
        );

        committed =
          true;
      } catch (error) {
        // ==================================
        // ROLLBACK PARTIAL WRITES
        // ==================================

        if (
          journalWritten &&
          !committed
        ) {
          try {
            for (
              const entry of entries
            ) {
              writeRaw(
                storage,

                entry.key,

                entry.before
              );
            }

            storage.removeItem(
              TRANSACTION_JOURNAL_KEY
            );

            notifyChange("*");
          } catch {
            // Keep the journal available
            // for explicit recovery.

            throw new Error(
              "Database transaction recovery is required. Do not repeat this operation until recovery completes."
            );
          }
        }

        throw normalizeStorageError(
          error
        );
      }

      // ====================================
      // CLEAR COMPLETED JOURNAL
      // ====================================

      if (committed) {
        try {
          storage.removeItem(
            TRANSACTION_JOURNAL_KEY
          );
        } catch {
          // Leave the committed journal
          // for recovery without reporting
          // the committed operation as failed.
        }
      }

      // Notify subscribers only after
      // the full transaction is committed.

      notifyChange("*");

      return result;
    }
  );
}

// ==========================================
// DATABASE SUBSCRIPTIONS
// ==========================================

function subscribe(
  callback: (
    key: string
  ) => void
): () => void {
  if (!isBrowser()) {
    return () => {};
  }

  // ========================================
  // SAME-TAB DATABASE CHANGE
  // ========================================

  const handleLocalChange = (
    event: Event
  ) => {
    const customEvent =
      event as CustomEvent<DatabaseChange>;

    if (
      customEvent.detail?.key
    ) {
      callback(
        customEvent.detail.key
      );
    }
  };

  // ========================================
  // CROSS-TAB DATABASE CHANGE
  // ========================================

  const handleStorageChange = (
    event: StorageEvent
  ) => {
    if (
      event.storageArea !==
      window.localStorage
    ) {
      return;
    }

    // Notify after journal commitment
    // or removal, rather than displaying
    // partially updated collections.

    if (
      event.key ===
      TRANSACTION_JOURNAL_KEY
    ) {
      if (
        event.newValue ===
        null
      ) {
        callback("*");

        return;
      }

      try {
        const journal =
          JSON.parse(
            event.newValue
          ) as DatabaseJournal;

        if (
          journal.status ===
          "committed"
        ) {
          callback("*");
        }
      } catch {
        callback("*");
      }

      return;
    }

    try {
      const journal =
        readJournal(
          window.localStorage
        );

      if (
        journal?.status ===
          "prepared" &&

        journal.entries.some(
          (entry) =>
            entry.key === event.key
        )
      ) {
        return;
      }
    } catch {
      callback("*");

      return;
    }

    callback(
      event.key ?? "*"
    );
  };

  // ========================================
  // REGISTER EVENT LISTENERS
  // ========================================

  window.addEventListener(
    DATABASE_EVENT,

    handleLocalChange
  );

  window.addEventListener(
    "storage",

    handleStorageChange
  );

  // ========================================
  // CLEANUP EVENT LISTENERS
  // ========================================

  return () => {
    window.removeEventListener(
      DATABASE_EVENT,

      handleLocalChange
    );

    window.removeEventListener(
      "storage",

      handleStorageChange
    );
  };
}

// ==========================================
// MAIN LOCAL DATABASE EXPORT
// ==========================================

export const localDatabase = {
  // Storage operations

  exists,

  read,

  write,

  seed,

  clear,

  // Existing & extended CRUD operations

  ...collectionOperations,

  // Unique ID generation

  generateId,

  // Transactions

  transaction,

  hasPendingTransaction,

  recoverPendingTransaction,

  // Event subscriptions

  subscribe,
};

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default localDatabase;