import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export function useStudentMaterials(filters) {
    return useQuery({
        queryKey: [api.student.filter.path, filters],
        queryFn: async () => {
            // Clean up undefined filters
            const params = Object.fromEntries(Object.entries(filters || {}).filter(([_, v]) => v != null && v !== ""));
            const queryString = new URLSearchParams(params).toString();
            const url = `${api.student.filter.path}?${queryString}`;

            const res = await fetch(url, { credentials: "include" });
            if (!res.ok)
                throw new Error("Failed to fetch materials");
            return api.student.filter.responses[200].parse(await res.json());
        },
        enabled: true, // Always allow fetching, even with empty filters (shows all or prompts)
    });
}

export function useStudentOptions() {
    return useQuery({
        queryKey: ['student-options'],
        queryFn: async () => {
            const res = await fetch(api.student.options.path, { credentials: "include" });
            if (!res.ok) throw new Error("Failed to fetch options");
            return await res.json();
        }
    });
}
