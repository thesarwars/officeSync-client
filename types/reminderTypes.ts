export interface IReminder {
    id: string;
    title: string;
    note: string;
    date: string;
    time: string;
    isDone: boolean;
    createdAt: Date;
}
