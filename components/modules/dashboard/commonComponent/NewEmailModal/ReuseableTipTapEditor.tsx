"use client";
import React, { useEffect } from "react";
import { EditorContent } from "@tiptap/react";
import { useTipTapEditor } from "@/hooks/useTipTapEditor";
import ReuseableTipTapEditorToolbar from "@/components/shared/ReuseableTipTapEditorToolbar";
// import { FaPaperclip } from "react-icons/fa";
import { MdSend } from "react-icons/md";
// import AttachmentPreview, {
//   AttachedFile,
// } from "@/components/modules/dashboard/inbox/FileAttachment/AttachmentPreview";

interface ReuseableTipTapEditorProps {
  content: string;
  onContentChange: (content: string) => void;
  onAttachmentsChange: (attachments: File[]) => void;
  onSend: () => void;
  isLoading?: boolean;
}

const ReuseableTipTapEditor: React.FC<ReuseableTipTapEditorProps> = ({
  content,
  onContentChange,
  // onAttachmentsChange,
  onSend,
  isLoading,
}) => {
  // const [attachments, setAttachments] = useState<AttachedFile[]>([]);

  const editor = useTipTapEditor({
    initialContent: content,
    onUpdate: onContentChange,
    minHeight: "280px",
    maxHeight: "280px",
  });

  useEffect(() => {
    if (editor && content && editor.isEmpty) {
      editor.commands.setContent(content);
    }
  }, [content, editor]);

  // const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
  //   const files = Array.from(e.target.files || []);
  //   const newAttachments: AttachedFile[] = files.map((file) => ({
  //     id: Math.random().toString(36).substring(2, 9),
  //     file,
  //     name: file.name,
  //     size: file.size,
  //     type: file.type,
  //   }));

  //   const updatedAttachments = [...attachments, ...newAttachments];
  //   setAttachments(updatedAttachments);
  //   onAttachmentsChange(updatedAttachments.map((att) => att.file));
  // };

  // const removeAttachment = (id: string) => {
  //   const updatedAttachments = attachments.filter((att) => att.id !== id);
  //   setAttachments(updatedAttachments);
  //   onAttachmentsChange(updatedAttachments.map((att) => att.file));
  // };

  if (!editor) {
    return (
      <div className="w-full p-3.5 rounded-lg border border-gray-200 h-[400px]">
        <div className="animate-pulse bg-gray-200 h-full rounded"></div>
      </div>
    );
  }

  return (
    <div className="w-full  rounded-lg border border-gray-200 h-[400px] flex flex-col">
      {/* Toolbar */}
      <ReuseableTipTapEditorToolbar editor={editor} />

      {/* Editor Body */}
      <div className="h-[280px] p-3.5 overflow-hidden">
        <EditorContent editor={editor} />
      </div>

      {/* Separator */}
      <hr className="border-gray-200 w-full" />

      {/* Bottom Section */}
      <div className="w-full  pt-3.5  flex items-center justify-between px-4">
        {/* <div className="flex items-center gap-4">
          <label className="cursor-pointer">
            <input
              type="file"
              multiple
              onChange={handleFileUpload}
              className="hidden"
            />
            <div className="bg-gray-100 hover:bg-gray-200 p-2 rounded-lg">
              <FaPaperclip className="w-4 h-4 text-gray-600 hover:text-gray-800 " />
            </div>
          </label>
        </div> */}
        <div></div>

        <button
          onClick={onSend}
          disabled={isLoading}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed"
        >
          <MdSend className="w-4 h-4" />
          {isLoading ? "Sending..." : "Send Email"}
        </button>
      </div>

      {/* Attachment Preview - Hidden for now */}
      {/* {attachments.length > 0 && (
        <AttachmentPreview
          attachments={attachments}
          onRemove={removeAttachment}
        />
      )} */}
    </div>
  );
};

export default ReuseableTipTapEditor;
