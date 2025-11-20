import { useEditor } from "@tiptap/react";
import { useCallback } from "react";
import StarterKit from "@tiptap/starter-kit";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import Underline from "@tiptap/extension-underline";
import { Color, TextStyle } from "@tiptap/extension-text-style";
import TextAlign from "@tiptap/extension-text-align";
import Link from "@tiptap/extension-link";
import { Placeholder } from "@tiptap/extensions"

interface UseTipTapEditorProps {
  initialContent?: string;
  onUpdate?: (content: string) => void;
  minHeight?: string;
  maxHeight?: string;
  placeholder?: string;
}

export const useTipTapEditor = ({
  initialContent = "",
  onUpdate,
  minHeight = "200px",
  maxHeight = "400px",
  placeholder = "",
}: UseTipTapEditorProps = {}) => {
  const handleUpdate = useCallback(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ({ editor }: { editor: any }) => {
      if (onUpdate) {
        const content = editor.getHTML();
        onUpdate(content);
      }
    },
    [onUpdate]
  );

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
          HTMLAttributes: {
            class: "font-bold mb-2",
          },
        },
        paragraph: {
          HTMLAttributes: {
            class: "mb-2",
          },
        },
      }),
      Underline,
      Color,
      TextStyle,
      TextAlign.configure({
        types: ["heading", "paragraph"],
        alignments: ["left", "center", "right", "justify"],
      }),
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
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "text-blue-600 underline hover:text-blue-800",
        },
      }),
      Placeholder.configure({
        placeholder: placeholder,
        emptyEditorClass: "is-editor-empty",
      }),
    ],
    content: initialContent,
    editorProps: {
      attributes: {
        class:
          "prose prose-sm focus:outline-none overflow-y-auto p-4 w-full break-words",
        style: `
          min-height: ${minHeight};
          max-height: ${maxHeight};
          word-break: break-word;
          overflow-wrap: break-word;
          white-space: pre-wrap;
          max-width: 100%;
        `,
      },
    },

    immediatelyRender: false,
    onUpdate: handleUpdate,
  });

  return editor;
};
