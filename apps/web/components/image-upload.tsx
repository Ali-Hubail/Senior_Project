"use client";

import { useState, useEffect } from "react";
import { UploadDropzone } from "@uploadthing/react";
import { X } from "lucide-react";
import Image from "next/image";
import { Button } from "@repo/ui/components/button";
import type { OurFileRouter } from "@/app/api/uploadthing/core";

interface ImageUploadProps {
  onChange: (url?: string) => void;
  value: string;
}

export const ImageUpload = ({ onChange, value }: ImageUploadProps) => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) return null;

  return (
    <div className="space-y-4 w-full">
      <div className="flex flex-col items-center justify-center w-full">
        {value ? (
          <div className="relative w-full h-64">
            <div className="absolute top-2 right-2 z-10">
              <Button
                type="button"
                onClick={() => onChange("")}
                variant="destructive"
                size="icon"
                className="h-8 w-8 rounded-full"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <Image
              fill
              className="object-cover rounded-lg"
              alt="Event image"
              src={value || "/placeholder.svg"}
            />
          </div>
        ) : (
          <div className="w-full">
            <UploadDropzone<OurFileRouter, "imageUploader">
              endpoint="imageUploader"
              onClientUploadComplete={(res) => {
                // Note: Access the fileUrl from the output property.
                onChange(res?.[0]?.output?.fileUrl);
              }}
              onUploadError={(error: Error) => {
                console.error(error);
              }}
              className="h-64 border-dashed border-2 border-gray-300 rounded-lg flex flex-col items-center justify-center bg-gray-50 hover:bg-gray-100 transition cursor-pointer ut-label:text-[#14AE5C] ut-allowed-content:text-gray-500"
            />
          </div>
        )}
      </div>
    </div>
  );
};
