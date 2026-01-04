"use client";

import React from "react";
import Link from "next/link";
import { FileQuestion, Home, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8 font-poppins">
      <div className="max-w-md w-full space-y-8 text-center p-8 bg-white rounded-2xl shadow-xl border border-gray-100">
        <div className="space-y-4">
          <div className="mx-auto flex items-center justify-center h-24 w-24 rounded-full bg-blue-50 mb-6">
            <FileQuestion className="h-12 w-12 text-blue-600" aria-hidden="true" />
          </div>
          
          <h1 className="text-6xl font-black text-blue-600 tracking-tighter">
            404
          </h1>
          
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">
            Page Not Found
          </h2>
          
          <p className="mt-4 text-sm text-gray-500 max-w-xs mx-auto">
            Sorry, we couldn&apos;t find the page you&apos;re looking for. It might have been moved, deleted, or never existed in the first place.
          </p>
        </div>

        <div className="flex flex-col gap-3 pt-4">
          <Link
            href="/"
            className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-semibold rounded-xl text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 transform hover:scale-[1.02]"
          >
            <div className="flex items-center gap-2">
              <Home className="h-4 w-4" />
              <span>Back to Dashboard</span>
            </div>
          </Link>
          
          <button
            onClick={() => window.history.back()}
            className="w-full flex justify-center py-3 px-4 border border-gray-200 text-sm font-semibold rounded-xl text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200"
          >
            <div className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              <span>Go Back</span>
            </div>
          </button>
        </div>

        <div className="pt-6 border-t border-gray-100">
          <p className="text-[11px] text-gray-400 uppercase tracking-widest font-medium">
            OfficeSync • Error Code 404
          </p>
        </div>
      </div>
    </div>
  );
}
