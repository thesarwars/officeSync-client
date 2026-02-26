import React, { useState, useRef, useEffect } from "react";
import { Editor, EditorContent, useEditorState } from "@tiptap/react";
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
    className={`w-8 h-8 flex items-center justify-center rounded hover:bg-gray-100 ${isActive ? "bg-gray-100" : ""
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

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsBlockTypeOpen(false);
      }
    };

    if (isBlockTypeOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isBlockTypeOpen]);

  // useEditorState is the correct Tiptap v3 API for reactive toolbar state.
  // The selector runs on every transaction/selection change and triggers re-renders.
  const editorState = useEditorState({
    editor: editor as Editor,
    selector: (ctx) => ({
      isBold: ctx.editor?.isActive("bold") ?? false,
      isItalic: ctx.editor?.isActive("italic") ?? false,
      isUnderline: ctx.editor?.isActive("underline") ?? false,
      isBulletList: ctx.editor?.isActive("bulletList") ?? false,
      isOrderedList: ctx.editor?.isActive("orderedList") ?? false,
      isTaskList: ctx.editor?.isActive("taskList") ?? false,
    }),
  });

  return (
    <div className="flex flex-col gap-2">
      <label className="text-base text-gray-950 h-6">Email Signature</label>
      <div className="w-full lg:w-[560px] xl:w-[600px] min-h-[219px] rounded-lg bg-white border border-gray-200 overflow-x-auto">
        {/* Toolbar */}
        <div className="h-16 flex items-center md:gap-4 sm:gap-2 gap-1 md:px-3.5 px-3 border-b border-gray-200">
          <div className="flex items-center sm:gap-3 gap-1">
            {/* Bold */}
            <ToolbarButton
              onClick={() => editor?.chain().focus().toggleBold().run()}
              isActive={editorState?.isBold}
            >
              <BoldSVGComponent className="w-5 h-5" />
            </ToolbarButton>

            {/* Italic */}
            <ToolbarButton
              onClick={() => editor?.chain().focus().toggleItalic().run()}
              isActive={editorState?.isItalic}
            >
              <ItalicSVGComponent className="w-5 h-5" />
            </ToolbarButton>

            {/* Underline */}
            <ToolbarButton
              onClick={() => editor?.chain().focus().toggleUnderline().run()}
              isActive={editorState?.isUnderline}
            >
              <UnderlineSVGComponent className="w-5 h-5" />
            </ToolbarButton>

            {/* Bullet List */}
            <ToolbarButton
              onClick={() => editor?.chain().focus().toggleBulletList().run()}
              isActive={editorState?.isBulletList}
            >
              <BulletListSVGComponent className="w-5 h-5" />
            </ToolbarButton>

            {/* Ordered List */}
            <ToolbarButton
              onClick={() => editor?.chain().focus().toggleOrderedList().run()}
              isActive={editorState?.isOrderedList}
            >
              <NumberingListSVGComponent className="w-5 h-5" />
            </ToolbarButton>

            {/* Task List */}
            <ToolbarButton
              onClick={() => editor?.chain().focus().toggleTaskList().run()}
              isActive={editorState?.isTaskList}
            >
              <CheckListSVGComponent className="w-5 h-5" />
            </ToolbarButton>
          </div>

          {/* Block Type Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setIsBlockTypeOpen(!isBlockTypeOpen)}
              className="h-8 px-1 sm:px-2 flex items-center gap-2 rounded hover:bg-gray-100 text-sm text-gray-700 whitespace-nowrap"
            >
              <span>Block type</span>
              <ArrowSVGComponent className="w-4 h-4" />
            </button>

            {isBlockTypeOpen && (
              <div className="absolute top-full md:left-0 left-[-86px] mt-1 w-40 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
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
                    editor?.chain().focus().setHeading({ level: 1 }).run();
                    setIsBlockTypeOpen(false);
                  }}
                  className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100"
                >
                  Heading 1
                </button>
                <button
                  type="button"
                  onClick={() => {
                    editor?.chain().focus().setHeading({ level: 2 }).run();
                    setIsBlockTypeOpen(false);
                  }}
                  className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100"
                >
                  Heading 2
                </button>
                <button
                  type="button"
                  onClick={() => {
                    editor?.chain().focus().setHeading({ level: 3 }).run();
                    setIsBlockTypeOpen(false);
                  }}
                  className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100"
                >
                  Heading 3
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Editor Content Area */}
        <div className="px-3.5 pb-3.5 pt-2">
          <div
            className="
            [&_ul]:list-disc 
            [&_ul]:ml-6 
            [&_ol]:list-decimal 
            [&_ol]:ml-6 
            [&_ul[data-type='taskList']]:list-none 
            [&_ul[data-type='taskList']]:ml-0 
            [&_li[data-type='taskItem']]:flex 
            [&_li[data-type='taskItem']]:items-start 
            [&_li[data-type='taskItem']]:gap-2
            [&_li[data-type='taskItem']>label]:flex
            [&_li[data-type='taskItem']>label]:items-start
            [&_li[data-type='taskItem']>label]:gap-2
            [&_li[data-type='taskItem']>label]:cursor-pointer
            [&_li[data-type='taskItem']>label>input[type='checkbox']]:mt-1
            [&_li[data-type='taskItem']>label>input[type='checkbox']]:cursor-pointer
            [&_li[data-type='taskItem']>label>div]:flex-1
            [&_h1]:text-2xl 
            [&_h1]:font-bold 
            [&_h2]:text-xl 
            [&_h2]:font-bold 
            [&_h3]:text-lg 
            [&_h3]:font-bold 
            [&_p]:mb-2
          "
          >
            <EditorContent editor={editor} />
          </div>
        </div>
      </div>
    </div>
  );
};
