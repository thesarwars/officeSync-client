import React, { useEffect, useState } from "react";
import ReuseableLinkModal from "../../../../shared/ReuseableLinkModal";
import { Editor } from "@tiptap/react";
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
  const [, forceUpdate] = useState({});

  useEffect(() => {
    const handleUpdate = () => forceUpdate({});
    editor.on("transaction", handleUpdate);
    return () => {
      editor.off("transaction", handleUpdate);
    };
  }, [editor]);

  
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);

  const handleLinkClick = () => {
    if (editor.isActive("link")) {
      editor.chain().focus().unsetLink().run();
    } else {
      setIsLinkModalOpen(true);
    }
  };

  const handleSaveLink = (url: string) => {
    if (url) {
      const trimmedUrl = url.trim();
      if (trimmedUrl) {
         editor.chain().focus().extendMarkRange("link").setLink({ href: trimmedUrl }).run();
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
          isActive={editor.isActive("bold")}
          title="Bold (Ctrl+B)"
        >
          <VscBold className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleItalic().run()}
          isActive={editor.isActive("italic")}
          title="Italic (Ctrl+I)"
        >
          <VscItalic className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          isActive={editor.isActive("underline")}
          title="Underline (Ctrl+U)"
        >
          <MdFormatUnderlined className="w-4 h-4" />
        </ToolbarButton>

        {/* <ToolbarDivider /> */}

        {/* Headings */}
        <ToolbarButton
          onClick={() => setHeading(1)}
          isActive={editor.isActive("heading", { level: 1 })}
          title="Heading 1"
        >
          <MdTitle className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => setHeading(2)}
          isActive={editor.isActive("heading", { level: 2 })}
          title="Heading 2"
        >
          <span className="text-xs font-bold leading-none">H2</span>
        </ToolbarButton>

        <ToolbarButton
          onClick={() => setHeading(3)}
          isActive={editor.isActive("heading", { level: 3 })}
          title="Heading 3"
        >
          <span className="text-xs font-bold leading-none">H3</span>
        </ToolbarButton>

        <ToolbarDivider />

        {/* Lists */}
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          isActive={editor.isActive("bulletList")}
          title="Bullet List"
        >
          <VscListUnordered className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          isActive={editor.isActive("orderedList")}
          title="Numbered List"
        >
          <VscListOrdered className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleTaskList().run()}
          isActive={editor.isActive("taskList")}
          title="Task List"
        >
          <VscChecklist className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarDivider />

        {/* Alignment */}
        <ToolbarButton
          onClick={() => setTextAlign("left")}
          isActive={editor.isActive({ textAlign: "left" })}
          title="Align Left"
        >
          <MdFormatAlignLeft className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => setTextAlign("center")}
          isActive={editor.isActive({ textAlign: "center" })}
          title="Align Center"
        >
          <MdFormatAlignCenter className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => setTextAlign("right")}
          isActive={editor.isActive({ textAlign: "right" })}
          title="Align Right"
        >
          <MdFormatAlignRight className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => setTextAlign("justify")}
          isActive={editor.isActive({ textAlign: "justify" })}
          title="Align Justify"
        >
          <MdFormatAlignJustify className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarDivider />

        {/* Link & Color */}
        <ToolbarButton
          onClick={handleLinkClick}
          isActive={editor.isActive("link")}
          title={editor.isActive("link") ? "Remove Link" : "Add Link"}
        >
          <VscLink className="w-4 h-4" />
        </ToolbarButton>

        <ColorPicker onColorSelect={setColor} />

        {/* {onFileSelect && <FileUpload onFileSelect={onFileSelect} />} */}

        <ToolbarDivider />

        {/* Undo/Redo */}
        <ToolbarButton
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          title="Undo (Ctrl+Z)"
        >
          <VscArrowLeft className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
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
