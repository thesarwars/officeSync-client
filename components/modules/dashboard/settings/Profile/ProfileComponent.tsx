/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  TaskItem,
  TaskList,
} from "@tiptap/extension-list";



import {
  profileUpdateSchema,
  ProfileUpdateValues,
} from "@/schemas/profileUpdateSchema";

import { useUpdateProfileSettingsMutation, useGetProfileSettingsQuery } from "@/lib/api/settingsApi";
import { ProfileImageUpload } from "./ProfileImageUpload";
import { ProfileFormFields } from "./ProfileFormFields";
import { EmailSignatureEditor } from "./EmailSignatureEditor";
import { ProfileActionButtons } from "./ProfileActionButtons";

const ProfileComponent = () => {
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  // Fetch initial profile settings
  const { data: profileData, isLoading: isFetching } = useGetProfileSettingsQuery(undefined);
  const [updateProfileSettings] = useUpdateProfileSettingsMutation();

  const editor = useEditor({
    extensions: [
      StarterKit,
      TaskList.configure({
        HTMLAttributes: {
          class: "list-none ml-0",
        },
      }),
      TaskItem.configure({
        nested: true,
        HTMLAttributes: {
          class: "flex items-start gap-2",
        },
      }),
    ],
    content: "",
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "prose prose-sm focus:outline-none min-h-[150px] p-3.5",
      },
    },
    onUpdate: ({ editor }) => {
      setValue("signature", editor.getHTML());
    },
  });

  const {
    register,
    handleSubmit: handleFormSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm<ProfileUpdateValues>({
    resolver: zodResolver(profileUpdateSchema),
    values: {
      displayName: profileData?.data?.displayName || "",
      email: profileData?.data?.email || "",
      timezone: profileData?.data?.timezone || "Asia/Dhaka",
      signature: profileData?.data?.signature || "",
    },
  });

  // Handle Initial Image and Signature Setup
  useEffect(() => {
    if (profileData?.data) {
      const { signature, avatarUrl } = profileData.data;

      if (avatarUrl) {
        setProfileImage(avatarUrl);
      }

      if (signature && editor && !editor.isDestroyed && editor.isEmpty) {
        editor.commands.setContent(signature);
      }
    }
  }, [profileData?.data, editor]);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
  };

  const handleRemove = () => {
    // Disabled functionality
  };

  const handleSubmit = async (values: ProfileUpdateValues) => {
    setIsUpdating(true);
    try {
      let emailSignature = editor?.getHTML() || "";
      emailSignature = emailSignature.replace(/(<p><\/p>\s*)+$/, "").trim();

      const payload = {
        timezone: values.timezone,
        signature: emailSignature,
      };

      await updateProfileSettings(payload).unwrap();
      toast.success("Profile updated successfully");
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to update profile");
    } finally {
      setIsUpdating(false);
    }
  };

  if (isFetching) {
    return (
      <div className="flex h-[50vh] w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="px-4 lg:px-6 pt-2 lg:pt-6">
      <h1 className="hidden lg:block text-[20px] font-medium text-gray-950">Profile</h1>

      <form
        onSubmit={handleFormSubmit(handleSubmit)}
        className="flex flex-col gap-4"
      >
        <ProfileImageUpload
          profileImage={profileImage}
          onImageSelect={handleImageSelect}
          onRemove={handleRemove}
          disabled={true}
          userName={profileData?.data?.displayName}
        />

        <ProfileFormFields
          register={register}
          errors={errors}
          setValue={setValue}
          control={control}
          disabled={true}
        />

        <EmailSignatureEditor editor={editor} />

        <ProfileActionButtons isUpdating={isUpdating} />
      </form>
    </div>
  );
};

export default ProfileComponent;
