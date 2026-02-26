/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import MembersSVGComponent from "@/public/assets/dashboard-svg/Members";

interface Member {
  id: number;
  name: string;
  avatar: any;
}

interface MembersSelectorProps {
  selectedMembers: Member[];
  availableMembers: Member[];
  onMembersChange: (members: Member[]) => void;
}

const MembersSelector: React.FC<MembersSelectorProps> = ({
  selectedMembers,
  availableMembers,
  onMembersChange,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () =>
        document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isOpen]);

  const toggleMember = (member: Member) => {
    const isSelected = selectedMembers.some((m) => m.id === member.id);
    const updatedMembers = isSelected
      ? selectedMembers.filter((m) => m.id !== member.id)
      : [...selectedMembers, member];
    onMembersChange(updatedMembers);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1 text-sm hover:underline w-fit hover:bg-gray-50 rounded px-2 py-1"
      >
        <MembersSVGComponent color="#2563eb" />
        {selectedMembers?.length > 0
          ? `${selectedMembers?.length} Members`
          : "Add Members"}
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 w-48 mt-1 bg-[#f6f6f6] border border-gray-200 rounded-lg shadow-lg z-50 max-h-60 overflow-y-auto">
          {availableMembers?.map((member) => (
            <div
              key={member?.id}
              onClick={() => toggleMember(member)}
              className="flex items-center gap-2 px-3 py-2 hover:bg-blue-50 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selectedMembers.some((m) => m.id === member.id)}
                onChange={() => {}} // Handled by onClick
                className="rounded border-gray-300"
              />
              <Image
                src={member?.avatar}
                alt={member?.name}
                width={20}
                height={20}
                className="rounded-full"
              />
              {member?.name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MembersSelector;
