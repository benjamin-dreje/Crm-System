"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import { useState } from "react";

export default function QueryProvider({ children, showToaster = true }) {
  // משתמשים ב-useState כדי למנוע יצירה מחדש של הסטייט בכל רינדור של השרת
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 60 * 5, // הנתונים נחשבים "טריים" ל-5 דקות
            refetchOnWindowFocus: false, // מונע קריאות מיותרות לשרת כשעוברים טאב
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {showToaster && (
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 4000,
            style: {
              background: "#1f2937",
              color: "#fff",
            },
          }}
        />
      )}
    </QueryClientProvider>
  );
}
