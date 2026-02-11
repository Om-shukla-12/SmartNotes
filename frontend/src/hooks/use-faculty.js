import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
export function useFacultyGroups() {
    const queryClient = useQueryClient();
    const { toast } = useToast();
    const { data: groups, isLoading } = useQuery({
        queryKey: [api.faculty.groups.list.path],
        queryFn: async () => {
            const res = await fetch(api.faculty.groups.list.path, { credentials: "include" });
            if (!res.ok)
                throw new Error("Failed to fetch groups");
            return api.faculty.groups.list.responses[200].parse(await res.json());
        },
    });
    const createGroup = useMutation({
        mutationFn: async (data) => {
            const res = await fetch(api.faculty.groups.create.path, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
                credentials: "include",
            });
            if (!res.ok)
                throw new Error("Failed to create group");
            return api.faculty.groups.create.responses[201].parse(await res.json());
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [api.faculty.groups.list.path] });
            toast({ title: "Success", description: "Group created successfully" });
        },
        onError: () => {
            toast({ title: "Error", description: "Failed to create group", variant: "destructive" });
        },
    });
    const deleteGroup = useMutation({
        mutationFn: async (id) => {
            const res = await fetch(api.faculty.groups.delete.path.replace(":id", String(id)), {
                method: "DELETE",
                credentials: "include",
            });
            if (!res.ok)
                throw new Error("Failed to delete group");
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [api.faculty.groups.list.path] });
            toast({ title: "Success", description: "Group deleted" });
        },
    });
    const uploadMaterial = useMutation({
        mutationFn: async (data) => {
            console.log("[UPLOAD] Starting upload with data:", data);
            const res = await fetch(api.faculty.uploadMaterial.path, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
                credentials: "include",
            });
            console.log("[UPLOAD] Response status:", res.status);
            if (!res.ok) {
                const errorText = await res.text();
                console.error("[UPLOAD] Error response:", errorText);
                throw new Error(`Failed to save material: ${errorText}`);
            }
            const jsonData = await res.json();
            console.log("[UPLOAD] Success response:", jsonData);
            return api.faculty.uploadMaterial.responses[201].parse(jsonData);
        },
        onSuccess: () => {
            console.log("[UPLOAD] Upload mutation succeeded");
            queryClient.invalidateQueries({ queryKey: [api.faculty.groups.list.path] });
            toast({ title: "Success", description: "Material uploaded successfully" });
        },
        onError: (error) => {
            console.error("[UPLOAD] Upload mutation failed:", error);
            toast({
                title: "Upload Failed",
                description: error.message || "Failed to upload material",
                variant: "destructive"
            });
        },
    });
    return {
        groups,
        isLoading,
        createGroup,
        deleteGroup,
        uploadMaterial,
    };
}
