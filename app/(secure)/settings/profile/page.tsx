/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState, Suspense, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";

import {
  ProfileImageUpload,
  ProfileFormFields,
  EmailSignatureEditor,
  ProfileActionButtons,
} from "@/components/modules/dashboard/settings/Profile";

import {
  profileUpdateSchema,
  ProfileUpdateValues,
} from "@/schemas/profileUpdateSchema";

const ProfilePage = () => {
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [selectedTimezone, setSelectedTimezone] = useState({
    value: "Asia/Dhaka",
    label: "(GMT+6:00) Astana, Dhaka",
  });

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      TaskList,
      TaskItem.configure({
        nested: true,
      }),
    ],
    content: "",
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "prose prose-sm focus:outline-none min-h-[150px] p-3.5",
      },
    },
  });

  const {
    register,
    handleSubmit: handleFormSubmit,
    setValue,
    formState: { errors },
  } = useForm<ProfileUpdateValues>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: {
      fullName: "Elegant IT Limited",
      email: "elegantit1@gmail.com",
      timezone: "Asia/Dhaka",
      emailSignature: "",
    },
  });

  // Synchronize timezone state with form value
  useEffect(() => {
    setValue("timezone", selectedTimezone.value, { shouldValidate: true });
  }, [setValue, selectedTimezone.value]);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImage(reader.result as string);
      };
      reader.readAsDataURL(file);
      setValue("profileImage", file);
    }
  };

  const handleRemove = () => {
    setProfileImage(null);
    setValue("profileImage", undefined);
  };

  const handleSubmit = async (values: ProfileUpdateValues) => {
    setIsUpdating(true);
    try {
      const formData = new FormData();
      if (values.profileImage instanceof File) {
        formData.append("profileImage", values.profileImage);
      }
      if (values.fullName) formData.append("fullName", values.fullName);
      if (values.email) formData.append("email", values.email);
      if (values.timezone) formData.append("timezone", values.timezone);
      if (editor?.getHTML())
        formData.append("emailSignature", editor.getHTML());

      // Replace with API call
      // await updateProfile(formData).unwrap();
      // onSuccess("Profile updated successfully");
      console.log("Form submitted:", values);
    } catch (error: any) {
      // onError(error?.data?.message || "Failed to update profile");
      console.error("Failed to update profile:", error);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 px-6 pt-6 pb-24 ">
      <h1 className="text-[20px] font-medium text-gray-950">Profile</h1>

      <form
        onSubmit={handleFormSubmit(handleSubmit)}
        className="flex flex-col gap-4"
      >
        <ProfileImageUpload
          profileImage={profileImage}
          onImageSelect={handleImageSelect}
          onRemove={handleRemove}
        />

        <ProfileFormFields
          register={register}
          errors={errors}
          setValue={setValue}
          selectedTimezone={selectedTimezone}
          setSelectedTimezone={setSelectedTimezone}
        />

        <EmailSignatureEditor editor={editor} />

        <ProfileActionButtons isUpdating={isUpdating} />
      </form>
    </div>
  );
};

const ProfilePageWithSuspense = () => {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ProfilePage />
    </Suspense>
  );
};

export default ProfilePageWithSuspense;
