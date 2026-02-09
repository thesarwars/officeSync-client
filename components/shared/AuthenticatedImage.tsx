"use client";
import React, { useEffect } from "react";
import Image from "next/image";
import { Loader2 } from "lucide-react";
import { useViewFileQuery } from "@/lib/api/fileApi";
import { AiOutlineFileImage } from "react-icons/ai";

interface AuthenticatedImageProps {
  id: string;
  alt: string;
  className?: string;
  fill?: boolean;
  width?: number;
  height?: number;
  onClick?: () => void;
}

const AuthenticatedImage: React.FC<AuthenticatedImageProps> = ({
  id,
  alt,
  className,
  fill = false,
  width,
  height,
  onClick,
}) => {
  const { data: blobData, isLoading, isError } = useViewFileQuery(id);

  const [objectUrl, setObjectUrl] = React.useState<string | null>(null);
  
  // Manage object URL lifecycle
  useEffect(() => {
    let active = true;

    if (blobData) {
      const url = URL.createObjectURL(blobData as Blob);
      
      // Use a microtask to avoid cascading render warning and ensure lifecycle stability
      Promise.resolve().then(() => {
        if (active) setObjectUrl(url);
      });
      
      return () => {
        active = false;
        URL.revokeObjectURL(url);
        setObjectUrl(null);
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
      width={!fill ? width : undefined}
      height={!fill ? height : undefined}
      className={className}
      onClick={onClick}
      unoptimized
    />
  );
};

export default AuthenticatedImage;
