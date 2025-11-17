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
    <div>
      <EmailDetailsComponent />
    </div>
  );
};

export default EmailDetailsPage;
