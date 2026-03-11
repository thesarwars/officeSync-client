import React, { useState } from "react";
import { VscTrash, VscSend } from "react-icons/vsc";
import { FaXmark } from "react-icons/fa6";
import { LuAlarmClockCheck } from "react-icons/lu";
import { CgSpinner } from "react-icons/cg";
interface ActionsProps {
  onDiscard: () => void;
  onSend: (emailData: {
    to: string[];
    cc: string[];
    bcc: string[];
    subject?: string;
    reminder: string | null;
  }) => void;
  from?: string;
  to?: string;
  initialCc?: string;
  editorType: "reply" | "forward" | "new";
  isSending?: boolean;
  className?: string;
}

const EmailTextEditorHeader = ({
  onDiscard,
  onSend,
  from,
  to,
  initialCc,
  editorType,
  isSending,
  className,
}: ActionsProps) => {
  const [toEmails, setToEmails] = useState<string[]>([]);
  const [ccEmails, setCcEmails] = useState<string[]>(initialCc ? initialCc.split(", ").filter(Boolean) : []);
  const [bccEmails, setBccEmails] = useState<string[]>([]);
  const [showCc, setShowCc] = useState(false);
  const [showBcc, setShowBcc] = useState(false);
  const [toInput, setToInput] = useState("");
  const [ccInput, setCcInput] = useState("");
  const [bccInput, setBccInput] = useState("");
  const [subject, setSubject] = useState("");
  const [showReminderDropdown, setShowReminderDropdown] = useState(false);
  const [selectedReminder, setSelectedReminder] = useState<string | null>(null);

  // Initialize toEmails with prop value if not already set
  const initializedToEmails = toEmails.length === 0 && to ? [to] : toEmails;

  const addEmail = (email: string, type: "to" | "cc" | "bcc") => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) return;

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) return;

    // Prevent duplicates
    const allEmails = [...initializedToEmails, ...ccEmails, ...bccEmails];
    if (allEmails.includes(trimmedEmail)) return;

    if (type === "to") {
      setToEmails([...initializedToEmails, trimmedEmail]);
      setToEmails([...toEmails, trimmedEmail]);
      setToInput("");
    } else if (type === "cc") {
      setCcEmails([...ccEmails, trimmedEmail]);
      setCcInput("");
    } else {
      setBccEmails([...bccEmails, trimmedEmail]);
      setBccInput("");
    }
  };

  const removeEmail = (index: number, type: "to" | "cc" | "bcc") => {
    if (type === "to") {
      setToEmails(initializedToEmails.filter((_, i) => i !== index));
    } else if (type === "cc") {
      setCcEmails(ccEmails.filter((_, i) => i !== index));
    } else {
      setBccEmails(bccEmails.filter((_, i) => i !== index));
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, type: "to" | "cc" | "bcc") => {
    if (e.key === "Enter" || e.key === "," || e.key === " ") {
      e.preventDefault();
      if (type === "to") addEmail(toInput, "to");
      else if (type === "cc") addEmail(ccInput, "cc");
      else addEmail(bccInput, "bcc");
    }
  };

  const handleBlur = (type: "to" | "cc" | "bcc") => {
    if (type === "to" && toInput.trim()) addEmail(toInput, "to");
    else if (type === "cc" && ccInput.trim()) addEmail(ccInput, "cc");
    else if (type === "bcc" && bccInput.trim()) addEmail(bccInput, "bcc");
  };

  const handleSendClick = () => {
    onSend({
      to: initializedToEmails,
      cc: ccEmails,
      bcc: bccEmails,
      subject: editorType === "new" ? subject : undefined,
      reminder: selectedReminder,
    });
  };

  return (
    <div>
      <div
        className={`flex flex-wrap items-center justify-between gap-2 px-2 pb-4 ${className ? className : ""
          }`}
      >
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          <p className="text-xs sm:text-sm text-gray-600 hover:text-gray-900 bg-gray-100 px-2 py-1.5 sm:p-2 rounded-lg truncate max-w-[180px] sm:max-w-none">
            <span className="hidden sm:inline font-semibold">From: </span>
            <span className="sm:hidden font-semibold">From: </span>
            {from}
          </p>
        </div>
        <div className="flex items-center gap-2 sm:gap-4">
            <button
            type="button"
            onClick={handleSendClick}
            disabled={isSending}
            className="flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed min-w-[100px] justify-center"
          >
            {isSending ? (
             <div className="flex items-center gap-1 md:gap-2">
              <p>Sending...</p>
               <CgSpinner className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
             </div>
            ) : (
              <>
                <VscSend className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="hidden md:block">
                  {editorType === "new" ? "Send Email" : editorType === "reply" ? "Send Reply" : "Forward Email"}
                </span>
              </>
            )}
          </button>
          {/* Reminder Dropdown - Hide for forward */}
          {editorType !== "forward" && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowReminderDropdown(!showReminderDropdown)}
                className="flex items-center gap-2 p-1.5 sm:p-2 text-gray-700 bg-white border rounded-md hover:bg-gray-100 transition-colors hover:text-blue-600"
              >
                <LuAlarmClockCheck className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>

              {showReminderDropdown && (
                <div className="absolute top-12 right-0 sm:left-[-60px] bg-white border border-gray-200 rounded-lg shadow-lg z-10 w-40">
                  {[1, 2, 3, 4, 5, 6].map((day) => {
                    const value = `${day} day${day > 1 ? "s" : ""}`;
                    return (
                      <div
                        key={day}
                        className={`flex items-center justify-between px-4 py-2 hover:bg-gray-50 cursor-pointer ${selectedReminder === value ? "bg-blue-100" : ""
                          }`}
                        onClick={() => {
                          setSelectedReminder(value);
                          setShowReminderDropdown(false);
                        }}
                      >
                        <span className="text-sm">
                          {value}
                        </span>
                        <div
                          className={`w-4 h-4 rounded-full border-2 ${selectedReminder === value
                            ? "bg-blue-600 border-blue-600"
                            : "border-gray-300"
                            }`}
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
          <button
            type="button"
            onClick={onDiscard}
            className="flex items-center gap-2 p-1.5 sm:p-2 text-gray-700 bg-white border rounded-md hover:bg-gray-100 transition-colors hover:text-blue-600"
          >
            <VscTrash className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        </div>
      </div>
      <hr className="w-full text-gray-200 pb-2" />

      {/* To Field */}
      <div className="flex items-center gap-2 p-2">
        <p className="text-sm sm:text-lg w-12 sm:w-15 text-center text-gray-950 font-medium border rounded-lg border-gray-200 px-2 sm:px-3 py-1.5 sm:py-2 hover:bg-gray-300 shrink-0">
          To
        </p>
        <div className="flex-1 min-w-0 border-2 border-gray-200 rounded-md p-2 focus-within:border-blue-600">
          <div className="flex flex-wrap items-center gap-2 max-w-full overflow-x-auto">
            {initializedToEmails.map((email, index) => (
              <div
                key={index}
                className="flex items-center gap-2 bg-gray-100 border border-gray-200 p-1 rounded-md shrink-0"
              >
                <span className="text-xs sm:text-sm whitespace-nowrap">{email}</span>
                <FaXmark
                  className="w-3 h-3 cursor-pointer hover:text-red-500 shrink-0"
                  onClick={() => removeEmail(index, "to")}
                />
              </div>
            ))}
            <input
              type="email"
              value={toInput}
              onChange={(e) => setToInput(e.target.value)}
              onKeyDown={(e) => handleKeyDown(e, "to")}
              onBlur={() => handleBlur("to")}
              className="flex-1 min-w-32 outline-none text-sm"
              placeholder="Add email..."
            />
            <div className="flex gap-2 ml-auto shrink-0">
              {!showCc && (
                <button
                  onClick={() => setShowCc(true)}
                  className="text-xs sm:text-sm text-blue-600 hover:underline"
                >
                  Cc
                </button>
              )}
              {!showBcc && (
                <button
                  onClick={() => setShowBcc(true)}
                  className="text-xs sm:text-sm text-blue-600 hover:underline"
                >
                  Bcc
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Cc Field */}
      {showCc && (
        <div className="flex items-center gap-2 p-2">
          <p className="text-sm sm:text-lg w-12 sm:w-15 text-center rounded-lg text-gray-950 font-medium border border-gray-200 px-2 sm:px-3 py-1.5 sm:py-2 hover:bg-gray-300 shrink-0">
            Cc
          </p>
          <div className="flex-1 min-w-0 border-2 border-gray-200 rounded-md p-2 focus-within:border-blue-600">
            <div className="flex flex-wrap items-center gap-2 max-w-full overflow-x-auto">
              {ccEmails.map((email, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 bg-gray-100 border border-gray-200 p-1 rounded-md shrink-0"
                >
                  <span className="text-xs sm:text-sm whitespace-nowrap">{email}</span>
                  <FaXmark
                    className="w-3 h-3 cursor-pointer hover:text-red-500 shrink-0"
                    onClick={() => removeEmail(index, "cc")}
                  />
                </div>
              ))}
              <input
                type="email"
                value={ccInput}
                onChange={(e) => setCcInput(e.target.value)}
                onKeyDown={(e) => handleKeyDown(e, "cc")}
                onBlur={() => handleBlur("cc")}
                className="flex-1 min-w-32 outline-none text-sm"
                placeholder="Add Cc email..."
              />
            </div>
          </div>
        </div>
      )}

      {/* Bcc Field */}
      {showBcc && (
        <div className="flex items-center gap-2 p-2">
          <p className="text-sm sm:text-lg w-12 sm:w-15 text-center text-gray-950 rounded-lg font-medium border border-gray-200 px-2 sm:px-3 py-1.5 sm:py-2 hover:bg-gray-300 shrink-0">
            Bcc
          </p>
          <div className="flex-1 min-w-0 border-2 border-gray-200 rounded-md p-2 focus-within:border-blue-600">
            <div className="flex flex-wrap items-center gap-2 max-w-full overflow-x-auto">
              {bccEmails.map((email, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 bg-gray-100 border border-gray-200 p-1 rounded-md shrink-0"
                >
                  <span className="text-xs sm:text-sm whitespace-nowrap">{email}</span>
                  <FaXmark
                    className="w-3 h-3 cursor-pointer hover:text-red-500 shrink-0"
                    onClick={() => removeEmail(index, "bcc")}
                  />
                </div>
              ))}
              <input
                type="email"
                value={bccInput}
                onChange={(e) => setBccInput(e.target.value)}
                onKeyDown={(e) => handleKeyDown(e, "bcc")}
                onBlur={() => handleBlur("bcc")}
                className="flex-1 min-w-32 outline-none text-sm"
                placeholder="Add Bcc email..."
              />
            </div>
          </div>
        </div>
      )}

      {/* Subject Field - Only show for new emails */}
      {editorType === "new" && (
        <div className="px-3 py-2">
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full max-w-full outline-none border-b border-gray-300 pb-2 focus:border-blue-600 overflow-hidden text-ellipsis"
            placeholder="Add a subject"
          />
        </div>
      )}
    </div>
  );
};

export default EmailTextEditorHeader;
