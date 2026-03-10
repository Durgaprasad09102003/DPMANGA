"use client";

import { Toaster } from "react-hot-toast";

export default function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        style: {
          border: "2px solid black",
          fontWeight: "bold",
        },
      }}
    />
  );
}
