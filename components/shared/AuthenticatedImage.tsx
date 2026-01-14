"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import { Loader2 } from "lucide-react";
import { useViewFileQuery } from "@/lib/api/fileApi";
import { AiOutlineFileImage } from "react-icons/ai";

interface AuthenticatedImageProps {
  id: string;
  alt: string;
  className?: string;
  fill?: boolean;
}

const AuthenticatedImage: React.FC<AuthenticatedImageProps> = ({
  id,
  alt,
  className,
  fill = false,
}) => {
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const { data: blobData, isLoading, isError } = useViewFileQuery(id);

  useEffect(() => {
    if (blobData) {
      // It is safe to cast here as we know the API returns a blob (the raw image data). It creates a temporary, local URL for that blob
      const url = URL.createObjectURL(blobData as Blob);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setObjectUrl(url);

      return () => {
        URL.revokeObjectURL(url);
      };
    }
  }, [blobData]);

  if (isLoading) {
    return (
      <div className={`flex items-center justify-center bg-gray-100 ${className} ${fill ? "w-full h-full" : ""}`}>
        <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
      </div>
    );
  }

  if (isError || !objectUrl) {
    return (
      <div className={`flex items-center justify-center bg-gray-100 ${className} ${fill ? "w-full h-full" : ""}`}>
        <AiOutlineFileImage className="w-6 h-6 text-gray-300" />
      </div>
    );
  }

  return (
    <Image
      src={objectUrl}
      alt={alt}
      fill={fill}
      className={className}
      unoptimized
    />
  );
};

export default AuthenticatedImage;
