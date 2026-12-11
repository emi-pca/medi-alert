export type HomeMetricView = {
    id: string;
    label: string;
    value: string;
    tone: "primary" | "success" | "warning";
};

export type HomeActionView = {
    id: string;
    label: string;
    icon: "plus" | "list" | "chart";
};
