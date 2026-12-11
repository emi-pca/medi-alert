export type HomeMetricModel = {
    id: string;
    label: string;
    value: string;
    tone: "primary" | "success" | "warning";
};

export type HomeActionModel = {
    id: string;
    label: string;
    icon: "plus" | "list" | "chart";
};
