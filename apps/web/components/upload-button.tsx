"use client";

import type React from "react";
import { useState, useRef } from "react";
import { useUploadThing } from "@/lib/uploadthing";
import { Upload, X } from "lucide-react";
import { set } from "date-fns";

interface UploadButtonProps {
  isUploading?: boolean;
  setValue: (file: File | undefined) => void;
  value?: File | undefined;
}

export function UploadButton({
  setValue,
  value,
  isUploading,
}: UploadButtonProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setValue(file);
  };

  return (
    <div className="space-y-4 w-full">
      {value ? (
        <div className="relative w-full h-64 bg-gray-100 rounded-lg overflow-hidden">
          <button
            type="button"
            className="absolute top-2 right-2 z-10 h-8 w-8 rounded-full bg-red-500 text-white flex items-center justify-center"
            onClick={() => setValue(undefined)}
          >
            <X className="h-4 w-4" />
          </button>
          <div>
            <span>
              {value.name.length > 20
                ? `${value.name.slice(0, 20)}...`
                : value.name}
            </span>
          </div>
        </div>
      ) : (
        <div className="relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50 hover:bg-gray-100 transition">
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            <Upload className="w-10 h-10 mb-3 text-[#14AE5C]" />
            <p className="mb-2 text-sm text-gray-500">
              <span className="font-semibold">Click to upload</span> or drag and
              drop
            </p>
            <p className="text-xs text-gray-500">PNG, JPG, GIF up to 4MB</p>
          </div>
          <input
            ref={fileInputRef}
            id="dropzone-file"
            type="file"
            className="hidden"
            accept="image/*"
            onChange={handleFileChange}
            disabled={isUploading}
          />
          <label
            htmlFor="dropzone-file"
            className="cursor-pointer w-full h-full absolute top-0 left-0"
          >
            <span className="sr-only">Upload file</span>
          </label>
          {isUploading && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#14AE5C]"></div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
