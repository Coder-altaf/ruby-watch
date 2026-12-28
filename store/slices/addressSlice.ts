import {
  createSlice,
  createSelector,
  nanoid,
  type PayloadAction,
} from "@reduxjs/toolkit";

import type {
  Address,
  AddressState,
  CreateAddressPayload,
  UpdateAddressPayload,
} from "@/types/address";

// ==========================================
// RUBY WATCH — ADDRESS MANAGEMENT
// ==========================================

// ==========================================
// TYPES
// ==========================================

export interface AddressActionPayload {
  id: string;
  userId?: string;
}

export type AddressTargetPayload =
  | string
  | AddressActionPayload;

export type ScopedUpdateAddressPayload =
  UpdateAddressPayload & {
    userId?: string;
  };

interface PreparedUpdateAddressPayload
  extends ScopedUpdateAddressPayload {
  updatedAt: string;
}

interface AddressRootState {
  address: AddressState;

  auth?: {
    user?: {
      id: string;
    } | null;
  };
}

// ==========================================
// INITIAL STATE
// ==========================================

const initialState: AddressState = {
  addresses: [],

  selectedAddressId: null,

  loading: false,

  error: null,

  successMessage: null,
};

// ==========================================
// COMMON HELPERS
// ==========================================

function normalizeUserId(
  userId?: string,
): string | undefined {
  return userId?.trim() || undefined;
}

function belongsToUser(
  address: Address,

  userId?: string,
): boolean {
  return (
    normalizeUserId(address.userId) ===
    normalizeUserId(userId)
  );
}

function resetMessages(
  state: AddressState,
): void {
  state.error = null;
  state.successMessage = null;
}

// ==========================================
// ADDRESS VALIDATION
// ==========================================

function validateAddress(
  address: CreateAddressPayload,
): string | null {
  if (!address.fullName?.trim()) {
    return "Full name is required.";
  }

  if (
    !/^[6-9]\d{9}$/.test(
      address.phone?.trim() ?? "",
    )
  ) {
    return "Please enter a valid mobile number.";
  }

  if (
    address.alternatePhone?.trim() &&

    !/^[6-9]\d{9}$/.test(
      address.alternatePhone.trim(),
    )
  ) {
    return "Invalid alternate mobile number.";
  }

  if (!address.addressLine1?.trim()) {
    return "Address is required.";
  }

  if (!address.city?.trim()) {
    return "City is required.";
  }

  if (!address.state?.trim()) {
    return "State is required.";
  }

  if (
    !/^[1-9]\d{5}$/.test(
      address.pincode?.trim() ?? "",
    )
  ) {
    return "Please enter a valid 6-digit pincode.";
  }

  if (
    address.country &&

    address.country.trim().toLowerCase() !==
      "india"
  ) {
    return "Currently, only Indian addresses are supported.";
  }

  if (
    !["home", "office", "other"].includes(
      address.type,
    )
  ) {
    return "Invalid address type.";
  }

  return null;
}

// ==========================================
// NORMALIZE ADDRESS COLLECTION
// ==========================================

function normalizeAddresses(
  state: AddressState,
): void {
  if (state.addresses.length === 0) {
    state.selectedAddressId = null;

    return;
  }

  // Maintain one default address
  // for each customer or guest.

  const groupedAddresses = new Map<
    string | undefined,
    Address[]
  >();

  for (const address of state.addresses) {
    const owner = normalizeUserId(
      address.userId,
    );

    const group =
      groupedAddresses.get(owner) ?? [];

    group.push(address);

    groupedAddresses.set(owner, group);
  }

  for (const addresses of groupedAddresses.values()) {
    const defaultAddress =
      addresses.find(
        (address) => address.isDefault,
      ) ?? addresses[0];

    for (const address of addresses) {
      address.isDefault =
        address.id === defaultAddress.id;
    }
  }

  const selectedExists =
    state.addresses.some(
      (address) =>
        address.id ===
        state.selectedAddressId,
    );

  if (!selectedExists) {
    state.selectedAddressId =
      state.addresses.find(
        (address) => address.isDefault,
      )?.id ??

      state.addresses[0]?.id ??

      null;
  }
}

// ==========================================
// FIND TARGET ADDRESS
// ==========================================

