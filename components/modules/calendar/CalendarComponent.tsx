/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useCallback, useMemo, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@/lib/store";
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
  Clock,
  RefreshCw
} from "lucide-react";
import { toast } from "sonner";
import { useListCalendarEventsQuery } from "@/lib/api/calendarApi";
import { useGetOutlookIntegrationStatusQuery } from "@/lib/api/integrationApi";
import { Loader2 } from "lucide-react";
import { setIsConnected } from "@/lib/slice/integrationRedirectSlice";
import EventDetailModal from "./EventDetailModal";
import IntegrateOutlookUi from "../../shared/IntegrateOutlookUi";
import "./CalendarStyles.css";

const localizer = momentLocalizer(moment);

const CalendarComponent = () => {
  const dispatch = useDispatch();
  const isConnected = useSelector((state: RootState) => state.integrationRedirect.isConnected);
  const { data: statusData, isLoading: isStatusLoading } = useGetOutlookIntegrationStatusQuery(
    { type: "ms_outlook" },
    { skip: isConnected }
  );

  const [view, setView] = useState<View>("month");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Fetch events for the current month/view
  // Using YYYY-MM-DD format as requested
  const startOfMonth = useMemo(() => moment(currentDate).startOf("month").format("YYYY-MM-DD"), [currentDate]);
  const endOfMonth = useMemo(() => moment(currentDate).endOf("month").format("YYYY-MM-DD"), [currentDate]);

  const { data, isLoading, isError, isFetching, refetch } = useListCalendarEventsQuery({
    startDateTime: startOfMonth,
    endDateTime: endOfMonth,
  }, {
    skip: !startOfMonth || !endOfMonth || !isConnected,
  });

  // Handle errors and sync connection status with Redux
  useEffect(() => {
    if (statusData?.data?.connected !== undefined) {
      dispatch(setIsConnected(statusData.data.connected));
    }
    if (isError) {
      toast.error("Failed to sync calendar events. Please try again.");
    }
  }, [statusData, isError, dispatch]);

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
      <div className="flex flex-col gap-2 mb-4 sm:mb-6">
        {/* Sync Status / Progress Bar */}
        {(isFetching || isLoading) && (
          <div className="h-1 w-full bg-blue-100 overflow-hidden rounded-full">
            <div className="h-full bg-blue-600 animate-progress origin-left w-full"></div>
          </div>
        )}
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 p-3 sm:p-4 bg-white rounded-xl shadow-sm border border-gray-100 relative">
          <div className="flex items-center justify-between md:justify-start gap-2 sm:gap-4">
            <div className="flex items-center gap-2 sm:gap-4">
              <div className="bg-indigo-50 p-1.5 sm:p-2 rounded-lg text-indigo-600">
                <CalendarIcon size={20} className="sm:w-6 sm:h-6" />
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-gray-800 truncate max-w-[150px] sm:max-w-none">{label}</h2>
              
              {isError && (
                <button 
                  onClick={() => refetch()}
                  title="Retry Sync"
                  className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-1"
                >
                  <RefreshCw size={16} className={isFetching ? "animate-spin" : ""} />
                  <span className="text-xs font-semibold hidden sm:inline">Retry</span>
                </button>
              )}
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
                  <span>{v?.label}</span>
                </button>
              ))}
            </div>
            {/* <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-sm font-semibold transition-all shadow-sm hover:shadow-md">
            <Plus size={18} />
            <span>New Event</span>
          </button> */}
          </div>
        </div>
      </div>
    );
  };

  if (!isConnected && isStatusLoading) {
    return (
      <div className="h-full min-h-[600px] flex items-center justify-center ">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!isConnected && !isStatusLoading) {
    return <div className="h-full min-h-[600px] flex flex-col items-center justify-center px-4 lg:pt-0 pt-8">
      <IntegrateOutlookUi redirectPath="/calendar" />
    </div>
  }

  return (
    <div className="h-full  md:pt-0 pt-20" >
      <div className="h-full flex flex-col p-4 md:p-6 bg-gray-50/50">
   <div className={`flex-1 min-h-[600px] bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col transition-opacity duration-300 ${isFetching ? 'opacity-60' : 'opacity-100'}`}>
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
