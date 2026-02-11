import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
export function useAdmin() {
    const queryClient = useQueryClient();
    const { toast } = useToast();
    const { data: pendingFaculty, isLoading: loadingFaculty } = useQuery({
        queryKey: [api.admin.pendingFaculty.path],
        queryFn: async () => {
            const res = await fetch(api.admin.pendingFaculty.path, { credentials: "include" });
            if (!res.ok)
                throw new Error("Failed to fetch pending faculty");
            return api.admin.pendingFaculty.responses[200].parse(await res.json());
        },
    });
    const { data: feedbacks, isLoading: loadingFeedbacks } = useQuery({
        queryKey: [api.admin.feedbacks.path],
        queryFn: async () => {
            const res = await fetch(api.admin.feedbacks.path, { credentials: "include" });
            if (!res.ok)
                throw new Error("Failed to fetch feedbacks");
            return api.admin.feedbacks.responses[200].parse(await res.json());
        },
    });
    const { data: messages, isLoading: loadingMessages } = useQuery({
        queryKey: [api.admin.messages.path],
        queryFn: async () => {
            const res = await fetch(api.admin.messages.path, { credentials: "include" });
            if (!res.ok)
                throw new Error("Failed to fetch messages");
            return api.admin.messages.responses[200].parse(await res.json());
        },
    });
    const approveFaculty = useMutation({
        mutationFn: async (id) => {
            const res = await fetch(api.admin.approveFaculty.path.replace(":id", String(id)), {
                method: "POST",
                credentials: "include",
            });
            if (!res.ok)
                throw new Error("Failed to approve faculty");
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [api.admin.pendingFaculty.path] });
            toast({ title: "Approved", description: "Faculty account approved" });
        },
    });
    const rejectFaculty = useMutation({
        mutationFn: async (id) => {
            const res = await fetch(api.admin.rejectFaculty.path.replace(":id", String(id)), {
                method: "POST",
                credentials: "include",
            });
            if (!res.ok)
                throw new Error("Failed to reject faculty");
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [api.admin.pendingFaculty.path] });
            toast({ title: "Rejected", description: "Faculty request rejected" });
        },
    });
    return {
        pendingFaculty,
        feedbacks,
        messages,
        loadingFaculty,
        loadingFeedbacks,
        loadingMessages,
        approveFaculty,
        rejectFaculty,
    };
}
