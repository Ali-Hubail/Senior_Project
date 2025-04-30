"use client";

import type * as React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { NextSSRPlugin } from "@uploadthing/react/next-ssr-plugin";
import { extractRouterConfig } from "uploadthing/server";
import { ourFileRouter } from "@/app/api/uploadthing/core";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* Render NextSSRPlugin as a sibling because it doesn't accept children */}
      <NextSSRPlugin routerConfig={extractRouterConfig(ourFileRouter)} />
      <NextThemesProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
        enableColorScheme
      >
        {children}
      </NextThemesProvider>
    </>
  );
}
