import { IoClose } from "react-icons/io5";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { useCreateTask } from "@/hooks/tasks/useCreateTask";
import TaskFormFields from "./TaskFormFields";
import RichTextEditorModal from "../DetailsOverview/RichTextEditorModal";

interface CreateTaskDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    initialStatusId?: string;
    projectId?: string;
    parentTaskId?: string;
}

const CreateTaskDrawer = ({ isOpen, onClose, initialStatusId, projectId, parentTaskId }: CreateTaskDrawerProps) => {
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

    return (
        <>
            {/* Backdrop Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/15 z-40 transition-opacity duration-300"
                    onClick={onClose}
                />
            )}

            {/* Drawer */}
            <div
                className={`fixed right-0 top-0  h-full w-full sm:w-full md:w-[65%] lg:w-[534px] bg-white z-50 shadow-xl overflow-y-auto transform transition-transform duration-300 ease-in-out ${isOpen ? "translate-x-0" : "translate-x-full"
                    }`}
            >
                {/* Drawer header */}
                <div className="flex items-center justify-between py-4.5 lg:py-6.5 px-4">
                    <p className="text-sm sm:text-base text-gray-950 font-medium">
                        Create New Task
                    </p>
                    <button
                        onClick={onClose}
                        className="text-gray-500 hover:text-gray-700 transition-colors"
                    >
                        <IoClose className="w-5 h-5 sm:w-6 sm:h-6" />
                    </button>
                </div>

                <hr className="border border-gray-200" />

                <div className="px-4 py-4 sm:py-6 relative">
                    {isLoadingData && (
                        <div className="absolute inset-0 bg-white/50 z-10 flex items-center justify-center">
                            <LoadingSpinner />
                        </div>
                    )}
                    <form
                        onSubmit={handleSubmit(onSubmit)}
                    >
                        <TaskFormFields 
                            variant="drawer"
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
                        <div className="flex flex-col sm:flex-row items-center gap-3 sm:justify-between mt-6 sm:mt-8">
                            <button
                                type="button"
                                onClick={onClose}
                                className="w-full sm:w-[140px] h-10 py-3.5 px-2.5 bg-gray-100 rounded-lg text-gray-700 text-sm font-medium transition-colors flex items-center justify-center order-2 sm:order-1"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isCreating || isLoadingData}
                                className="w-full sm:w-[140px] h-10 py-3.5 px-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 rounded-lg text-white text-sm flex items-center justify-center transition-colors order-1 sm:order-2"
                            >
                                {isCreating ? <LoadingSpinner className="h-4 w-4" iconClassName="w-4 h-4 text-white" /> : "Create"}
                            </button>
                        </div>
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
        </>
    );
};

export default CreateTaskDrawer;
