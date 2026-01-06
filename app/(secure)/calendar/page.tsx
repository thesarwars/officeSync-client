/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useCallback } from "react";
import { Calendar, momentLocalizer, View } from "react-big-calendar";
import moment from "moment";
import "react-big-calendar/lib/css/react-big-calendar.css";
import {
    ChevronLeft,
    ChevronRight
} from "lucide-react";

const localizer = momentLocalizer(moment);

// Define event interface
interface CalendarEvent {
    id: number;
    title: string;
    start: Date;
    end: Date;
    type: "meeting" | "task" | "deadline" | "event";
    description?: string;
    attendees?: string[];
}

const now = new Date();
const year = now.getFullYear();
const month = now.getMonth();

// Demo event data
const demoEvents: CalendarEvent[] = [
    {
        id: 1,
        title: "Team Standup Meeting",
        start: new Date(year, month, 5, 9, 0),
        end: new Date(year, month, 5, 9, 30),
        type: "meeting",
        description: "Daily standup with development team",
        attendees: ["John Doe", "Jane Smith", "Mike Johnson"]
    },
    {
        id: 2,
        title: "Project Deadline: Q4 Report",
        start: new Date(year, month, 22, 17, 0),
        end: new Date(year, month, 22, 17, 30),
        type: "deadline",
        description: "Submit Q4 financial report"
    },
    {
        id: 3,
        title: "Client Presentation",
        start: new Date(year, month, 21, 14, 0),
        end: new Date(year, month, 21, 15, 30),
        type: "meeting",
        description: "Present new features to client stakeholders",
        attendees: ["Sarah Williams", "Tom Brown"]
    },
    {
        id: 4,
        title: "Code Review Session",
        start: new Date(year, month, 5, 15, 0),
        end: new Date(year, month, 5, 16, 0),
        type: "task",
        description: "Review pull requests from team members"
    },
    {
        id: 5,
        title: "Sprint Planning",
        start: new Date(year, month, 25, 10, 0),
        end: new Date(year, month, 25, 12, 0),
        type: "meeting",
        description: "Plan tasks for next sprint",
        attendees: ["Development Team", "Product Manager"]
    },
    {
        id: 6,
        title: "Design Workshop",
        start: new Date(year, month, 23, 13, 0),
        end: new Date(year, month, 23, 15, 0),
        type: "event",
        description: "Collaborative design session for new UI components"
    },
    {
        id: 7,
        title: "1-on-1 with Manager",
        start: new Date(year, month, 24, 11, 0),
        end: new Date(year, month, 24, 11, 30),
        type: "meeting",
        description: "Weekly check-in meeting"
    },
    {
        id: 8,
        title: "Bug Fixing Sprint",
        start: new Date(year, month, 26, 9, 0),
        end: new Date(year, month, 26, 17, 0),
        type: "task",
        description: "Focus day for resolving critical bugs"
    }
];

const CalendarPage = () => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [view, setView] = useState<View>("month");
    const [events] = useState<CalendarEvent[]>(demoEvents);
    const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
    const [showEventModal, setShowEventModal] = useState(false);

    // Event style getter for different event types
    const eventStyleGetter = useCallback((event: CalendarEvent) => {
        const styles: Record<string, { backgroundColor: string; borderLeft: string }> = {
            meeting: {
                backgroundColor: "#EFF6FF",
                borderLeft: "4px solid #3B82F6"
            },
            task: {
                backgroundColor: "#F0FDF4",
                borderLeft: "4px solid #10B981"
            },
            deadline: {
                backgroundColor: "#FEF2F2",
                borderLeft: "4px solid #EF4444"
            },
            event: {
                backgroundColor: "#F5F3FF",
                borderLeft: "4px solid #8B5CF6"
            }
        };

        return {
            style: {
                ...styles[event.type],
                borderRadius: "6px",
                padding: "4px 8px",
                fontSize: "13px",
                fontWeight: "500",
                color: "#1F2937",
                border: "none",
                boxShadow: "0 1px 2px rgba(0, 0, 0, 0.05)"
            }
        };
    }, []);

    // Handle event selection
    const handleSelectEvent = useCallback((event: CalendarEvent) => {
        setSelectedEvent(event);
        setShowEventModal(true);
    }, []);

    // Custom toolbar component
    const CustomToolbar = (toolbar: any) => {
        const goToBack = () => {
            toolbar.onNavigate("PREV");
        };

        const goToNext = () => {
            toolbar.onNavigate("NEXT");
        };

        const goToToday = () => {
            toolbar.onNavigate("TODAY");
        };

        const label = () => {
            const date = moment(toolbar.date);
            return (
                <span className="text-xl font-semibold text-gray-800">
                    {date.format("MMMM YYYY")}
                </span>
            );
        };

        return (
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
                <div className="flex items-center gap-4">
                    <h1 className="text-2xl font-bold text-gray-900">Calendar</h1>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={goToBack}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            aria-label="Previous month"
                        >
                            <ChevronLeft className="w-5 h-5 text-gray-600" />
                        </button>
                        <button
                            onClick={goToToday}
                            className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            Today
                        </button>
                        <button
                            onClick={goToNext}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            aria-label="Next month"
                        >
                            <ChevronRight className="w-5 h-5 text-gray-600" />
                        </button>
                    </div>
                    {label()}
                </div>
            </div>
        );
    };

    return (
        <div className="flex flex-col h-full p-6 bg-gray-50">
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
                    toolbar: CustomToolbar
                }}
                popup
                views={["month", "week", "day", "agenda"]}
            />

            {/* Event Detail Modal - Read Only */}
            {showEventModal && selectedEvent && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
                    onClick={() => setShowEventModal(false)}
                >
                    <div
                        className="bg-white rounded-lg p-6 max-w-md w-full mx-4 shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between mb-4">
                            <div>
                                <h3 className="text-xl font-bold text-gray-900">{selectedEvent.title}</h3>
                                <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-medium ${selectedEvent.type === "meeting" ? "bg-blue-100 text-blue-700" :
                                    selectedEvent.type === "task" ? "bg-green-100 text-green-700" :
                                        selectedEvent.type === "deadline" ? "bg-red-100 text-red-700" :
                                            "bg-purple-100 text-purple-700"
                                    }`}>
                                    {selectedEvent.type.charAt(0).toUpperCase() + selectedEvent.type.slice(1)}
                                </span>
                            </div>
                            <button
                                onClick={() => setShowEventModal(false)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="space-y-3">
                            <div>
                                <p className="text-sm font-medium text-gray-500">Time</p>
                                <p className="text-gray-900">
                                    {moment(selectedEvent.start).format("MMM DD, YYYY h:mm A")} - {moment(selectedEvent.end).format("h:mm A")}
                                </p>
                            </div>

                            {selectedEvent.description && (
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Description</p>
                                    <p className="text-gray-900">{selectedEvent.description}</p>
                                </div>
                            )}

                            {selectedEvent.attendees && selectedEvent.attendees.length > 0 && (
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Attendees</p>
                                    <div className="flex flex-wrap gap-2 mt-1">
                                        {selectedEvent.attendees.map((attendee: string, index: number) => (
                                            <span
                                                key={index}
                                                className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-sm"
                                            >
                                                {attendee}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div >
            )}
        </div >
    );
};

export default CalendarPage;
