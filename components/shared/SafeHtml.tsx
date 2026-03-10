"use client";
import { useMemo } from "react";
import parse from "html-react-parser";
import DOMPurify from "dompurify";
import { truncateHtml } from "@/lib/utils/htmlUtils";

interface SafeHtmlProps {
  html: string;
  className?: string;
  isTruncated?: boolean;
  limit?: number;
}

const SafeHtml = ({ html, className, isTruncated, limit }: SafeHtmlProps) => {
  const { processedHtml, wasTruncated } = useMemo(() => {
    if (isTruncated) {
      const result = truncateHtml(html, limit);
      return { processedHtml: result.content, wasTruncated: result.wasTruncated };
    }
    return { processedHtml: html, wasTruncated: false };
  }, [html, isTruncated, limit]);

  const sanitizedHtml = useMemo(() => {
    if (typeof window === "undefined") return processedHtml;
    return DOMPurify.sanitize(processedHtml);
  }, [processedHtml]);

  // We always parse the HTML now because truncateHtml preserves basic tags
  // Always apply prose-simple to ensure headlines and other rich text have proper styles
  return (
    <div className={`${className} prose-simple truncate-preview relative`}>
      <div className="inline">
        {parse(sanitizedHtml)}
        {wasTruncated && (
          <span className="text-gray-400 font-bold tracking-widest ml-1 inline-block" aria-hidden="true">
            ...
          </span>
        )}
      </div>
    </div>
  );
};

export default SafeHtml;
