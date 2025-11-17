import React from "react";
import Image from "next/image";
import member1 from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/member1.png";
import member2 from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/member2.png";
import member3 from "@/public/assets/dashboard-svg/ProjectsIcon/ProjectOverviewIconSVG/member3.png";

const AssigneesComponent = () => {
  const members = [
    { id: 1, name: "Team Member 1", tasks: 4, image: member1 },
    { id: 2, name: "Team Member 2", tasks: 4, image: member2 },
    { id: 3, name: "Team Member 3", tasks: 4, image: member3 },
  ];

  return (
    <div className="px-4 pb-4 space-y-2">
      {members.map((member) => (
        <div
          key={member.id}
          className="flex items-center justify-between py-2 hover:bg-gray-50 rounded-lg px-2"
        >
          <div className="flex items-center gap-3">
            <Image
              src={member.image}
              alt={member.name}
              width={32}
              height={32}
              className="rounded-full"
            />
            <span className="text-sm text-gray-900">{member.name}</span>
          </div>
          <span className="text-sm text-gray-500">{member.tasks}</span>
        </div>
      ))}
    </div>
  );
};

export default AssigneesComponent;
