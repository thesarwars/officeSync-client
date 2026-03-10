"use client";

import React, { useMemo, useState } from "react";
import { X } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import ReusableDatePicker from "@/components/ui/ReusableDatePicker";
import TimeSVGComponent from "@/public/assets/dashboard-svg/Time";
import { useCreateReminderMutation } from "@/lib/api/remindersApi";
import { toast } from "sonner";

interface CreateRemainderModalProps {
    isOpen: boolean;
    onClose: () => void;
}

interface ReminderFormData {
    title?: string;
    note?: string;
    date: string;
    time: string;
}

const CreateRemainderModal = ({
    isOpen,
    onClose,
}: CreateRemainderModalProps) => {
    const [isTimePickerOpen, setIsTimePickerOpen] = useState(false);
    const [createReminder, { isLoading }] = useCreateReminderMutation();

    const {
        register,
        handleSubmit,
        control,
        setValue,
        reset,
        formState: { errors },
    } = useForm<ReminderFormData>();

    const selectedTime = useWatch({
        control,
        name: "time",
    });

    // Generate time options and filter them based on input
    const filteredTimeOptions = useMemo(() => {
        const times = [];
        for (let hour = 0; hour < 24; hour++) {
            for (let minute = 0; minute < 60; minute += 30) {
                const period = hour >= 12 ? "PM" : "AM";
                const displayHour = hour % 12 || 12;
                const displayMinute = minute.toString().padStart(2, "0");
                const timeString = `${displayHour}:${displayMinute} ${period}`;
                times.push(timeString);
            }
        }
        
        if (!selectedTime) return times;
        const search = selectedTime.toLowerCase();
        return times.filter(t => t.toLowerCase().includes(search));
    }, [selectedTime]);

    if (!isOpen) return null;

    const combineDateTimeToISO = (dateStr: string, timeStr: string) => {
        // timeStr format: "12:30 PM" or "12:30PM" or "14:30"
        const normalized = timeStr.trim().toUpperCase();
        const ampmMatch = normalized.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/);
        const militaryMatch = normalized.match(/^(\d{1,2}):(\d{2})$/);

        let hours = 0;
        let minutes = 0;

        if (ampmMatch) {
            hours = Number(ampmMatch[1]);
            minutes = Number(ampmMatch[2]);
            const period = ampmMatch[3];
            if (period === "PM" && hours !== 12) hours += 12;
            if (period === "AM" && hours === 12) hours = 0;
        } else if (militaryMatch) {
            hours = Number(militaryMatch[1]);
            minutes = Number(militaryMatch[2]);
        } else {
            return null;
        }

        const date = new Date(dateStr);
        date.setHours(hours, minutes, 0, 0);
        return date.toISOString();
    };

    const onSubmit = async (data: ReminderFormData) => {
        try {
            const triggerAt = combineDateTimeToISO(data.date, data.time);
            if (!triggerAt) {
                toast.error("Invalid time format. Please use HH:MM AM/PM or HH:MM");
                return;
            }
            // console.log(triggerAt);
            await createReminder({
                title: data.title || "",
                note: data.note || "",
                triggerAt,
            }).unwrap();
            
            toast.success("Reminder created successfully");
            reset();
            onClose();
        } catch {
            toast.error("Failed to create reminder");
        }
    };

    return (
        <>
            {/* Overlay with glassmorphism */}
            <div
                className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50"
                onClick={(e) => { e.stopPropagation(); onClose(); }}
            />

            {/* Modal */}
            <div 
                className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100vw-2rem)] sm:w-[550px] bg-white rounded-lg shadow-xl z-50 max-h-[90vh] flex flex-col overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-200">
                    <h2 className="text-lg font-semibold text-gray-900">Create Reminder</h2>
                    <button
                        onClick={onClose}
                        className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                        aria-label="Close"
                    >
                        <X size={20} className="text-gray-600" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit(onSubmit)} className="p-6 overflow-y-auto flex-1">
                    {/* Message Body */}
                    <div className="flex flex-col mb-4">
                        <label className="text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1">
                            Reminder Title
                        </label>
                        <input
                            type="text"
                            placeholder="Enter Reminder Title"
                            {...register("title")}
                            className="w-full h-12 px-4 rounded-lg border border-gray-200 text-sm placeholder:text-gray-500 focus:outline-none focus:border-blue-500"
                        />
                    </div>

                    {/* Note */}
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-900 mb-2">
                            Note
                        </label>
                        <textarea
                            placeholder="Write your reminder note"
                            {...register("note")}
                            rows={4}
                            className="w-full px-4 py-3 rounded-lg border border-gray-200 text-sm placeholder:text-gray-500 focus:outline-none focus:border-blue-500 resize-none"
                        />
                    </div>

                    {/* Date and Time Row */}
                    <div className="grid md:grid-cols-2 grid-cols-1 gap-4 mb-6">
                        {/* Date Picker */}
                        <div>
                            <label className="block text-sm font-medium text-gray-900 mb-2">
                                Select Date
                            </label>
                            <ReusableDatePicker
                                control={control}
                                name="date"
                                placeholder="Select"
                                error={errors.date}
                                isUpward={true}
                                rules={{ required: "Date is required" }}
                            />
                        </div>

                        {/* Time Picker */}
                        <div>
                            <label className="block text-sm font-medium text-gray-900 mb-2">
                                Select Time
                            </label>
                            <div className="relative">
                                <input
                                    type="text"
                                    autoComplete="off"
                                    placeholder="Select or type (e.g. 12:30 PM)"
                                    {...register("time", { 
                                        required: "Time is required",
                                        pattern: {
                                            value: /^(\d{1,2}):(\d{2})(\s*[AP]M)?$/i,
                                            message: "Use format HH:MM AM/PM or HH:MM"
                                        }
                                    })}
                                    onFocus={() => setIsTimePickerOpen(true)}
                                    onBlur={() => setIsTimePickerOpen(false)} 
                                    className={`w-full h-12 px-3 pr-10 rounded-lg border text-sm placeholder:text-gray-500 focus:outline-none focus:border-blue-500 ${errors.time ? "border-red-500" : "border-gray-200"}`}
                                />
                                {errors.time && (
                                    <span className="text-xs text-red-500 mt-1">
                                        {errors.time.message}
                                    </span>
                                )}
                                <TimeSVGComponent
                                    className="absolute right-3 top-6 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none"
                                />

                                {/* Time Dropdown */}
                                {isTimePickerOpen && filteredTimeOptions.length > 0 && (
                                    <div className="absolute bottom-full left-0 right-0 z-50 mb-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                        {filteredTimeOptions.map((time) => (
                                            <div
                                                key={time}
                                                onMouseDown={(e) => {
                                                    // Prevent input blur before click registers
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    setValue("time", time, { shouldValidate: true });
                                                    setIsTimePickerOpen(false);
                                                }}
                                                className="px-4 py-2 text-sm text-gray-900 hover:bg-gray-50 cursor-pointer transition-colors"
                                            >
                                                {time}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Submit Button */}
                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-sm font-medium transition-colors disabled:opacity-50"
                        >
                            {isLoading ? "Creating..." : "Create Reminder"}
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
};

export default CreateRemainderModal;
