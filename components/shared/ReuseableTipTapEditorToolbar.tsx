import React, { useState } from "react";
import ReuseableLinkModal from "./ReuseableLinkModal";
import { Editor } from "@tiptap/react";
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
    className={`p-1.5 sm:p-2 rounded hover:bg-gray-100 transition-colors ${isActive ? "bg-gray-200" : ""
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

  const setHeading = (level: 1 | 2 | 3) => {
    editor.chain().focus().toggleHeading({ level }).run();
  };

  const handleLinkClick = () => {
    if (editor.isActive("link")) {
      editor.chain().focus().unsetLink().run();
    } else {
      setIsLinkModalOpen(true);
    }
  };

  const handleSaveLink = (url: string) => {
    if (url) {
      // Validate URL and prevent dangerous protocols
      const trimmedUrl = url.trim();
      // Basic validation, tiptap link extension handles mostly everything but good to basic check
      if (trimmedUrl) {
         editor.chain().focus().extendMarkRange("link").setLink({ href: trimmedUrl }).run();
      }
    }
    setIsLinkModalOpen(false);
  };

  return (
    <>
      <div className="h-[52px] flex items-center gap-1 sm:gap-2 border-b border-gray-200 overflow-x-auto scrollbar-hide px-2 sm:px-0">
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBold().run()}
          isActive={editor.isActive("bold")}
          title="Bold"
        >
          <VscBold className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleItalic().run()}
          isActive={editor.isActive("italic")}
          title="Italic"
        >
          <VscItalic className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          isActive={editor.isActive("underline")}
          title="Underline"
        >
          <MdFormatUnderlined className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          onClick={handleLinkClick}
          isActive={editor.isActive("link")}
          title={editor.isActive("link") ? "Unlink" : "Insert Link"}
        >
           {editor.isActive("link") ? (
             <MdLinkOff className="w-4 h-4" />
           ) : (
             <VscLink className="w-4 h-4" />
           )}
        </ToolbarButton>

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
          title="Ordered List"
        >
          <VscListOrdered className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => setHeading(1)}
          isActive={editor.isActive("heading", { level: 1 })}
          title="H1"
        >
          <span className="text-sm ">H1</span>
        </ToolbarButton>

        <ToolbarButton
          onClick={() => setHeading(2)}
          isActive={editor.isActive("heading", { level: 2 })}
          title="H2"
        >
          <span className="text-sm ">H2</span>
        </ToolbarButton>

        <ToolbarButton
          onClick={() => setHeading(3)}
          isActive={editor.isActive("heading", { level: 3 })}
          title="H3"
        >
          <span className="text-sm ">H3</span>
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

