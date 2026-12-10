"use client";
import * as React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";
function ThemeProvider({ children, ...props }) {
    return (<NextThemesProvider attribute="class" defaultTheme="light" forcedTheme="light" enableSystem={false} disableTransitionOnChange {...props}>
      {children}
    </NextThemesProvider>);
}
export { ThemeProvider };
