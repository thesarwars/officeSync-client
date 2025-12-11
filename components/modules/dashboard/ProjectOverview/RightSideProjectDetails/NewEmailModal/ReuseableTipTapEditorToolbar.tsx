import React from "react";
import { Editor } from "@tiptap/react";
// import {
//   FaBold,
//   FaItalic,
//   FaUnderline,
//   FaLink,
//   FaListUl,
//   FaListOl,
// } from "react-icons/fa";
import {
  VscBold,
  VscItalic,
  VscListOrdered,
  VscLink,
  VscListUnordered,
} from "react-icons/vsc";
import { MdFormatUnderlined } from "react-icons/md";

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
  const addLink = () => {
    const url = window.prompt("Enter URL:");
    if (url) {
      // Validate URL and prevent dangerous protocols
      const trimmedUrl = url.trim();
      if (!/^(https?|mailto):/.test(trimmedUrl)) {
        alert("Please enter a valid HTTP, HTTPS, or mailto URL");
        return;
      }
      editor.chain().focus().setLink({ href: trimmedUrl }).run();
    }
  };

  const setHeading = (level: 1 | 2 | 3) => {
    editor.chain().focus().toggleHeading({ level }).run();
  };

  return (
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
        onClick={addLink}
        isActive={editor.isActive("link")}
        title="Link"
      >
        <VscLink className="w-4 h-4" />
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
  );
};

export default ReuseableTipTapEditorToolbar;
