"use client";

import { GenerationProvider } from "@/context/GenerationContext";

export default function Providers({ children }) {
    return (
        <GenerationProvider>
            {children}
        </GenerationProvider>
    );
}
