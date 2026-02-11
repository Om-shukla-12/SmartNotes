import { useParams, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Trash2, ArrowLeft, Loader2, Download } from "lucide-react";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

export default function GroupMaterials() {
    const { id } = useParams();
    const [, setLocation] = useLocation();
    const queryClient = useQueryClient();
    const { toast } = useToast();

    const { data: groups, isLoading } = useQuery({
        queryKey: [api.faculty.groups.list.path],
        queryFn: async () => {
            const res = await fetch(api.faculty.groups.list.path, { credentials: "include" });
            if (!res.ok) throw new Error("Failed to fetch groups");
            return api.faculty.groups.list.responses[200].parse(await res.json());
        },
    });

    const group = groups?.find(g => String(g.id) === id);

    const deleteMaterial = useMutation({
        // Note: We need an endpoint for deleting material. 
        // For now, this is a placeholder if not yet in api.js
        mutationFn: async (materialId) => {
            // Placeholder: Assuming /api/faculty/materials/:id
            const res = await fetch(`/api/faculty/materials/${materialId}`, {
                method: "DELETE",
                credentials: "include"
            });
            if (!res.ok) throw new Error("Failed to delete material");
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [api.faculty.groups.list.path] });
            toast({ title: "Deleted", description: "Material removed successfully" });
        },
        onError: () => {
            toast({ title: "Error", description: "Failed to delete material", variant: "destructive" });
        }
    });

    if (isLoading) {
        return (
            <div className="flex justify-center py-20">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
        );
    }

    if (!group) {
        return (
            <div className="text-center py-20">
                <h2 className="text-2xl font-bold">Group not found</h2>
                <Button onClick={() => setLocation("/dashboard/faculty")} className="mt-4">
                    Back to Dashboard
                </Button>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => setLocation("/dashboard/faculty")}>
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                    <h1 className="text-3xl font-display font-bold text-slate-900">{group.name}</h1>
                    <p className="text-slate-500">{group.subject} • {group.className} • {group.batch}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Uploaded Materials</CardTitle>
                        <CardDescription>All study materials shared with this group</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {group.materials && group.materials.length > 0 ? (
                            <div className="divide-y divide-slate-100">
                                {group.materials.map((m) => (
                                    <div key={m.id} className="py-4 flex items-center justify-between group">
                                        <div className="flex items-center gap-4">
                                            <div className={`p-3 rounded-xl ${m.type === 'pdf' ? 'bg-red-50' :
                                                    m.type === 'ppt' ? 'bg-orange-50' : 'bg-blue-50'
                                                }`}>
                                                <FileText className={`h-6 w-6 ${m.type === 'pdf' ? 'text-red-500' :
                                                        m.type === 'ppt' ? 'text-orange-500' : 'text-blue-500'
                                                    }`} />
                                            </div>
                                            <div>
                                                <h4 className="font-semibold text-slate-900">{m.title}</h4>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <Badge variant="secondary" className="text-[10px] uppercase font-bold px-1.5 py-0">
                                                        {m.type}
                                                    </Badge>
                                                    <span className="text-xs text-slate-400">
                                                        Uploaded on {new Date(m.uploadedAt).toLocaleDateString()}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="gap-2 rounded-lg"
                                                onClick={() => {
                                                    const url = m.fileUrl.startsWith('http') ? m.fileUrl : `${window.location.origin}${m.fileUrl}`;
                                                    window.open(url, '_blank');
                                                }}
                                            >
                                                <Download className="h-4 w-4" /> View
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="text-slate-400 hover:text-destructive rounded-lg"
                                                onClick={() => {
                                                    if (confirm("Are you sure you want to delete this material?")) {
                                                        deleteMaterial.mutate(m.id);
                                                    }
                                                }}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                                <FileText className="h-12 w-12 mx-auto text-slate-300 mb-4" />
                                <h3 className="text-lg font-medium text-slate-900">No materials yet</h3>
                                <p className="text-slate-500 text-sm">Start by uploading some study materials to this group</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
