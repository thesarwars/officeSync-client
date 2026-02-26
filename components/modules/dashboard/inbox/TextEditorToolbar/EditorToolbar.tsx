import React, { useState } from "react";
import ReuseableLinkModal from "../../../../shared/ReuseableLinkModal";
import { Editor, useEditorState } from "@tiptap/react";
import {
  VscBold,
  VscItalic,
  VscListOrdered,
  VscListUnordered,
  VscChecklist,
  VscLink,
  VscArrowLeft,
  VscArrowRight,
} from "react-icons/vsc";
import {
  MdFormatAlignLeft,
  MdFormatAlignCenter,
  MdFormatAlignRight,
  MdFormatAlignJustify,
  MdFormatUnderlined,
  MdTitle,
} from "react-icons/md";
import { ToolbarButton } from "./ToolbarButton";
import { ToolbarDivider } from "./ToolbarDivider";
import { ColorPicker } from "./ColorPicker";
import FileUpload from "../FileAttachment/FileUpload";

interface EditorToolbarProps {
  editor: Editor;
  onFileSelect?: (files: File[]) => void;
}

export const EditorToolbar: React.FC<EditorToolbarProps> = ({
  editor,
  onFileSelect,
}) => {
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);

  // useEditorState is the correct Tiptap v3 API for reactive toolbar state.
  // It subscribes to exactly the values we need and triggers proper re-renders.
  const editorState = useEditorState({
    editor,
    selector: (ctx) => ({
      isBold: ctx.editor.isActive("bold"),
      isItalic: ctx.editor.isActive("italic"),
      isUnderline: ctx.editor.isActive("underline"),
      isLink: ctx.editor.isActive("link"),
      isH1: ctx.editor.isActive("heading", { level: 1 }),
      isH2: ctx.editor.isActive("heading", { level: 2 }),
      isH3: ctx.editor.isActive("heading", { level: 3 }),
      isBulletList: ctx.editor.isActive("bulletList"),
      isOrderedList: ctx.editor.isActive("orderedList"),
      isTaskList: ctx.editor.isActive("taskList"),
      isAlignLeft: ctx.editor.isActive({ textAlign: "left" }),
      isAlignCenter: ctx.editor.isActive({ textAlign: "center" }),
      isAlignRight: ctx.editor.isActive({ textAlign: "right" }),
      isAlignJustify: ctx.editor.isActive({ textAlign: "justify" }),
      canUndo: ctx.editor.can().undo(),
      canRedo: ctx.editor.can().redo(),
    }),
  });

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

  const setHeading = (level: 1 | 2 | 3) => {
    editor.chain().focus().toggleHeading({ level }).run();
  };

  const setTextAlign = (alignment: "left" | "center" | "right" | "justify") => {
    editor.chain().focus().setTextAlign(alignment).run();
  };

  const setColor = (color: string) => {
    editor.chain().focus().setColor(color).run();
  };

  return (
    <div className="border-b border-gray-200 p-2 bg-gray-50">
      <div className="flex flex-wrap items-center gap-0.5">
        {/* Text Formatting */}
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBold().run()}
          isActive={editorState?.isBold}
          title="Bold (Ctrl+B)"
        >
          <VscBold className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleItalic().run()}
          isActive={editorState?.isItalic}
          title="Italic (Ctrl+I)"
        >
          <VscItalic className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          isActive={editorState?.isUnderline}
          title="Underline (Ctrl+U)"
        >
          <MdFormatUnderlined className="w-4 h-4" />
        </ToolbarButton>

        {/* Headings */}
        <ToolbarButton
          onClick={() => setHeading(1)}
          isActive={editorState?.isH1}
          title="Heading 1"
        >
          <MdTitle className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => setHeading(2)}
          isActive={editorState?.isH2}
          title="Heading 2"
        >
          <span className="text-xs font-bold leading-none">H2</span>
        </ToolbarButton>

        <ToolbarButton
          onClick={() => setHeading(3)}
          isActive={editorState?.isH3}
          title="Heading 3"
        >
          <span className="text-xs font-bold leading-none">H3</span>
        </ToolbarButton>

        <ToolbarDivider />

        {/* Lists */}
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
          title="Numbered List"
        >
          <VscListOrdered className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleTaskList().run()}
          isActive={editorState?.isTaskList}
          title="Task List"
        >
          <VscChecklist className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarDivider />

        {/* Alignment */}
        <ToolbarButton
          onClick={() => setTextAlign("left")}
          isActive={editorState?.isAlignLeft}
          title="Align Left"
        >
          <MdFormatAlignLeft className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => setTextAlign("center")}
          isActive={editorState?.isAlignCenter}
          title="Align Center"
        >
          <MdFormatAlignCenter className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => setTextAlign("right")}
          isActive={editorState?.isAlignRight}
          title="Align Right"
        >
          <MdFormatAlignRight className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => setTextAlign("justify")}
          isActive={editorState?.isAlignJustify}
          title="Align Justify"
        >
          <MdFormatAlignJustify className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarDivider />

        {/* Link & Color */}
        <ToolbarButton
          onClick={handleLinkClick}
          isActive={editorState?.isLink}
          title={editorState?.isLink ? "Remove Link" : "Add Link"}
        >
          <VscLink className="w-4 h-4" />
        </ToolbarButton>

        <ColorPicker onColorSelect={setColor} />

        {onFileSelect && <FileUpload onFileSelect={onFileSelect} />}

        <ToolbarDivider />

        {/* Undo/Redo */}
        <ToolbarButton
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editorState?.canUndo}
          title="Undo (Ctrl+Z)"
        >
          <VscArrowLeft className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editorState?.canRedo}
          title="Redo (Ctrl+Shift+Z)"
        >
          <VscArrowRight className="w-4 h-4" />
        </ToolbarButton>
      </div>

      {isLinkModalOpen && (
        <ReuseableLinkModal
          isOpen={isLinkModalOpen}
          onClose={() => setIsLinkModalOpen(false)}
          onSave={handleSaveLink}
        />
      )}
    </div>
  );
};
