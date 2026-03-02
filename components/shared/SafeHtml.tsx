"use client";
import { useMemo } from "react";
import parse from "html-react-parser";
import DOMPurify from "dompurify";

interface SafeHtmlProps {
  html: string;
  className?: string;
}

const SafeHtml = ({ html, className }: SafeHtmlProps) => {
  const sanitizedHtml = useMemo(() => {
    if (typeof window === "undefined") return html;
    return DOMPurify.sanitize(html);
  }, [html]);

  return <div className={className}>{parse(sanitizedHtml)}</div>;
};

export default SafeHtml;
