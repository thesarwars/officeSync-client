/* eslint-disable @typescript-eslint/no-explicit-any */
import EmptyProjectState from "./EmptyProjectState";

interface ProjectContentProps {
  projects: any[];
  activeView: string;
  onCreateProject: () => void;
}

const ProjectContent = ({
  projects,
  activeView,
  onCreateProject,
}: ProjectContentProps) => {
  if (projects.length === 0) {
    return <EmptyProjectState onCreateProject={onCreateProject} />;
  }

  return (
    <div className="p-4">
      {/* Projects will be displayed here based on activeView */}
      <p className="text-gray-600">
        Projects will be shown in {activeView} view
      </p>
    </div>
  );
};
export default ProjectContent;
