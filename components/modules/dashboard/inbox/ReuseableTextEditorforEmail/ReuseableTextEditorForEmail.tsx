import EmailTextEditorHeader from "./EmailTextEditorHeader";
import EmailTextEditorBody from "./EmailTextEditorBody";
import AttachmentPreview, {
  AttachedFile,
} from "../FileAttachment/AttachmentPreview";
import { useRef, useState } from "react";

interface ActionsProps {
  onDiscard: () => void;
  onSend: (content: string, emailData: {
    to: string[];
    cc: string[];
    bcc: string[];
    subject?: string;
    reminder: string | null;
  }, attachments: AttachedFile[]) => void;
  from?: string;
  to?: string;
  initialCc?: string;
  editorType: "reply" | "forward" | "new";
  isSending?: boolean;
  className?: string;
  initialContent?: string;
}

const ReuseableTextEditorForEmail = ({
  onDiscard,
  onSend,
  from,
  to,
  initialCc,
  editorType,
  isSending,
  className,
  initialContent,
}: ActionsProps) => {
  const editorContentRef = useRef("");
  const [attachments, setAttachments] = useState<AttachedFile[]>([]);

  const handleSend = (emailData: {
    to: string[];
    cc: string[];
    bcc: string[];
    subject?: string;
    reminder: string | null;
  }) => {
    // console.log("Sending with attachments:", attachments);
    // console.log("Email data:", emailData);
    onSend(editorContentRef.current, emailData, attachments);
  };

  const handleContentUpdate = (content: string) => {
    editorContentRef.current = content;
  };

  const handleFileSelect = (files: File[]) => {
    const newAttachments: AttachedFile[] = files.map((file) => ({
      id: Math.random().toString(36).substring(2, 9),
      file,
      name: file?.name,
      size: file?.size,
      type: file?.type,
    }));
    setAttachments((prev) => [...prev, ...newAttachments]);
  };

  const handleRemoveAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((att) => att.id !== id));
  };

  return (
    <div className="w-full max-w-full bg-white border-0 border-gray-300 shadow-md rounded-lg pb-5 overflow-hidden">
      <EmailTextEditorHeader
        onDiscard={onDiscard}
        onSend={handleSend}
        from={from}
        to={to}
        initialCc={initialCc}
        editorType={editorType}
        isSending={isSending}
        className={className}
      />
      <div className="p-2">
        <EmailTextEditorBody
          initialContent={initialContent}
          onUpdate={handleContentUpdate}
          onFileSelect={handleFileSelect}
        />
        <AttachmentPreview
          attachments={attachments}
          onRemove={handleRemoveAttachment}
        />
      </div>
    </div>
  );
};

export default ReuseableTextEditorForEmail;
