import { apiClient } from "./apiClient";

export type PastSessionsFilters = {
  roleType?: string;
  difficulty?: string;
  daysRange?: number;
  sortByScore?: "asc" | "desc";
  page?: number;
  limit?: number;
};

export async function getPastSessions(filters: PastSessionsFilters = {}) {
  const response = await apiClient.get("/api/session/", { params: filters });
  return response.data;
}
