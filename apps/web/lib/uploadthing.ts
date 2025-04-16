import { generateReactHelpers, generateUploadButton } from "@uploadthing/react";
import { UploadDropzone as UploadDropzoneBase } from "@uploadthing/react";

import type { OurFileRouter } from "@/app/api/uploadthing/core";

// Only export what's actually available in your version
export const { useUploadThing, uploadFiles } =
  generateReactHelpers<OurFileRouter>();

export const UploadDropzone = UploadDropzoneBase;
export const UploadButton = generateUploadButton<OurFileRouter>();
