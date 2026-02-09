import { useQuery } from "@tanstack/react-query";
import { api, buildUrl, type MaterialFilterParams } from "@shared/routes";

export function useStudentMaterials(filters?: MaterialFilterParams) {
  return useQuery({
    queryKey: [api.student.filter.path, filters],
    queryFn: async () => {
      // Clean up undefined filters
      const params = Object.fromEntries(
        Object.entries(filters || {}).filter(([_, v]) => v != null && v !== "")
      ) as Record<string, string>;
      
      const queryString = new URLSearchParams(params).toString();
      const url = `${api.student.filter.path}?${queryString}`;
      
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch materials");
      return api.student.filter.responses[200].parse(await res.json());
    },
    enabled: true, // Always allow fetching, even with empty filters (shows all or prompts)
  });
}
