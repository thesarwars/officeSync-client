"use client";
import React, { useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  TaskItem,
  TaskList,
  BulletList,
  ListItem,
  OrderedList,
} from "@tiptap/extension-list";
import Text from "@tiptap/extension-text";
import Link from "@tiptap/extension-link";
import Heading from "@tiptap/extension-heading";
import Paragraph from "@tiptap/extension-paragraph";
import Underline from "@tiptap/extension-underline";
import { TextStyle, Color } from "@tiptap/extension-text-style";
import TextAlign from "@tiptap/extension-text-align";
import Bold from "@tiptap/extension-bold";
import Italic from "@tiptap/extension-italic";
import { EditorToolbar } from "./Reply/EditorToolbar";
import { ReplyActions } from "./Reply/ReplyActions";

interface ReplyCardProps {
  toEmail?: string;
  onSend?: (content: string) => void;
  onDiscard: () => void;
}

const ReplyCardComponent: React.FC<ReplyCardProps> = ({
  toEmail = "support@officesync.com",
  onSend,
  onDiscard,
}) => {
  const [hasContent, setHasContent] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        bulletList: {
          HTMLAttributes: {
            class: "list-disc ml-6 my-2",
          },
        },
        orderedList: {
          HTMLAttributes: {
            class: "list-decimal ml-6 my-2",
          },
        },
        heading: {
          levels: [1, 2, 3],
        },
        paragraph: {
          HTMLAttributes: {
            class: "mb-2",
          },
        },
      }),
      Bold,
      Italic,
      Underline,
      Text,
      Paragraph,
      Color,
      TextStyle,
      TextAlign.configure({
        types: ["heading", "paragraph"],
        alignments: ["left", "center", "right", "justify"],
      }),
      BulletList,
      OrderedList,
      ListItem,
      TaskList.configure({
        HTMLAttributes: {
          class: "list-none ml-0 my-2",
        },
      }),
      TaskItem.configure({
        nested: true,
        HTMLAttributes: {
          class: "flex items-start gap-2 mb-1",
        },
      }),
      Heading.configure({
        levels: [1, 2, 3],
        HTMLAttributes: {
          class: "font-bold mb-2",
        },
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "text-blue-600 underline hover:text-blue-800",
        },
      }),
    ],
    content: "",
    editorProps: {
      attributes: {
        class:
          "prose prose-sm focus:outline-none min-h-[200px] max-h-[400px] overflow-y-auto p-4 max-w-none",
      },
    },
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      const content = editor.getHTML();
      setHasContent(content !== "<p></p>" && content.trim() !== "");
    },
  });

  const handleSend = async () => {
    if (!editor) return;

    let content = editor.getHTML();
    // Clean up trailing empty paragraphs
    content = content.replace(/(<p><\/p>\s*)+$/, "").trim();

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      if (onSend) {
        onSend(content);
      }
      console.log("Email content:", content);
      // Clear editor after successful send
      editor.commands.clearContent();
    } catch (error) {
      console.error("Failed to send reply:", error);
    } finally {
      // setIsSending(false);
    }
  };

  if (!editor) {
    return null;
  }

  const canSend = editor && hasContent;

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg mt-4 overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">Reply</h3>
          <div className="text-sm text-gray-600">
            To: <span className="font-medium text-gray-900">{toEmail}</span>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <EditorToolbar editor={editor} />

      {/* Editor */}
      <div className="bg-white">
        <div
          className="
          [&_.ProseMirror]:focus:outline-none
          [&_ul]:list-disc
          [&_ul]:ml-6
          [&_ul]:my-2
          [&_ol]:list-decimal
          [&_ol]:ml-6
          [&_ol]:my-2
          [&_ul[data-type='taskList']]:list-none
          [&_ul[data-type='taskList']]:ml-0
          [&_ul[data-type='taskList']]:my-2
          [&_li[data-type='taskItem']]:flex
          [&_li[data-type='taskItem']]:items-start
          [&_li[data-type='taskItem']]:gap-2
          [&_li[data-type='taskItem']]:mb-1
          [&_li[data-type='taskItem']>label]:flex
          [&_li[data-type='taskItem']>label]:items-start
          [&_li[data-type='taskItem']>label]:gap-2
          [&_li[data-type='taskItem']>label]:cursor-pointer
          [&_li[data-type='taskItem']>label>input[type='checkbox']]:mt-1
          [&_li[data-type='taskItem']>label>input[type='checkbox']]:cursor-pointer
          [&_li[data-type='taskItem']>label>div]:flex-1
          [&_h1]:text-2xl
          [&_h1]:font-bold
          [&_h1]:mb-3
          [&_h2]:text-xl
          [&_h2]:font-bold
          [&_h2]:mb-2
          [&_h3]:text-lg
          [&_h3]:font-bold
          [&_h3]:mb-2
          [&_p]:mb-2
          [&_a]:text-blue-600
          [&_a]:underline
          [&_a:hover]:text-blue-800
        "
        >
          <EditorContent editor={editor} />
        </div>
      </div>

      {/* Actions */}
      <ReplyActions
        onDiscard={onDiscard}
        onSend={handleSend}
        // isSending={isSending}
        canSend={canSend}
      />
    </div>
  );
};

export default ReplyCardComponent;
