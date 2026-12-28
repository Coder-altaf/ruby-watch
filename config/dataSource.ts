export type DataSource = "local" | "api";

export const DATA_SOURCE: DataSource =
  process.env.NEXT_PUBLIC_DATA_SOURCE === "api"
    ? "api"
    : "local";

export const isLocalMode = DATA_SOURCE === "local";

export const isApiMode = DATA_SOURCE === "api";

export default DATA_SOURCE;