/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useCallback, useMemo } from "react";
import { Calendar, momentLocalizer, View, ToolbarProps } from "react-big-calendar";
import moment from "moment";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { 
  ChevronLeft, 
  ChevronRight, 
  // Plus, 
  Calendar as CalendarIcon, 
  LayoutGrid, 
  List, 
  Clock 
} from "lucide-react";
import { useListCalendarEventsQuery } from "@/lib/api/calendarApi";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import EventDetailModal from "./EventDetailModal";
import "./CalendarStyles.css";

const localizer = momentLocalizer(moment);

const CalendarComponent = () => {
  const [view, setView] = useState<View>("month");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Fetch events for the current month/view
  // We can optimize this by calculating the start and end of the current view
  const startOfMonth = moment(currentDate).startOf("month").toISOString();
  const endOfMonth = moment(currentDate).endOf("month").toISOString();

  const { data, isLoading, isError } = useListCalendarEventsQuery({
    startDateTime: startOfMonth,
    endDateTime: endOfMonth,
  });

  const events = useMemo(() => {
    if (!data?.events) return [];
    return data?.events?.map((event: any) => ({
      ...event,
      start: new Date(event.start?.dateTime || event.start),
      end: new Date(event.end?.dateTime || event.end),
      title: event?.subject || event?.title || "Untitled Event",
    }));
  }, [data]);

  const handleSelectEvent = useCallback((event: any) => {
    setSelectedEvent(event);
    setIsModalOpen(true);
  }, []);

  const eventStyleGetter = useCallback((event: any) => {
    let backgroundColor = "#3b82f6"; // Default blue
    let borderLeft = "4px solid #1d4ed8";

    if (event.responseStatus === "declined") {
       backgroundColor = "#ef4444";
       borderLeft = "4px solid #b91c1c";
    } else if (event.isInvitation && event.responseStatus === "none") {
       backgroundColor = "#f59e0b";
       borderLeft = "4px solid #d97706";
    }

    return {
      style: {
        backgroundColor,
        borderRadius: "4px",
        opacity: 0.9,
        color: "white",
        border: "none",
        borderLeft,
        display: "block",
        padding: "4px 8px", 
        fontSize: "12px",
        fontWeight: "500",
        boxShadow: "0 1px 2px rgba(0,0,0,0.1)",
        minHeight: "45px",
      },
    };
  }, []);

  const CustomEvent = ({ event }: any) => {
    return (
      <div className="flex flex-col h-full leading-snug overflow-hidden">
        <div className="font-bold text-[11px] sm:text-[12px] truncate mb-0.5">
          {event?.title}
        </div>
        {view !== "month" && (
           <div className="text-[10px] opacity-90 flex items-center gap-1 flex-wrap">
             <Clock size={10} strokeWidth={3} className="shrink-0" />
             <span className="truncate">
               {moment(event?.start).format("h:mm")} - {moment(event?.end).format("h:mm A")}
             </span>
           </div>
        )}
      </div>
    );
  };

  const CustomToolbar = (props: ToolbarProps) => {
    const { label, onNavigate, onView, view: currentView } = props;

    return (
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 mb-4 sm:mb-6 p-3 sm:p-4 bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="flex items-center justify-between md:justify-start gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-4">
            <div className="bg-indigo-50 p-1.5 sm:p-2 rounded-lg text-indigo-600">
              <CalendarIcon size={20} className="sm:w-6 sm:h-6" />
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-gray-800 truncate max-w-[150px] sm:max-w-none">{label}</h2>
          </div>
          <div className="flex items-center bg-gray-50 rounded-lg p-0.5 sm:p-1 border border-gray-200">
            <button
              onClick={() => onNavigate("PREV")}
              className="p-1 hover:bg-white hover:shadow-sm rounded transition-all"
            >
              <ChevronLeft size={16} className="sm:w-[18px] sm:h-[18px]" />
            </button>
            <button
              onClick={() => onNavigate("TODAY")}
              className="px-2 sm:px-3 py-1 text-xs sm:text-sm font-medium hover:bg-white hover:shadow-sm rounded transition-all"
            >
              Today
            </button>
            <button
              onClick={() => onNavigate("NEXT")}
              className="p-1 hover:bg-white hover:shadow-sm rounded transition-all"
            >
              <ChevronRight size={16} className="sm:w-[18px] sm:h-[18px]" />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-center md:justify-end gap-2 overflow-x-auto no-scrollbar">
          <div className="flex items-center bg-gray-50 rounded-lg p-0.5 sm:p-1 border border-gray-200">
            {[
              { id: "month", label: "Month", icon: LayoutGrid },
              { id: "week", label: "Week", icon: List },
              { id: "day", label: "Day", icon: Clock },
              { id: "agenda", label: "Agenda", icon: List },
            ].map((v) => (
              <button
                key={v.id}
                onClick={() => onView(v.id as View)}
                className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 text-xs sm:text-sm font-medium rounded transition-all whitespace-nowrap ${
                  currentView === v.id
                    ? "bg-white shadow-sm text-indigo-600"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                <v.icon size={14} className="sm:w-4 sm:h-4" />
                <span className="hidden xs:inline">{v.label}</span>
              </button>
            ))}
          </div>
          {/* <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-sm font-semibold transition-all shadow-sm hover:shadow-md">
            <Plus size={18} />
            <span>New Event</span>
          </button> */}
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh]">
        <LoadingSpinner />
        <p className="mt-4 text-gray-500 font-medium animate-pulse">Loading your calendar...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] text-center p-6">
        <div className="bg-red-50 p-4 rounded-full text-red-600 mb-4">
          <CalendarIcon size={40} />
        </div>
        <h3 className="text-xl font-bold text-gray-900">Failed to load calendar</h3>
        <p className="text-gray-500 mt-2 max-w-sm">
          Something went wrong while fetching your events. Please try refreshing the page.
        </p>
        <button 
          onClick={() => window.location.reload()}
          className="mt-6 px-6 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
        >
          Refresh
        </button>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col p-4 md:p-6 bg-gray-50/50">
      <div className="flex-1 min-h-[600px] bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
        <div className="flex-1 overflow-x-auto scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">
          <div className="min-w-full md:min-w-0" style={{ minWidth: view === 'month' ? '100%' : '700px', height: '100%' }}>
            <Calendar
              localizer={localizer}
              events={events}
              startAccessor="start"
              endAccessor="end"
              view={view}
              onView={setView}
              date={currentDate}
              onNavigate={setCurrentDate}
              onSelectEvent={handleSelectEvent}
              eventPropGetter={eventStyleGetter}
              components={{
                toolbar: CustomToolbar,
                event: CustomEvent,
              }}
              className="p-3 sm:p-4 professional-calendar"
              style={{ height: "100%" }}
              popup
            />
          </div>
        </div>
      </div>

      <EventDetailModal
        event={selectedEvent}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedEvent(null);
        }}
      />
    </div>
  );
};

export default CalendarComponent;
