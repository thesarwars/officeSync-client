import { IoClose } from "react-icons/io5";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { useCreateTask } from "@/hooks/tasks/useCreateTask";
import TaskFormFields from "./TaskFormFields";
import RichTextEditorModal from "../DetailsOverview/RichTextEditorModal";

interface CreateTaskModalProps {
    isOpen: boolean;
    onClose: () => void;
    initialStatusId?: string;
    projectId?: string;
    parentTaskId?: string;
}

const CreateTaskModal = ({ isOpen, onClose, initialStatusId, projectId, parentTaskId }: CreateTaskModalProps) => {
    // console.log("projectId", projectId);
    const {
        register,
        control,
        handleSubmit,
        errors,
        isLoadingData,
        isCreating,
        statusOptions,
        teamOptions,
        memberOptions,
        projectOptionsMap,
        labelOptionsMap,
        hasMoreProjects,
        isProjectsFetching,
        handleProjectSearch,
        handleLoadMoreProjects,
        uploadedFile,
        taskSummary,
        isEditorModalOpen,
        fileInputRef,
        handleFileChange,
        handleRemoveFile,
        handleOpenEditorModal,
        handleCloseEditorModal,
        handleSaveSummary,
        onSubmit,
    } = useCreateTask({ onClose, isOpen, initialStatusId, initialProjectId: projectId, parentTaskId });
    
    const isProjectDisabled = !!projectId;

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Glassmorphism Background */}
            <div
                className="absolute inset-0 bg-black/20 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative w-full max-w-[720px] mx-4 rounded-lg bg-white shadow-xl max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                    <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-900">New Task</span>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-500 hover:text-gray-700 transition-colors"
                    >
                        <IoClose className="w-5 h-5" />
                    </button>
                </div>

                {/* Form Content */}
                <div className="px-6 py-6 relative">
                    {isLoadingData && (
                        <div className="absolute inset-0 bg-white/50 z-10 flex items-center justify-center">
                            <LoadingSpinner />
                        </div>
                    )}
                    <form
                        onSubmit={handleSubmit(onSubmit)}
                    >
                        <TaskFormFields 
                            variant="modal"
                            register={register}
                            control={control}
                            errors={errors}
                            statusOptions={statusOptions}
                            teamOptions={teamOptions}
                            memberOptions={memberOptions}
                            projectOptionsMap={projectOptionsMap}
                            labelOptionsMap={labelOptionsMap}
                            hasMoreProjects={hasMoreProjects}
                            isProjectsFetching={isProjectsFetching}
                            handleProjectSearch={handleProjectSearch}
                            handleLoadMoreProjects={handleLoadMoreProjects}
                            taskSummary={taskSummary}
                            uploadedFile={uploadedFile}
                            fileInputRef={fileInputRef}
                            handleOpenEditorModal={handleOpenEditorModal}
                            handleFileChange={handleFileChange}
                            handleRemoveFile={handleRemoveFile}
                            isProjectDisabled={isProjectDisabled}
                        />

                        {/* Action Buttons */}
                        <button
                            type="submit"
                            disabled={isCreating || isLoadingData}
                            className="w-full h-11 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 rounded-lg text-white text-sm font-medium transition-colors flex items-center justify-center mt-5"
                        >
                            {isCreating ? <LoadingSpinner className="h-4 w-4" iconClassName="w-4 h-4 text-white" /> : "Create"}
                        </button>
                    </form>
                </div>
            </div>

            <RichTextEditorModal
                isOpen={isEditorModalOpen}
                onClose={handleCloseEditorModal}
                onSave={handleSaveSummary}
                initialContent={taskSummary}
                title="Edit Task Summary"
                placeholder="Write a task short summary"
            />
        </div>
    );
};

export default CreateTaskModal;
