// import EmptyProjectState from "./EmptyProjectState";
import ProjectListTable from "./ProjectListTable";
import ProjectBoard from "./ProjectBoard";

interface ProjectContentProps {
  // projects: any[];
  activeView: string;
  // onCreateProject: () => void;
}

const ProjectContent = ({
  // projects,
  activeView,
}: // onCreateProject,
ProjectContentProps) => {
  // if (projects.length === 0) {
  //   return <EmptyProjectState onCreateProject={onCreateProject} />;
  // }

  // Show ProjectListTable when activeView is "list"
  if (activeView === "list") {
    return (
      <div className="bg-white rounded-lg w-full h-full py-4">
        <ProjectListTable />
      </div>
    );
  }

  // Show ProjectBoard when activeView is "grid"
  if (activeView === "grid") {
    return (
      <div className="py-4">
        <ProjectBoard />
      </div>
    );
  }

  // Other views (gantt) will be implemented later
  return (
    <div className="p-4">
      <p className="text-gray-600">
        Projects will be shown in {activeView} view
      </p>
    </div>
  );
};

export default ProjectContent;