function findAddressIndex(
  state: AddressState,

  payload: AddressTargetPayload,
): number {
  // Maintain compatibility with
  // older string-based Redux actions.

  if (typeof payload === "string") {
    return state.addresses.findIndex(
      (address) => address.id === payload,
    );
  }

  return state.addresses.findIndex(
    (address) =>
      address.id === payload.id &&

      belongsToUser(
        address,

        payload.userId,
      ),
  );
}

// ==========================================
// SET SELECTED ADDRESS HELPER
// ==========================================

function selectAddress(
  state: AddressState,

  payload: AddressTargetPayload,
): void {
  resetMessages(state);

  const index = findAddressIndex(
    state,

    payload,
  );

  if (index === -1) {
    state.error = "Address not found.";

    return;
  }

  state.selectedAddressId =
    state.addresses[index].id;
}

// ==========================================
// ADDRESS SLICE
// ==========================================

const addressSlice = createSlice({
  name: "address",

  initialState,

  reducers: {
    // ======================================
    // ADD ADDRESS
    // ======================================

    addAddress: {
      reducer: (
        state,

        action: PayloadAction<Address>,
      ) => {
        resetMessages(state);

        const address = action.payload;

        const validationError =
          validateAddress(address);

        if (validationError) {
          state.error = validationError;

          return;
        }

        const customerAddresses =
          state.addresses.filter(
            (item) =>
              belongsToUser(
                item,

                address.userId,
              ),
          );

        const isFirstAddress =
          customerAddresses.length === 0;

        const isDefault =
          isFirstAddress ||

          address.isDefault;

        if (isDefault) {
          state.addresses.forEach(
            (item) => {
              if (
                belongsToUser(
                  item,

                  address.userId,
                )
              ) {
                item.isDefault = false;
              }
            },
          );
        }

        state.addresses.push({
          ...address,

          isDefault,
        });

        // Select the newly created address.
        // AddressPage needs this ID after saving.

        state.selectedAddressId =
          address.id;

        normalizeAddresses(state);

        state.successMessage =
          "Address added successfully.";
      },

      prepare: (
        payload: CreateAddressPayload,
      ) => ({
        payload: {
          ...payload,

          id: nanoid(),

          userId: normalizeUserId(
            payload.userId,
          ),

          fullName:
            payload.fullName.trim(),

          phone:
            payload.phone.trim(),

          alternatePhone:
            payload.alternatePhone?.trim(),

          addressLine1:
            payload.addressLine1.trim(),

          addressLine2:
            payload.addressLine2?.trim(),

          landmark:
            payload.landmark?.trim(),

          city:
            payload.city.trim(),

          state:
            payload.state.trim(),

          pincode:
            payload.pincode.trim(),

          country:
            payload.country?.trim() ||
            "India",

          isDefault:
            payload.isDefault ?? false,

          createdAt:
            new Date().toISOString(),
        } satisfies Address,
      }),
    },

    // ======================================
    // UPDATE ADDRESS
    // ======================================

    updateAddress: {
      reducer: (
        state,

        action: PayloadAction<
          PreparedUpdateAddressPayload
        >,
      ) => {
        resetMessages(state);

        const {
          id,

          userId,

          data,

          updatedAt,
        } = action.payload;

        const hasOwner =
          Object.prototype.hasOwnProperty.call(
            action.payload,

            "userId",
          );

        const index = findAddressIndex(
          state,

          hasOwner
            ? {
                id,

                userId,
              }
            : id,
        );

        if (index === -1) {
          state.error =
            "Address not found.";

          return;
        }

        const existingAddress =
          state.addresses[index];

        const updatedAddress: Address = {
          ...existingAddress,

          ...data,

          // Preserve the original identity.

          id: existingAddress.id,

          userId:
            existingAddress.userId,

          createdAt:
            existingAddress.createdAt,

          isDefault:
            data.isDefault ??
            existingAddress.isDefault,

          updatedAt,
        };

        const validationError =
          validateAddress(updatedAddress);

        if (validationError) {
          state.error =
            validationError;

          return;
        }

        if (updatedAddress.isDefault) {
          state.addresses.forEach(
            (address) => {
              if (
                belongsToUser(
                  address,

                  updatedAddress.userId,
                )
              ) {
                address.isDefault =
                  false;
              }
            },
          );
        }

        state.addresses[index] =
          updatedAddress;

        normalizeAddresses(state);

        state.successMessage =
          "Address updated successfully.";
      },

      prepare: (
        payload: ScopedUpdateAddressPayload,
      ) => ({
        payload: {
          ...payload,

          updatedAt:
            new Date().toISOString(),
        },
      }),
    },

    // ======================================
    // DELETE ADDRESS
    // ======================================

    deleteAddress: (
      state,

      action: PayloadAction<
        AddressTargetPayload
      >,
    ) => {
      resetMessages(state);

      const index = findAddressIndex(
        state,

        action.payload,
      );

      if (index === -1) {
        state.error =
          "Address not found.";

        return;
      }

      const deletedAddress =
        state.addresses[index];

      const wasSelected =
        state.selectedAddressId ===
        deletedAddress.id;

      const owner =
        deletedAddress.userId;

      state.addresses.splice(index, 1);

      if (wasSelected) {
        const remainingAddresses =
          state.addresses.filter(
            (address) =>
              belongsToUser(
                address,

                owner,
              ),
          );

        state.selectedAddressId =
          remainingAddresses.find(
            (address) =>
              address.isDefault,
          )?.id ??

          remainingAddresses[0]?.id ??

          null;
      }

      normalizeAddresses(state);

      state.successMessage =
        "Address deleted successfully.";
    },

    // ======================================
    // SET DEFAULT ADDRESS
    // ======================================

    setDefaultAddress: (
      state,

      action: PayloadAction<
        AddressTargetPayload
      >,
    ) => {
      resetMessages(state);

      const index = findAddressIndex(
        state,

        action.payload,
      );

      if (index === -1) {
        state.error =
          "Address not found.";

        return;
      }

      const selected =
        state.addresses[index];

      state.addresses.forEach(
        (address) => {
          if (
            belongsToUser(
              address,

              selected.userId,
            )
          ) {
            address.isDefault =
              address.id === selected.id;
          }
        },
      );

      state.successMessage =
        "Default address updated.";
    },

    // ======================================
    // SET SELECTED ADDRESS
    // ======================================

    setSelectedAddress: (
      state,

      action: PayloadAction<
        AddressTargetPayload
      >,
    ) => {
      selectAddress(
        state,

        action.payload,
      );
    },

    // ======================================
    // LEGACY DELIVERY ADDRESS ACTION
    // ======================================

    selectDeliveryAddress: (
      state,

      action: PayloadAction<
        AddressTargetPayload
      >,
    ) => {
      selectAddress(
        state,

        action.payload,
      );
    },

    // ======================================
    // RESTORE SAVED ADDRESSES
    // ======================================

    hydrateAddresses: (
      state,

      action: PayloadAction<{
        addresses: Address[];

        selectedAddressId?: string | null;
      }>,
    ) => {
      const uniqueAddresses =
        new Map<string, Address>();

      action.payload.addresses.forEach(
        (address) => {
          if (
            typeof address.id ===
              "string" &&

            address.id.trim()
          ) {
            uniqueAddresses.set(
              address.id,

              address,
            );
          }
        },
      );

      state.addresses = Array.from(
        uniqueAddresses.values(),
      );

      state.selectedAddressId =
        action.payload.selectedAddressId ??
        null;

      state.loading = false;

      resetMessages(state);

      normalizeAddresses(state);
    },

    // ======================================
    // CLEAR SELECTED ADDRESS
    // ======================================

    clearSelectedAddress: (
      state,
    ) => {
      state.selectedAddressId = null;
    },

    // ======================================
    // CLEAR ALL ADDRESSES
    // ======================================

    clearAddresses: () => ({
      ...initialState,

      addresses: [],
    }),

    // ======================================
    // LOADING MANAGEMENT
    // ======================================

    setAddressLoading: (
      state,

      action: PayloadAction<boolean>,
    ) => {
      state.loading =
        action.payload;
    },

    // ======================================
    // ERROR MANAGEMENT
    // ======================================

    setAddressError: (
      state,

      action: PayloadAction<
        string | null
      >,
    ) => {
      state.error =
        action.payload;
    },

    clearAddressError: (
      state,
    ) => {
      state.error = null;
    },

    // ======================================
    // SUCCESS MESSAGE
    // ======================================

    clearAddressSuccess: (
      state,
    ) => {
      state.successMessage = null;
    },

    clearAddressMessages: (
      state,
    ) => {
      resetMessages(state);
    },
  },
});

