import React, { useState, useRef, useEffect } from "react";
import { Editor, EditorContent } from "@tiptap/react";
import ArrowSVGComponent from "@/public/assets/settings/ArrowDown";
import BoldSVGComponent from "@/public/assets/settings/profilesvg/Bold";
import ItalicSVGComponent from "@/public/assets/settings/profilesvg/Italic";
import UnderlineSVGComponent from "@/public/assets/settings/profilesvg/Underline";
import NumberingListSVGComponent from "@/public/assets/settings/profilesvg/NumberingList";
import BulletListSVGComponent from "@/public/assets/settings/profilesvg/BulletList";
import CheckListSVGComponent from "@/public/assets/settings/profilesvg/ListCheck";

interface EmailSignatureEditorProps {
  editor: Editor | null;
}

const ToolbarButton = ({
  onClick,
  isActive,
  children,
}: {
  onClick: () => void;
  isActive?: boolean;
  children: React.ReactNode;
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`w-8 h-8 flex items-center justify-center rounded hover:bg-gray-100 ${
      isActive ? "bg-gray-100" : ""
    }`}
  >
    {children}
  </button>
);

export const EmailSignatureEditor: React.FC<EmailSignatureEditorProps> = ({
  editor,
}) => {
  const [isBlockTypeOpen, setIsBlockTypeOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsBlockTypeOpen(false);
      }
    };

    if (isBlockTypeOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isBlockTypeOpen]);

  return (
    <div className="flex flex-col gap-2">
      <label className="text-base text-gray-950 h-6">Email Signature</label>
      <div className="w-[600px] min-h-[219px] rounded-lg bg-white border border-gray-200">
        {/* Toolbar */}
        <div className="w-[572px] h-20 flex items-center gap-4 px-3.5 ">
          <div className="flex items-center gap-3">
            {/* Bold */}
            <ToolbarButton
              onClick={() => editor?.chain().focus().toggleBold().run()}
              isActive={editor?.isActive("bold")}
            >
              <BoldSVGComponent className="w-5 h-5" />
            </ToolbarButton>

            {/* Italic */}
            <ToolbarButton
              onClick={() => editor?.chain().focus().toggleItalic().run()}
              isActive={editor?.isActive("italic")}
            >
              <ItalicSVGComponent className="w-5 h-5" />
            </ToolbarButton>

            {/* Underline */}
            <ToolbarButton
              onClick={() => editor?.chain().focus().toggleUnderline().run()}
              isActive={editor?.isActive("underline")}
            >
              <UnderlineSVGComponent className="w-5 h-5" />
            </ToolbarButton>

            {/* Bullet List */}
            <ToolbarButton
              onClick={() => editor?.chain().focus().toggleBulletList().run()}
              isActive={editor?.isActive("bulletList")}
            >
              <BulletListSVGComponent className="w-5 h-5" />
            </ToolbarButton>

            {/* Ordered List */}
            <ToolbarButton
              onClick={() => editor?.chain().focus().toggleOrderedList().run()}
              isActive={editor?.isActive("orderedList")}
            >
              <NumberingListSVGComponent className="w-5 h-5" />
            </ToolbarButton>

            {/* Task List */}
            <ToolbarButton
              onClick={() => editor?.chain().focus().toggleTaskList().run()}
              isActive={editor?.isActive("taskList")}
            >
              <CheckListSVGComponent className="w-5 h-5" />
            </ToolbarButton>
          </div>

          {/* Block Type Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setIsBlockTypeOpen(!isBlockTypeOpen)}
              className="h-8 px-3 flex items-center gap-2 rounded hover:bg-gray-100 text-sm text-gray-700"
            >
              <span>Block type</span>
              <ArrowSVGComponent className="w-4 h-4" />
            </button>

            {isBlockTypeOpen && (
              <div className="absolute top-full left-0 mt-1 w-40 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                <button
                  type="button"
                  onClick={() => {
                    editor?.chain().focus().setParagraph().run();
                    setIsBlockTypeOpen(false);
                  }}
                  className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 rounded-t-lg"
                >
                  Paragraph
                </button>
                <button
                  type="button"
                  onClick={() => {
                    editor?.chain().focus().toggleHeading({ level: 1 }).run();
                    setIsBlockTypeOpen(false);
                  }}
                  className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100"
                >
                  Heading 1
                </button>
                <button
                  type="button"
                  onClick={() => {
                    editor?.chain().focus().toggleHeading({ level: 2 }).run();
                    setIsBlockTypeOpen(false);
                  }}
                  className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100"
                >
                  Heading 2
                </button>
                <button
                  type="button"
                  onClick={() => {
                    editor?.chain().focus().toggleHeading({ level: 3 }).run();
                    setIsBlockTypeOpen(false);
                  }}
                  className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100"
                >
                  Heading 3
                </button>
                <button
                  type="button"
                  onClick={() => {
                    editor?.chain().focus().toggleBlockquote().run();
                    setIsBlockTypeOpen(false);
                  }}
                  className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100"
                >
                  Blockquote
                </button>
                <button
                  type="button"
                  onClick={() => {
                    editor?.chain().focus().toggleCodeBlock().run();
                    setIsBlockTypeOpen(false);
                  }}
                  className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 rounded-b-lg"
                >
                  Code Block
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Editor Content Area */}
        <div className="p-3.5">
          <EditorContent editor={editor} />
        </div>
      </div>
    </div>
  );
};
