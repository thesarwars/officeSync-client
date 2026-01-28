"use client";

import React, { useState } from "react";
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
    body: string;
    note: string;
    date: string;
    time: string;
}

const CreateRemainderModal: React.FC<CreateRemainderModalProps> = ({
    isOpen,
    onClose,
}) => {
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

    if (!isOpen) return null;

    const combineDateTimeToISO = (dateStr: string, timeStr: string) => {
        // timeStr format: "12:30 PM"
        const [time, period] = timeStr.split(" ");
        let [hours] = time.split(":").map(Number);
        const [, minutes] = time.split(":").map(Number);
        
        if (period === "PM" && hours !== 12) hours += 12;
        if (period === "AM" && hours === 12) hours = 0;

        const date = new Date(dateStr);
        date.setHours(hours, minutes, 0, 0);
        return date.toISOString();
    };

    const onSubmit = async (data: ReminderFormData) => {
        try {
            const triggerAt = combineDateTimeToISO(data.date, data.time);
            await createReminder({
                body: data.body,
                note: data.note,
                triggerAt,
            }).unwrap();
            
            toast.success("Reminder created successfully");
            reset();
            onClose();
        } catch {
            toast.error("Failed to create reminder");
        }
    };

    // Generate time options
    const generateTimeOptions = () => {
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
        return times;
    };

    const timeOptions = generateTimeOptions();

    return (
        <>
            {/* Overlay with glassmorphism */}
            <div
                className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100vw-2rem)] sm:w-[500px] bg-white rounded-lg shadow-xl z-50 max-h-[90vh] flex flex-col overflow-hidden">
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
                    {/* Title (mapped to body) */}
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-900 mb-2">
                            Title
                        </label>
                        <input
                            type="text"
                            placeholder="Enter Reminder Title"
                            {...register("body", { required: "Title is required" })}
                            className="w-full h-12 px-4 rounded-lg border border-gray-200 text-sm placeholder:text-gray-500 focus:outline-none focus:border-blue-500"
                        />
                        {errors.body && (
                            <span className="text-xs text-red-500 mt-1">
                                {errors.body.message}
                            </span>
                        )}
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
                                    readOnly
                                    value={selectedTime || ""}
                                    placeholder="Select"
                                    onClick={() => setIsTimePickerOpen(!isTimePickerOpen)}
                                    className="w-full h-12 px-3 pr-10 rounded-lg border border-gray-200 text-sm placeholder:text-gray-500 focus:outline-none focus:border-blue-500 cursor-pointer"
                                />
                                <TimeSVGComponent
                                    className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 cursor-pointer pointer-events-none"
                                />

                                {/* Time Dropdown */}
                                {isTimePickerOpen && (
                                    <div className="absolute bottom-full left-0 right-0 z-50 mb-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                        {timeOptions.map((time) => (
                                            <div
                                                key={time}
                                                onClick={() => {
                                                    setValue("time", time);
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
