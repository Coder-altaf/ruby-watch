"use client";

import { useState } from "react";
import Link from "next/link";

import {
  ArrowLeft,
  Plus,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  Trash2,
} from "lucide-react";

import AddressForm from "./AddressForm";
import AddressList from "./AddressList";

import {
  useAppDispatch,
  useAppSelector,
  useAppStore,
} from "@/store/hooks";

import {
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
  selectAddresses,
  selectAddressError,
  selectAddressSuccess,
  clearAddressMessages,
} from "@/store/slices/addressSlice";

import {
  selectUser,
  selectIsAuthInitialized,
} from "@/store/slices/authSlice";

import { sortAddresses } from "@/services/address.service";

import type {
  Address,
  CreateAddressPayload,
} from "@/types/address";

// ==========================================
// ADDRESSES PAGE
// ==========================================

export default function AddressesPage() {
  const user = useAppSelector(selectUser);

  const initialized = useAppSelector(
    selectIsAuthInitialized,
  );

  if (!initialized) {
    return (
      <div
        role="status"
        className="flex min-h-48 items-center justify-center"
      >
        <Loader2
          size={26}
          className="animate-spin text-[#800020]"
        />
      </div>
    );
  }

  if (!user || !user.isActive) {
    return (
      <div className="rounded-xl border border-[#DED9D3] bg-white p-5 text-center sm:p-7">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F5F1EC]">
          <MapPin
            size={27}
            className="text-[#800020]"
          />
        </div>

        <h2 className="mt-3 text-lg font-semibold">
          Sign In Required
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          Please sign in to manage your saved addresses.
        </p>

        <Link
          href="/login"
          className="mt-4 inline-flex min-h-10 items-center justify-center rounded-lg bg-[#800020] px-5 py-2 text-sm font-medium text-white hover:bg-[#590016]"
        >
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <AddressManager
      key={user.id}
      userId={user.id}
      fullName={`${user.firstName} ${user.lastName}`.trim()}
      phone={user.phone ?? ""}
    />
  );
}

// ==========================================
// ADDRESS MANAGER
// ==========================================

interface AddressManagerProps {
  userId: string;
  fullName: string;
  phone: string;
}

