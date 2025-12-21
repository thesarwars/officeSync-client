import { useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { TaskItem, TaskList } from "@tiptap/extension-list";
// import Underline from "@tiptap/extension-underline";
import { Color, TextStyle } from "@tiptap/extension-text-style";
import TextAlign from "@tiptap/extension-text-align";
// import Link from "@tiptap/extension-link";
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
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleUpdate = ({ editor }: { editor: any }) => {
    if (onUpdate) {
      const content = editor.getHTML();
      onUpdate(content);
    }
  };

  const editor = useEditor({
    extensions: [
      StarterKit,
      // .configure({
      //   bulletList: {
      //     HTMLAttributes: {
      //       class: "list-disc ml-6 my-2",
      //     },
      //   },
      //   orderedList: {
      //     HTMLAttributes: {
      //       class: "list-decimal ml-6 my-2",
      //     },
      //   },
      //   heading: {
      //     levels: [1, 2, 3],
      //     HTMLAttributes: {
      //       class: "font-bold mb-2",
      //     },
      //   },
      //   paragraph: {
      //     HTMLAttributes: {
      //       class: "mb-2",
      //     },
      //   },
      // }),
      // Underline,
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
      // Link.configure({
      //   openOnClick: false,
      //   HTMLAttributes: {
      //     class: "text-blue-600 underline hover:text-blue-800",
      //   },
      // }),
      Placeholder.configure({
        placeholder: placeholder,
        emptyEditorClass: "is-editor-empty",
      }),
    ],
    content: initialContent,
    editorProps: {
      attributes: {
        class:
          "focus:outline-none overflow-y-auto p-4 w-full break-words [&_ul]:list-disc [&_ul]:ml-6 [&_ol]:list-decimal [&_ol]:ml-6 [&_ul[data-type='taskList']]:list-none [&_ul[data-type='taskList']]:ml-0 [&_li[data-type='taskItem']]:flex [&_li[data-type='taskItem']]:items-start [&_li[data-type='taskItem']]:gap-2 [&_li[data-type='taskItem']>label]:flex [&_li[data-type='taskItem']>label]:items-start [&_li[data-type='taskItem']>label]:gap-2 [&_li[data-type='taskItem']>label]:cursor-pointer [&_li[data-type='taskItem']>label>input[type='checkbox']]:mt-1 [&_li[data-type='taskItem']>label>input[type='checkbox']]:cursor-pointer [&_li[data-type='taskItem']>label>div]:flex-1 [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:text-xl [&_h2]:font-bold [&_h3]:text-lg [&_h3]:font-bold [&_p]:mb-2",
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
