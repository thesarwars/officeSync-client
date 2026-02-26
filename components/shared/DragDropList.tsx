/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from "react";
import { RxDragHandleDots2 } from "react-icons/rx";

interface DragDropItem {
  id: string | number;
  order: number;
  [key: string]: any;
}

interface DragDropListProps<T extends DragDropItem> {
  items: T[];
  onReorder: (reorderedItems: T[]) => void;
  renderItem: (item: T, index: number) => React.ReactNode;
  className?: string;
  itemClassName?: string;
  disabled?: boolean;
}

function DragDropList<T extends DragDropItem>({
  items,
  onReorder,
  renderItem,
  className = "",
  itemClassName = "",
  disabled = false,
}: DragDropListProps<T>) {
  const [draggedItem, setDraggedItem] = useState<T | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const handleDragStart = (e: React.DragEvent, item: T) => {
    setDraggedItem(item);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    setDragOverIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
    setDragOverIndex(null);
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();

    if (!draggedItem) return;

    const dragIndex = items.findIndex((item) => item.id === draggedItem.id);
    if (dragIndex === dropIndex) return;

    const newItems = [...items];
    const [removed] = newItems.splice(dragIndex, 1); //splice(start, deleteCount)
    newItems.splice(dropIndex, 0, removed); //splice(start, deleteCount, itemToAdd)

    // Update order numbers
    const reorderedItems = newItems.map((item, index) => ({
      ...item,
      order: index + 1,
    }));

    // console.log(
    //   "Before reorder:",
    //   items.map((item) => ({
    //     id: item.id,
    //     name: item.name || item.id,
    //     order: item.order,
    //   }))
    // );
    // console.log(
    //   "After reorder:",
    //   reorderedItems.map((item) => ({
    //     id: item.id,
    //     name: item.name || item.id,
    //     order: item.order,
    //   }))
    // );

    onReorder(reorderedItems);
    setDraggedItem(null);
    setDragOverIndex(null);
  };

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      {items?.map((item, index) => (
        <div
          key={item?.id}
          draggable={!disabled}
          onDragStart={(e) => !disabled && handleDragStart(e, item)}
          onDragOver={(e) => !disabled && handleDragOver(e, index)}
          onDragEnd={handleDragEnd}
          onDrop={(e) => !disabled && handleDrop(e, index)}
          className={`flex items-center gap-3 ${itemClassName} ${
            draggedItem?.id === item?.id ? "opacity-50" : ""
          } ${dragOverIndex === index ? "border-blue-400" : ""} ${
            disabled ? "cursor-not-allowed opacity-50" : ""
          }`}
        >
          <RxDragHandleDots2
            className={`text-gray-400 ${
              disabled ? "cursor-not-allowed" : "cursor-grab active:cursor-grabbing"
            }`}
            size={20}
          />
          {renderItem(item, index)}
        </div>
      ))}
    </div>
  );
}

export default DragDropList;
