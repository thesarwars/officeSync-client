"use client";
import EmailDetailsComponent from "@/components/modules/dashboard/inbox/EmailDetailsComponent";
import { use } from "react";

interface EmailDetailsPageProps {
  params: Promise<{ id: string }>;
}

const EmailDetailsPage = ({ params }: EmailDetailsPageProps) => {
  const { id } = use(params);
  console.log("Email ID:", id);
  return (
    <>
      {/* Mobile: Full screen email details */}
      <div className="lg:hidden fixed top-16 left-0 right-0 bottom-16 z-40 bg-white">
        <EmailDetailsComponent />
      </div>

      {/* Desktop: Rendered in layout's content area */}
      <div className="hidden lg:block h-full w-full">
        <EmailDetailsComponent />
      </div>
    </>
  );
};

export default EmailDetailsPage;
