"use client";

import React from "react";
import { createPortal } from "react-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { IoClose } from "react-icons/io5";
import { ImSpinner2 } from "react-icons/im";
import { toast } from "sonner";
import ReusableInput from "@/components/ui/ReusableInput";
import ReusableSelect from "@/components/ui/ReusableSelect";
import { companyInfoSchema } from "@/schemas/onboardingSchema";
import { useCreateWorkspaceMutation, type Workspace } from "@/lib/api/workspacesApi";

type WorkspaceFormData = z.infer<typeof companyInfoSchema>;

interface CreateNewWorkspaceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated?: (workspace: Workspace) => void;
}

const companyTypes = [
  { value: "agency", label: "Agency" },
  { value: "startup", label: "Startup" },
  { value: "nonprofit", label: "Non-profit Organization" },
  { value: "vc", label: "Venture Capital" },
  { value: "other", label: "Other" },
];

const teammateSizes = ["50+", "10-49", "4-9", "2-3", "Only me"];

const CreateNewWorkspaceModal = ({
  isOpen,
  onClose,
  onCreated,
}: CreateNewWorkspaceModalProps) => {
  const [createWorkspace, { isLoading }] = useCreateWorkspaceMutation();

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<WorkspaceFormData>({
    resolver: zodResolver(companyInfoSchema),
    mode: "onChange",
    defaultValues: { companyName: "", companyType: "", teamSize: "" },
  });

  if (!isOpen || typeof document === "undefined") return null;

  const handleClose = () => {
    reset();
    onClose();
  };

  const onSubmit = async (data: WorkspaceFormData) => {
    try {
      const workspace = await createWorkspace({
        name: data.companyName,
        companyType: data.companyType,
        teamSize: data.teamSize,
      }).unwrap();
      toast.success(`Workspace "${workspace.name}" created.`);
      handleClose();
      onCreated?.(workspace);
    } catch (err) {
      // Surface the backend reason (e.g. the one-owned-workspace cap) instead of a generic retry.
      const message =
        (err as { data?: { message?: string } })?.data?.message ??
        "Could not create workspace. Please try again.";
      toast.error(message);
    }
  };

  return createPortal(
    <div
      data-portal="true"
      className="fixed inset-0 z-100 flex items-center justify-center p-4"
    >
      <div
        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
        onClick={handleClose}
      />

      <div className="relative w-full max-w-lg max-h-[90vh] flex flex-col bg-white rounded-2xl border border-gray-200 shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
          <h2 className="text-lg font-medium text-gray-900">
            Create New Workspace
          </h2>
          <button
            onClick={handleClose}
            className="p-1 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
            aria-label="Close"
            disabled={isLoading}
          >
            <IoClose className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Body */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex-1 overflow-y-auto p-6 space-y-5"
        >
          <ReusableInput
            label="What's your workspace name?"
            placeholder="Acme"
            register={register}
            name="companyName"
            inputClassName="w-full"
            error={errors.companyName}
          />

          <ReusableSelect
            label="What type of company do you work for?"
            options={companyTypes}
            control={control}
            name="companyType"
            className="w-full"
            error={errors.companyType}
          />

          <div className="space-y-2">
            <label className="block text-sm font-normal text-gray-950">
              How many teammates will use this workspace?
            </label>
            <div className="flex gap-2 flex-wrap">
              {teammateSizes.map((size) => (
                <label key={size} className="cursor-pointer">
                  <input
                    type="radio"
                    value={size}
                    {...register("teamSize")}
                    className="peer sr-only"
                  />
                  <div className="px-4 py-2 border border-gray-200 rounded-full text-sm text-gray-950 peer-checked:bg-blue-50 peer-checked:border-blue-600 peer-checked:text-blue-600 hover:border-gray-300 transition-colors">
                    {size}
                  </div>
                </label>
              ))}
            </div>
            {errors.teamSize && (
              <p className="text-sm text-red-600">
                {errors.teamSize.message as string}
              </p>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={handleClose}
              disabled={isLoading}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed min-w-[150px] cursor-pointer"
            >
              {isLoading ? (
                <>
                  <ImSpinner2 className="w-4 h-4 animate-spin" />
                  <span>Creating...</span>
                </>
              ) : (
                "Create Workspace"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
};

export default CreateNewWorkspaceModal;
