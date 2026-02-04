/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
import moment from "moment";
import { X, Clock, MapPin, User, FileText, Check,  Ban } from "lucide-react";
import { useRespondToEventInvitationMutation } from "@/lib/api/calendarApi";
import { toast } from "sonner";
import SafeHtml from "@/components/shared/SafeHtml";

interface EventDetailModalProps {
  event: any;
  isOpen: boolean;
  onClose: () => void;
}

const EventDetailModal: React.FC<EventDetailModalProps> = ({ event, isOpen, onClose }) => {
  const [respondToInvitation, { isLoading }] = useRespondToEventInvitationMutation();

  if (!isOpen || !event) return null;

  const handleResponse = async (response: "accepted" | "declined" | "tentative") => {
    try {
      await respondToInvitation({
        id: event.id,
        data: {
          response,
          sendResponse: true,
        },
      }).unwrap();
      toast.success(`You have successfully ${response} the invitation.`);
      onClose();
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to respond to invitation.");
    }
  };

  const isInvitation = (event?.isInvitation || event?.responseStatus === "none" || event?.responseStatus === "notResponded") && !event?.isOrganizer;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div 
        className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="relative h-32 bg-indigo-600 flex items-end p-6">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-black/20 text-white hover:bg-black/30 transition-colors"
          >
            <X size={20} />
          </button>
          <div className="text-white">
            <h2 className="text-2xl font-bold line-clamp-1">{event?.title}</h2>
            <div className="flex items-center gap-2 mt-1 text-indigo-100 text-sm">
              <Clock size={14} />
              <span>{moment(event?.start).format("MMMM D, YYYY")}</span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto scrollbar-thin">
          {/* Time Section */}
          <div className="flex gap-4">
            <div className="mt-1 text-gray-400">
              <Clock size={20} />
            </div>
            <div>
              <p className="font-semibold text-gray-900">Time</p>
              <p className="text-gray-600">
                {moment(event?.start).format("h:mm A")} - {moment(event?.end).format("h:mm A")}
                <span className="ml-2 text-xs text-gray-400">({moment(event?.end).from(event?.start, true)})</span>
              </p>
            </div>
          </div>

          {/* Location Section (if exists) */}
          {event?.location && (event?.location?.displayName || event?.location?.address) && (
            <div className="flex gap-4">
              <div className="mt-1 text-gray-400">
                <MapPin size={20} />
              </div>
              <div>
                <p className="font-semibold text-gray-900">Location</p>
                <p className="text-gray-600">
                  {event?.location?.displayName}
                  {event?.location?.displayName && event?.location?.address && <br />}
                  {event?.location?.address}
                </p>
              </div>
            </div>
          )}

          {/* Organizer Section */}
          {event?.organizer && (
            <div className="flex gap-4">
              <div className="mt-1 text-gray-400">
                <User size={20} />
              </div>
              <div>
                <p className="font-semibold text-gray-900">Organizer</p>
                <div className="flex items-center gap-2">
                  <span className="text-gray-600">{event?.organizer?.name}</span>
                  <span className="text-gray-400 text-sm">({event?.organizer?.email || event?.organizer?.address})</span>
                </div>
              </div>
            </div>
          )}

          {/* Description Section */}
          {(event?.description || event?.body?.content) && (
            <div className="flex gap-4 border-t pt-6">
              <div className="mt-1 text-gray-400">
                <FileText size={20} />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-gray-900 mb-2">Description</p>
                <div 
                  className="text-gray-600 prose prose-sm max-w-none break-words"               
                  // dangerouslySetInnerHTML={{ __html: event?.body?.content || event?.description }}
                />
                <SafeHtml html={event?.body?.content || event?.description} />
              </div>
            </div>
          )}

          {/* Invitation Response Actions */}
          {isInvitation && (
            <div className="bg-gray-50 -mx-6 -mb-6 p-6 mt-8">
              <p className="text-sm font-medium text-gray-700 mb-4">Would you like to attend?</p>
              <div className="grid grid-cols-3 gap-3">
                <button
                  onClick={() => handleResponse("accepted")}
                  disabled={isLoading}
                  className="flex flex-col items-center justify-center gap-2 p-3 rounded-lg bg-white border border-green-200 text-green-700 hover:bg-green-50 transition-colors disabled:opacity-50"
                >
                  <Check size={20} />
                  <span className="text-sm font-semibold">Accept</span>
                </button>
                {/* <button
                  onClick={() => handleResponse("tentative")}
                  disabled={isLoading}
                  className="flex flex-col items-center justify-center gap-2 p-3 rounded-lg bg-white border border-yellow-200 text-yellow-700 hover:bg-yellow-50 transition-colors disabled:opacity-50"
                >
                  <AlertCircle size={20} />
                  <span className="text-sm font-semibold">Tentative</span>
                </button> */}
                <button
                  onClick={() => handleResponse("declined")}
                  disabled={isLoading}
                  className="flex flex-col items-center justify-center gap-2 p-3 rounded-lg bg-white border border-red-200 text-red-700 hover:bg-red-50 transition-colors disabled:opacity-50"
                >
                  <Ban size={20} />
                  <span className="text-sm font-semibold">Decline</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EventDetailModal;