// ==========================================
// EXPORT REDUX ACTIONS
// ==========================================

export const {
  addAddress,

  updateAddress,

  deleteAddress,

  setDefaultAddress,

  setSelectedAddress,

  selectDeliveryAddress,

  hydrateAddresses,

  clearSelectedAddress,

  clearAddresses,

  setAddressLoading,

  setAddressError,

  clearAddressError,

  clearAddressSuccess,

  clearAddressMessages,
} = addressSlice.actions;

// ==========================================
// ADDRESS STATE SELECTOR
// ==========================================

export const selectAddressState = (
  state: AddressRootState,
): AddressState => state.address;

// ==========================================
// RAW ADDRESS COLLECTION SELECTOR
// ==========================================

const selectAllStoredAddresses = (
  state: AddressRootState,
): Address[] =>
  state.address.addresses;

// ==========================================
// CURRENT ADDRESS OWNER
// ==========================================

const selectAddressOwner = (
  state: AddressRootState,
): string | undefined =>
  state.auth?.user?.id;

const selectHasAuthState = (
  state: AddressRootState,
): boolean =>
  state.auth !== undefined;

// ==========================================
// CUSTOMER ADDRESSES
// ==========================================

export const selectAddresses =
  createSelector(
    [
      selectAllStoredAddresses,

      selectAddressOwner,

      selectHasAuthState,
    ],

    (
      addresses,

      userId,

      hasAuthState,
    ): Address[] => {
      if (!hasAuthState) {
        return addresses;
      }

      return addresses.filter(
        (address) =>
          belongsToUser(
            address,

            userId,
          ),
      );
    },
  );

