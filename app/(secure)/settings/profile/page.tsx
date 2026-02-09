/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState, Suspense, useEffect } from "react";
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
  ProfileImageUpload,
  ProfileFormFields,
  EmailSignatureEditor,
  ProfileActionButtons,
} from "@/components/modules/dashboard/settings/Profile";

import {
  profileUpdateSchema,
  ProfileUpdateValues,
} from "@/schemas/profileUpdateSchema";

import MobileBackButton from "@/components/modules/dashboard/settings/MobileBackButton";
import {  useUpdateProfileSettingsMutation,useGetProfileSettingsQuery } from "@/lib/api/settingsApi";


const ProfilePage = () => {
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [selectedTimezone, setSelectedTimezone] = useState({
    value: "Asia/Dhaka",
    label: "(GMT+6:00) Astana, Dhaka",
  });

  // Fetch initial profile settings
  const { data: profileData, isLoading: isFetching } = useGetProfileSettingsQuery(undefined);
  const [updateProfileSettings] = useUpdateProfileSettingsMutation();

  // console.log("profileData", profileData);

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
    formState: { errors },
    reset,
  } = useForm<ProfileUpdateValues>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: {
      displayName: "",
      email: "",
      timezone: "",
      signature: "",
    },
  });

  // Populate form with fetched data
  useEffect(() => {
    if (profileData?.data) {
      const { displayName, email, timezone, signature, avatarUrl } = profileData.data;
      
      reset({
        displayName: displayName || "",
        email: email || "",
        timezone: timezone || "Asia/Dhaka",
        signature: signature || "",
      });

      if (avatarUrl) {
        setProfileImage(avatarUrl);
      }

      if (timezone) {
        setSelectedTimezone({
          value: timezone,
          label: timezone, // You might need a way to find the label from the value if strictly required, but for now using value is often acceptable or you'd need the timezone list
        });
      }

      if (signature && editor && !editor.isDestroyed) {
        editor.commands.setContent(signature);
      }
    }
  }, [profileData, reset, editor]);

  // Synchronize timezone state with form value
  useEffect(() => {
    setValue("timezone", selectedTimezone.value, { shouldValidate: true });
  }, [setValue, selectedTimezone.value]);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Disabled as per user request
    e.preventDefault();
  };

  const handleRemove = () => {
    // Disabled as per user request
    // setProfileImage(null);
    // setValue("profileImage", undefined);
  };

  const handleSubmit = async (values: ProfileUpdateValues) => {
    setIsUpdating(true);
    try {
      // Get HTML and clean up empty paragraphs at the end
      let emailSignature = editor?.getHTML() || "";

      // Remove trailing empty paragraphs
      emailSignature = emailSignature.replace(/(<p><\/p>\s*)+$/, "").trim();

      const payload = {
        timezone: values.timezone,
        signature: emailSignature,
      };
      // console.log("Form submitted:", payload);

      await updateProfileSettings(payload).unwrap();
      toast.success("Profile updated successfully");
      console.log("Form submitted:", payload);
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to update profile");
      console.error("Failed to update profile:", error);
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
    <>
      <div className="flex flex-col gap-6  pb-24">
        <MobileBackButton title="Profile Settings" />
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
              selectedTimezone={selectedTimezone}
              setSelectedTimezone={setSelectedTimezone}
              disabled={true}
            />

            <EmailSignatureEditor editor={editor} />

            <ProfileActionButtons isUpdating={isUpdating} />
          </form>
        </div>
      </div>
    </>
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
