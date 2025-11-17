"use client";
import React, { useState } from "react";

interface EmailFormProps {
  to: string[];
  cc: string[];
  bcc: string[];
  subject: string;
  onToChange: (to: string[]) => void;
  onCcChange: (cc: string[]) => void;
  onBccChange: (bcc: string[]) => void;
  onSubjectChange: (subject: string) => void;
}

const EmailForm: React.FC<EmailFormProps> = ({
  to,
  cc,
  bcc,
  subject,
  onToChange,
  onCcChange,
  onBccChange,
  onSubjectChange
}) => {
  const [showCc, setShowCc] = useState(false);
  const [showBcc, setShowBcc] = useState(false);
  const [toInput, setToInput] = useState("");
  const [ccInput, setCcInput] = useState("");
  const [bccInput, setBccInput] = useState("");

  const handleAddEmail = (type: "to" | "cc" | "bcc", email: string) => {
    if (!email.trim()) return;
    
    switch (type) {
      case "to":
        onToChange([...to, email.trim()]);
        setToInput("");
        break;
      case "cc":
        onCcChange([...cc, email.trim()]);
        setCcInput("");
        break;
      case "bcc":
        onBccChange([...bcc, email.trim()]);
        setBccInput("");
        break;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, type: "to" | "cc" | "bcc", email: string) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      handleAddEmail(type, email);
    }
  };

  const removeEmail = (type: "to" | "cc" | "bcc", index: number) => {
    switch (type) {
      case "to":
        onToChange(to.filter((_, i) => i !== index));
        break;
      case "cc":
        onCcChange(cc.filter((_, i) => i !== index));
        break;
      case "bcc":
        onBccChange(bcc.filter((_, i) => i !== index));
        break;
    }
  };

  return (
    <div className="space-y-4">
      {/* To Field */}
      <div className="relative">
        <div className="w-full min-h-[48px] p-[14px] rounded-lg border border-gray-200 flex items-center flex-wrap gap-2">
          {to.map((email, index) => (
            <span
              key={index}
              className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm flex items-center gap-1"
            >
              {email}
              <button
                onClick={() => removeEmail("to", index)}
                className="text-blue-600 hover:text-blue-800"
              >
                ×
              </button>
            </span>
          ))}
          <input
            type="email"
            value={toInput}
            onChange={(e) => setToInput(e.target.value)}
            onKeyDown={(e) => handleKeyDown(e, "to", toInput)}
            onBlur={() => handleAddEmail("to", toInput)}
            placeholder="To"
            className="flex-1 outline-none min-w-[100px]"
          />
          <div className="flex gap-2">
            <button
              onClick={() => setShowCc(!showCc)}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              Cc
            </button>
            <button
              onClick={() => setShowBcc(!showBcc)}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              Bcc
            </button>
          </div>
        </div>
      </div>

      {/* Cc Field */}
      {showCc && (
        <div className="w-full min-h-[48px] p-[14px] rounded-lg border border-gray-200 flex items-center flex-wrap gap-2">
          {cc.map((email, index) => (
            <span
              key={index}
              className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm flex items-center gap-1"
            >
              {email}
              <button
                onClick={() => removeEmail("cc", index)}
                className="text-green-600 hover:text-green-800"
              >
                ×
              </button>
            </span>
          ))}
          <input
            type="email"
            value={ccInput}
            onChange={(e) => setCcInput(e.target.value)}
            onKeyDown={(e) => handleKeyDown(e, "cc", ccInput)}
            onBlur={() => handleAddEmail("cc", ccInput)}
            placeholder="Cc"
            className="flex-1 outline-none min-w-[100px]"
          />
        </div>
      )}

      {/* Bcc Field */}
      {showBcc && (
        <div className="w-full min-h-[48px] p-[14px] rounded-lg border border-gray-200 flex items-center flex-wrap gap-2">
          {bcc.map((email, index) => (
            <span
              key={index}
              className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-sm flex items-center gap-1"
            >
              {email}
              <button
                onClick={() => removeEmail("bcc", index)}
                className="text-purple-600 hover:text-purple-800"
              >
                ×
              </button>
            </span>
          ))}
          <input
            type="email"
            value={bccInput}
            onChange={(e) => setBccInput(e.target.value)}
            onKeyDown={(e) => handleKeyDown(e, "bcc", bccInput)}
            onBlur={() => handleAddEmail("bcc", bccInput)}
            placeholder="Bcc"
            className="flex-1 outline-none min-w-[100px]"
          />
        </div>
      )}

      {/* Subject Field */}
      <input
        type="text"
        value={subject}
        onChange={(e) => onSubjectChange(e.target.value)}
        placeholder="Subject"
        className="w-full p-[14px] rounded-lg border border-gray-200 outline-none focus:border-blue-500"
      />
    </div>
  );
};

export default EmailForm;
