/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState, Suspense, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
// import Underline from "@tiptap/extension-underline";
import {
  TaskItem,
  TaskList,
  // BulletList,
  // OrderedList,
  // ListItem,
} from "@tiptap/extension-list";
// import Heading from "@tiptap/extension-heading";
// import Paragraph from "@tiptap/extension-paragraph";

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
      // .configure({
      //   heading: {
      //     levels: [1, 2, 3],
      //   },
      //   bulletList: {
      //     HTMLAttributes: {
      //       class: "list-disc ml-3",
      //     },
      //   },
      //   orderedList: {
      //     HTMLAttributes: {
      //       class: "list-decimal ml-3",
      //     },
      //   },
      //   paragraph: {
      //     HTMLAttributes: {
      //       class: "",
      //     },
      //   },
      // }),
      // Underline,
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
      // BulletList,
      // OrderedList,
      // Paragraph,
      // ListItem,
      // Heading.configure({
      //   levels: [1, 2, 3],
      // }),
    ],
    content: "",
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "prose prose-sm focus:outline-none min-h-[150px] p-3.5",
      },
    },
    onUpdate: ({ editor }) => {
      setValue("emailSignature", editor.getHTML());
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
      // Get HTML and clean up empty paragraphs at the end
      let emailSignature = editor?.getHTML() || "";

      // Remove trailing empty paragraphs
      emailSignature = emailSignature.replace(/(<p><\/p>\s*)+$/, "").trim();

      const formData = new FormData();
      if (values.profileImage instanceof File) {
        formData.append("profileImage", values.profileImage);
      }
      if (values.fullName) formData.append("fullName", values.fullName);
      if (values.email) formData.append("email", values.email);
      if (values.timezone) formData.append("timezone", values.timezone);
      if (emailSignature) formData.append("emailSignature", emailSignature);

      // Replace with API call
      // await updateProfile(formData).unwrap();
      // onSuccess("Profile updated successfully");
      console.log("Form submitted:", { ...values, emailSignature });
    } catch (error: any) {
      // onError(error?.data?.message || "Failed to update profile");
      console.error("Failed to update profile:", error);
    } finally {
      setIsUpdating(false);
    }
  };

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
