"use client";
import React, { useState } from "react";
import ReuseableLinkModal from "./ReuseableLinkModal";
import { Editor, useEditorState } from "@tiptap/react";
import {
  VscBold,
  VscItalic,
  VscListOrdered,
  VscLink,
  VscListUnordered,
} from "react-icons/vsc";
import { MdFormatUnderlined, MdLinkOff } from "react-icons/md";

interface ToolbarButtonProps {
  onClick: () => void;
  isActive?: boolean;
  title: string;
  children: React.ReactNode;
}

const ToolbarButton: React.FC<ToolbarButtonProps> = ({
  onClick,
  isActive = false,
  title,
  children,
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`p-1.5 sm:p-2 rounded hover:bg-gray-100 transition-colors ${
      isActive ? "bg-gray-200" : ""
    }`}
    title={title}
  >
    {children}
  </button>
);

interface ReuseableTipTapEditorToolbarProps {
  editor: Editor;
}

const ReuseableTipTapEditorToolbar: React.FC<
  ReuseableTipTapEditorToolbarProps
> = ({ editor }) => {
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);

  // useEditorState is the correct Tiptap v3 API to get reactive editor state.
  // It re-renders this component whenever the selected values change,
  // which is how isActive() calls stay in sync with the editor.
  const editorState = useEditorState({
    editor,
    selector: (ctx) => ({
      isBold: ctx.editor.isActive("bold"),
      isItalic: ctx.editor.isActive("italic"),
      isUnderline: ctx.editor.isActive("underline"),
      isLink: ctx.editor.isActive("link"),
      isBulletList: ctx.editor.isActive("bulletList"),
      isOrderedList: ctx.editor.isActive("orderedList"),
      isH1: ctx.editor.isActive("heading", { level: 1 }),
      isH2: ctx.editor.isActive("heading", { level: 2 }),
      isH3: ctx.editor.isActive("heading", { level: 3 }),
    }),
  });

  const setHeading = (level: 1 | 2 | 3) => {
    editor.chain().focus().toggleHeading({ level }).run();
  };

  const handleLinkClick = () => {
    if (editorState?.isLink) {
      editor.chain().focus().unsetLink().run();
    } else {
      setIsLinkModalOpen(true);
    }
  };

  const handleSaveLink = (url: string) => {
    if (url) {
      const trimmedUrl = url.trim();
      if (trimmedUrl) {
        editor
          .chain()
          .focus()
          .extendMarkRange("link")
          .setLink({ href: trimmedUrl })
          .run();
      }
    }
    setIsLinkModalOpen(false);
  };

  return (
    <>
      <div className="h-[52px] flex items-center gap-1 sm:gap-2 border-b border-gray-200 overflow-x-auto scrollbar-hide px-2 sm:px-0">
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBold().run()}
          isActive={editorState?.isBold}
          title="Bold"
        >
          <VscBold className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleItalic().run()}
          isActive={editorState?.isItalic}
          title="Italic"
        >
          <VscItalic className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          isActive={editorState?.isUnderline}
          title="Underline"
        >
          <MdFormatUnderlined className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          onClick={handleLinkClick}
          isActive={editorState?.isLink}
          title={editorState?.isLink ? "Unlink" : "Insert Link"}
        >
          {editorState?.isLink ? (
            <MdLinkOff className="w-4 h-4" />
          ) : (
            <VscLink className="w-4 h-4" />
          )}
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          isActive={editorState?.isBulletList}
          title="Bullet List"
        >
          <VscListUnordered className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          isActive={editorState?.isOrderedList}
          title="Ordered List"
        >
          <VscListOrdered className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => setHeading(1)}
          isActive={editorState?.isH1}
          title="H1"
        >
          <span className="text-sm">H1</span>
        </ToolbarButton>

        <ToolbarButton
          onClick={() => setHeading(2)}
          isActive={editorState?.isH2}
          title="H2"
        >
          <span className="text-sm">H2</span>
        </ToolbarButton>

        <ToolbarButton
          onClick={() => setHeading(3)}
          isActive={editorState?.isH3}
          title="H3"
        >
          <span className="text-sm">H3</span>
        </ToolbarButton>
      </div>

      {isLinkModalOpen && (
        <ReuseableLinkModal
          isOpen={isLinkModalOpen}
          onClose={() => setIsLinkModalOpen(false)}
          onSave={handleSaveLink}
        />
      )}
    </>
  );
};

export default ReuseableTipTapEditorToolbar;
