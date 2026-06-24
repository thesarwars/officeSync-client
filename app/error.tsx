"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, RefreshCw, Home } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8 font-poppins">
      <div className="max-w-md w-full space-y-8 text-center p-8 bg-white rounded-2xl shadow-xl border border-gray-100">
        <div>
          <div className="mx-auto flex items-center justify-center h-20 w-20 rounded-full bg-red-50 mb-6">
            <AlertCircle
              className="h-10 w-10 text-red-600"
              aria-hidden="true"
            />
          </div>
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">
            Something went wrong!
          </h2>
          <p className="mt-4 text-sm text-gray-500 max-w-xs mx-auto">
            An unexpected error has occurred. We apologies for the
            inconvenience. Detailed technical information has been logged.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <button
            onClick={() => reset()}
            className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-semibold rounded-xl text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 transform hover:scale-[1.02]"
          >
            <span className="absolute left-0 inset-y-0 flex items-center pl-3">
              <RefreshCw className="h-4 w-4 text-blue-300 group-hover:text-blue-200 transition-colors" />
            </span>
            Try again
          </button>

          <Link
            href="/"
            className="w-full flex justify-center py-3 px-4 border border-gray-200 text-sm font-semibold rounded-xl text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200"
          >
            <div className="flex items-center gap-2">
              <Home className="h-4 w-4" />
              <span>Back to user Pannel</span>
            </div>
          </Link>
        </div>

        <div className="pt-4">
          <p className="text-[10px] text-gray-400 font-mono tracking-wider uppercase">
            Error ID: {error.digest || "UNKNOWN_ERROR"}
          </p>
        </div>
      </div>
    </div>
  );
}
