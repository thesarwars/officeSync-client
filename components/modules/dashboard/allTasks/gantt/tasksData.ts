export interface Task {
    id: number;
    name: string;
    status: {
        name: string;
        color: string;
    };
    priority: string;
    assignees: string[];
    startDate: string;
    endDate: string;
    budgetIssues?: {
        name: string;
        startDate: string;
        endDate: string;
    };
    subTasks?: Task[];
}

export const tasksData: Task[] = [
    {
        id: 1,
        name: "Site Survey and Land Analysis",
        status: { name: "In Progress", color: "green" },
        priority: "Medium",
        assignees: ["Arfaz", "Imran"],
        startDate: "2025-12-01",
        endDate: "2025-12-10",
        subTasks: [],
    },
    {
        id: 2,
        name: "Budget Issues",
        status: { name: "At Risk", color: "red" },
        priority: "High",
        assignees: ["Sadia"],
        startDate: "2025-12-05",
        endDate: "2025-12-08",
        budgetIssues: {
            name: "Budget Issues",
            startDate: "2025-12-05",
            endDate: "2025-12-08",
        },
        subTasks: [],
    },
    {
        id: 3,
        name: "Roofing and Insulation Setpoint Construction",
        status: { name: "Pending", color: "purple" },
        priority: "Low",
        assignees: ["Rahim"],
        startDate: "2025-12-12",
        endDate: "2025-12-24",
        subTasks: [
            {
                id: 31,
                name: "Foundation Work",
                status: { name: "In Progress", color: "blue" },
                priority: "Medium",
                assignees: ["Rahim"],
                startDate: "2025-12-12",
                endDate: "2025-12-17",
            },
            {
                id: 32,
                name: "Insulation Installation",
                status: { name: "Pending", color: "orange" },
                priority: "Low",
                assignees: ["Rahim"],
                startDate: "2025-12-18",
                endDate: "2025-12-24",
            },
        ],
    },
];
