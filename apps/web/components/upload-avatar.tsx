"use client";

import type React from "react";

import { useState } from "react";
import { Camera } from "lucide-react";
import { useUploadThing } from "@/lib/uploadthing";

interface UploadAvatarProps {
  currentImage: string;
  onUploadComplete: (url: string) => void;
}

export function UploadAvatar({
  currentImage,
  onUploadComplete,
}: UploadAvatarProps) {
  const [preview, setPreview] = useState<string | null>(null);

  const { startUpload, isUploading: isUploadingFile } = useUploadThing(
    "invoiceUploader",
    {
      onClientUploadComplete: (res) => {
        if (res && res[0]) {
          onUploadComplete(res[0].ufsUrl);
        }
      },
      onUploadError: (error) => {
        console.error("Error uploading file:", error);
      },
    },
  );

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Create local preview
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);

    // Upload the file
    await startUpload([file]);
  };

  const displayImage = preview || currentImage || "/placeholder.svg";

  return (
    <div className="relative">
      <img
        src={displayImage || "/placeholder.svg"}
        alt="Profile avatar"
        className={`h-32 w-32 rounded-full border-4 border-white object-cover shadow-md ${
          isUploadingFile ? "opacity-50" : ""
        }`}
      />
      {isUploadingFile && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent"></div>
        </div>
      )}
      <div className="absolute -bottom-2 -right-2">
        <label className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-emerald-500 text-white shadow-md transition-colors hover:bg-emerald-600">
          <Camera className="h-5 w-5" />
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
            disabled={isUploadingFile}
          />
        </label>
      </div>
    </div>
  );
}
