"use client";

import {
  Home,
  Building2,
  MapPin,
  Phone,
  Pencil,
  Trash2,
  CheckCircle2,
  Plus,
} from "lucide-react";

import { formatAddress } from "@/services/address.service";

import type { Address } from "@/types/address";

interface AddressListProps {
  addresses: Address[];

  onAdd: () => void;
  onEdit: (address: Address) => void;
  onDelete: (address: Address) => void;
  onSetDefault: (address: Address) => void;
}

export default function AddressList({
  addresses,
  onAdd,
  onEdit,
  onDelete,
  onSetDefault,
}: AddressListProps) {
  if (addresses.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[#DED9D3] bg-white px-4 py-7 text-center sm:py-9">

        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F5F1EC]">

          <MapPin
            size={27}
            className="text-[#800020]"
          />

        </div>

        <h2 className="mt-3 text-base font-semibold sm:text-lg">
          No Saved Addresses
        </h2>

        <p className="mx-auto mt-1.5 max-w-xs text-xs leading-relaxed text-gray-500 sm:text-sm">
          Add a delivery address for a faster checkout experience.
        </p>

        <button
          type="button"
          onClick={onAdd}
          className="mx-auto mt-4 flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-[#800020] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#590016] sm:text-sm"
        >
          <Plus size={16} />
          Add New Address
        </button>

      </div>
    );
  }

  return (
    <div className="grid w-full min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">

      {addresses.map((address) => {
        const Icon =
          address.type === "home"
            ? Home
            : address.type === "office"
              ? Building2
              : MapPin;

        return (
          <article
            key={address.id}
            className={`flex min-w-0 flex-col rounded-xl border bg-white p-3.5 shadow-sm transition hover:shadow-md sm:p-4 ${
              address.isDefault
                ? "border-[#D4A64E] ring-1 ring-[#D4A64E]/10"
                : "border-[#DED9D3]"
            }`}
          >

            {/* CARD HEADER */}

            <div className="flex flex-wrap items-center justify-between gap-2">

              <div className="flex min-w-0 items-center gap-2">

                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F5F1EC] text-[#800020]">
                  <Icon size={17} />
                </div>

                <span className="text-sm font-semibold capitalize">
                  {address.type}
                </span>

              </div>

              {address.isDefault && (
                <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-1 text-[11px] font-semibold text-green-700">
                  <CheckCircle2 size={12} />
                  Default
                </span>
              )}

            </div>

            {/* ADDRESS DETAILS */}

            <div className="min-w-0 flex-1 py-3">

              <h3 className="break-words text-sm font-semibold text-[#171717] sm:text-base">
                {address.fullName}
              </h3>

              <p className="mt-1.5 break-words text-xs leading-5 text-gray-600 sm:text-sm">
                {formatAddress(address)}
              </p>

              <div className="mt-2.5 space-y-1.5">

                <p className="flex min-w-0 items-center gap-2 text-xs text-gray-600 sm:text-sm">
                  <Phone
                    size={14}
                    className="shrink-0 text-[#800020]"
                  />

                  <span className="min-w-0 break-all">
                    +91 {address.phone}
                  </span>
                </p>

                {address.alternatePhone && (
                  <p className="flex min-w-0 items-center gap-2 text-xs text-gray-600 sm:text-sm">
                    <Phone
                      size={14}
                      className="shrink-0 text-[#800020]"
                    />

                    <span className="min-w-0 break-all">
                      +91 {address.alternatePhone}
                    </span>
                  </p>
                )}

              </div>

            </div>

            {/* CARD ACTIONS */}

            <div className="flex flex-wrap items-center gap-2 border-t border-[#DED9D3] pt-3">

              <button
                type="button"
                onClick={() => onEdit(address)}
                className="inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-md bg-[#F5F1EC] px-2.5 py-2 text-xs font-semibold text-[#800020] transition hover:bg-[#800020] hover:text-white"
              >
                <Pencil size={13} />
                Edit
              </button>

              <button
                type="button"
                onClick={() => onDelete(address)}
                className="inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-md border border-red-100 bg-red-50 px-2.5 py-2 text-xs font-medium text-red-600 transition hover:bg-red-600 hover:text-white"
              >
                <Trash2 size={13} />
                Delete
              </button>

              {!address.isDefault && (
                <button
                  type="button"
                  onClick={() => onSetDefault(address)}
                  className="inline-flex min-h-9 w-full items-center justify-center gap-1.5 rounded-md border border-[#DED9D3] px-2 py-2 text-xs font-medium text-gray-600 transition hover:border-[#800020] hover:text-[#800020]"
                >
                  <CheckCircle2 size={13} />
                  Set as Default
                </button>
              )}

            </div>

          </article>
        );
      })}

    </div>
  );
}