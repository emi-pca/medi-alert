export type HomeMetric = {
    id: string;
    label: string;
    value: string;
    tone: "primary" | "success" | "warning";
};

export type HomeAction = {
    id: string;
    label: string;
    icon: "plus" | "list" | "chart";
};