function AddressManager({
  userId,
  fullName,
  phone,
}: AddressManagerProps) {
  const dispatch = useAppDispatch();
  const store = useAppStore();

  const allAddresses = useAppSelector(selectAddresses);

  const error = useAppSelector(selectAddressError);

  const success = useAppSelector(selectAddressSuccess);

  const addresses = allAddresses.filter(
    (address) => address.userId === userId,
  );

  const [showForm, setShowForm] = useState(false);

  const [editingAddress, setEditingAddress] =
    useState<Address | null>(null);

  const [deletingAddress, setDeletingAddress] =
    useState<Address | null>(null);

  const [sessionError, setSessionError] = useState("");

  // ========================================
  // SESSION VALIDATION
  // ========================================

  function checkSession() {
    const currentUser = store.getState().auth.user;

    if (
      !currentUser?.isActive ||
      currentUser.id !== userId
    ) {
      setSessionError(
        "Your session has changed. Please sign in again.",
      );

      return false;
    }

    setSessionError("");
    return true;
  }

  // ========================================
  // ADD ADDRESS
  // ========================================

  function handleAdd() {
    if (!checkSession()) return;

    dispatch(clearAddressMessages());

    setEditingAddress(null);
    setDeletingAddress(null);
    setShowForm(true);
  }

  // ========================================
  // EDIT ADDRESS
  // ========================================

  function handleEdit(address: Address) {
    if (
      !checkSession() ||
      address.userId !== userId
    ) {
      return;
    }

    dispatch(clearAddressMessages());

    setDeletingAddress(null);
    setEditingAddress(address);
    setShowForm(true);
  }

  function handleClose() {
    setShowForm(false);
    setEditingAddress(null);
  }

  // ========================================
  // SAVE ADDRESS
  // ========================================

  function handleSave(payload: CreateAddressPayload) {
    if (!checkSession()) return;

    const { userId: _owner, ...data } = payload;

    if (editingAddress) {
      if (editingAddress.userId !== userId) return;

      dispatch(
        updateAddress({
          id: editingAddress.id,
          userId,
          data,
        }),
      );
    } else {
      dispatch(
        addAddress({
          ...data,
          userId,
        }),
      );
    }

    if (!store.getState().address.error) {
      handleClose();
    }
  }

  // ========================================
  // DELETE ADDRESS
  // ========================================

  function handleDelete() {
    if (
      !deletingAddress ||
      !checkSession() ||
      deletingAddress.userId !== userId
    ) {
      return;
    }

    dispatch(
      deleteAddress({
        id: deletingAddress.id,
        userId,
      }),
    );

    if (!store.getState().address.error) {
      if (editingAddress?.id === deletingAddress.id) {
        handleClose();
      }

      setDeletingAddress(null);
    }
  }

  // ========================================
  // DEFAULT ADDRESS
  // ========================================

  function handleSetDefault(address: Address) {
    if (
      !checkSession() ||
      address.userId !== userId
    ) {
      return;
    }

    dispatch(
      setDefaultAddress({
        id: address.id,
        userId,
      }),
    );
  }

  return (
    <div className="w-full min-w-0 space-y-3 text-[#171717] sm:space-y-4">

      {/* COMPACT HEADER */}

      <header className="rounded-xl bg-gradient-to-r from-[#590016] via-[#800020] to-[#A52A48] p-3.5 text-white sm:p-5">

        <Link
          href="/account"
          className="mb-2 inline-flex items-center gap-1.5 text-xs text-white/80 hover:text-white"
        >
          <ArrowLeft size={14} />
          My Account
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-3">

          <div className="min-w-0">

            <h1 className="font-serif text-xl font-semibold sm:text-2xl">
              My Addresses
            </h1>

            <p className="mt-1 text-xs leading-relaxed text-white/80 sm:text-sm">
              Manage your saved delivery addresses.
            </p>

          </div>

          <button
            type="button"
            onClick={handleAdd}
            className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-[#800020] transition hover:bg-[#F5F1EC] sm:w-auto sm:text-sm"
          >
            <Plus size={16} />
            Add Address
          </button>

        </div>
      </header>

      {/* ERROR MESSAGE */}

      {(error || sessionError) && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 sm:text-sm"
        >
          <AlertCircle
            size={17}
            className="mt-0.5 shrink-0"
          />

          <p className="min-w-0 flex-1 break-words">
            {sessionError || error}
          </p>

          <button
            type="button"
            aria-label="Dismiss error"
            onClick={() => {
              setSessionError("");
              dispatch(clearAddressMessages());
            }}
            className="shrink-0"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* SUCCESS MESSAGE */}

      {success && !sessionError && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-xs text-green-700 sm:text-sm"
        >
          <CheckCircle2
            size={17}
            className="shrink-0"
          />

          <p className="min-w-0 flex-1 break-words">
            {success}
          </p>

          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() =>
              dispatch(clearAddressMessages())
            }
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* ADDRESS FORM */}

      {showForm && (
        <AddressForm
          key={editingAddress?.id ?? "new-address"}
          address={editingAddress ?? undefined}
          fullName={fullName}
          phone={phone}
          onSave={handleSave}
          onCancel={handleClose}
        />
      )}

      {/* DELETE CONFIRMATION */}

      {deletingAddress && (
        <section className="rounded-xl border border-red-200 bg-white p-3.5 shadow-sm sm:p-4">

          <div className="flex items-start gap-3">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
              <Trash2 size={19} />
            </div>

            <div className="min-w-0 flex-1">

              <h3 className="text-sm font-semibold sm:text-base">
                Delete Address?
              </h3>

              <p className="mt-1 break-words text-xs leading-relaxed text-gray-500 sm:text-sm">
                Are you sure you want to delete the{" "}
                {deletingAddress.type} address of{" "}
                {deletingAddress.fullName}?
              </p>

              <p className="mt-2 break-words text-xs text-gray-500">
                {deletingAddress.addressLine1},{" "}
                {deletingAddress.city}
              </p>

            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:justify-end">

            <button
              type="button"
              onClick={() => setDeletingAddress(null)}
              className="min-h-10 rounded-lg border border-[#DED9D3] px-4 py-2 text-xs font-medium hover:bg-gray-50 sm:text-sm"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleDelete}
              className="min-h-10 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 sm:text-sm"
            >
              Delete Address
            </button>

          </div>
        </section>
      )}

      {/* SAVED ADDRESSES */}

      <div className="flex flex-wrap items-center justify-between gap-2">

        <h2 className="text-sm font-semibold sm:text-base">
          Saved Addresses
        </h2>

        <span className="rounded-full bg-[#F5F1EC] px-2.5 py-1 text-xs font-medium text-[#800020]">
          {addresses.length}{" "}
          {addresses.length === 1
            ? "Address"
            : "Addresses"}
        </span>

      </div>

      <AddressList
        addresses={sortAddresses(addresses)}
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={setDeletingAddress}
        onSetDefault={handleSetDefault}
      />

    </div>
  );
}