// ==========================================
// ADDRESS COUNT
// ==========================================

export const selectAddressCount = (
  state: AddressRootState,
): number =>
  selectAddresses(state).length;

// ==========================================
// SELECTED ADDRESS ID
// ==========================================

export const selectSelectedAddressId = (
  state: AddressRootState,
): string | null =>
  state.address.selectedAddressId;

// ==========================================
// SELECTED ADDRESS
// ==========================================

export const selectSelectedAddress =
  createSelector(
    [
      selectAddresses,

      selectSelectedAddressId,
    ],

    (
      addresses,

      selectedAddressId,
    ): Address | null =>
      addresses.find(
        (address) =>
          address.id ===
          selectedAddressId,
      ) ?? null,
  );

// ==========================================
// CURRENT ADDRESS
// ==========================================

export const selectCurrentAddress =
  selectSelectedAddress;

// ==========================================
// DEFAULT ADDRESS
// ==========================================

export const selectDefaultAddress =
  createSelector(
    [selectAddresses],

    (addresses): Address | null =>
      addresses.find(
        (address) =>
          address.isDefault,
      ) ?? null,
  );

// ==========================================
// GET ADDRESS BY ID
// ==========================================

export const selectAddressById = (
  state: AddressRootState,

  id: string,
): Address | null =>
  selectAddresses(state).find(
    (address) =>
      address.id === id,
  ) ?? null;

// ==========================================
// LOADING SELECTOR
// ==========================================

export const selectAddressLoading = (
  state: AddressRootState,
): boolean =>
  state.address.loading;

// ==========================================
// ERROR SELECTOR
// ==========================================

export const selectAddressError = (
  state: AddressRootState,
): string | null =>
  state.address.error;

// ==========================================
// SUCCESS SELECTOR
// ==========================================

export const selectAddressSuccess = (
  state: AddressRootState,
): string | null =>
  state.address.successMessage;

// ==========================================
// DELIVERY PINCODE SELECTOR
// ==========================================

export const selectDeliveryPincode = (
  state: AddressRootState,
): string =>
  selectSelectedAddress(state)?.pincode ??
  "";

// ==========================================
// EXPORT REDUCER
// ==========================================

export default addressSlice.reducer;