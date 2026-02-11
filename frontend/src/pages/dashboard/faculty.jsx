import { useState } from "react";
import { useFacultyGroups } from "@/hooks/use-faculty";
import { ObjectUploader } from "@/components/ObjectUploader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, BookOpen, Upload, Loader2, FileText, ArrowRight } from "lucide-react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertGroupSchema } from "@/lib/validation";
import { motion } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
export default function FacultyDashboard() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { groups, isLoading, createGroup, deleteGroup, uploadMaterial } = useFacultyGroups();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedGroupId, setSelectedGroupId] = useState(null);
  const form = useForm({
    resolver: zodResolver(insertGroupSchema)
  });
  const onSubmit = (data) => {
    createGroup.mutate(data, {
      onSuccess: () => {
        setIsDialogOpen(false);
        form.reset();
      }
    });
  };
  const handleUploadComplete = (result) => {
    console.log("[FACULTY] Upload complete callback triggered", result);

    if (!result.successful || result.successful.length === 0) {
      console.warn("[FACULTY] No successful uploads in result");
      alert("Upload failed: No files were successfully uploaded. Please try again.");
      return;
    }

    if (!selectedGroupId) {
      console.error("[FACULTY] No group selected!");
      alert("Error: No group selected. Please click the upload button on a specific group card.");
      return;
    }

    // Process each uploaded file
    result.successful.forEach((file) => {
      console.log("[FACULTY] Processing file:", file);
      const fileName = file.meta?.name || file.name || "Untitled Material";
      const fileType = file.extension === 'pdf' ? 'pdf' : file.extension === 'ppt' ? 'ppt' : 'doc';

      // Construct URL safely
      const rawUrl = file.uploadURL || file.response?.body?.url || `/api/uploads/process?name=${encodeURIComponent(fileName)}`;

      console.log("[FACULTY] Sending metadata to backend:", {
        title: fileName,
        type: fileType,
        fileUrl: rawUrl,
        groupId: selectedGroupId
      });

      uploadMaterial.mutate({
        title: fileName,
        type: fileType,
        fileUrl: rawUrl,
        groupId: selectedGroupId,
      });
    });
    setSelectedGroupId(null); // Close upload modal state implicitly
  };
  return (<div className="space-y-8">
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
      <div>
        <h1 className="text-3xl font-display font-bold text-slate-900">Faculty Dashboard</h1>
        <p className="text-slate-500">Manage your classes and upload materials</p>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogTrigger asChild>
          <Button size="lg" className="rounded-xl shadow-lg shadow-primary/20">
            <Plus className="mr-2 h-5 w-5" /> Create Group
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px] rounded-2xl">
          <DialogHeader>
            <DialogTitle>Create New Class Group</DialogTitle>
            <DialogDescription>Fill in the details below to create a new study group for your students.</DialogDescription>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>Subject Name</Label>
              <Input {...form.register("name")} placeholder="e.g. Advanced Algorithms" className="rounded-xl" />
              {form.formState.errors.name && <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Subject Code</Label>
                <Input {...form.register("subject")} placeholder="CS101" className="rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label>Batch</Label>
                <Input {...form.register("batch")} placeholder="2024" className="rounded-xl" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Class/Semester</Label>
                <Select onValueChange={(val) => form.setValue("className", val)}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Sem 1">Sem 1</SelectItem>
                    <SelectItem value="Sem 2">Sem 2</SelectItem>
                    <SelectItem value="Sem 3">Sem 3</SelectItem>
                    <SelectItem value="Sem 4">Sem 4</SelectItem>
                    <SelectItem value="Sem 5">Sem 5</SelectItem>
                    <SelectItem value="Sem 6">Sem 6</SelectItem>
                    <SelectItem value="Sem 7">Sem 7</SelectItem>
                    <SelectItem value="Sem 8">Sem 8</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Department</Label>
                <Select onValueChange={(val) => form.setValue("department", val)}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="Select Department" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">ALL Departments</SelectItem>
                    <SelectItem value="CSE">Computer Science</SelectItem>
                    <SelectItem value="ECE">Electronics</SelectItem>
                    <SelectItem value="MECH">Mechanical</SelectItem>
                    <SelectItem value="CIVIL">Civil</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button type="submit" className="w-full rounded-xl" disabled={createGroup.isPending}>
              {createGroup.isPending ? <Loader2 className="animate-spin" /> : "Create Group"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>

    {isLoading ? (<div className="flex justify-center py-20">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
    </div>) : groups?.length === 0 ? (<div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-200">
      <BookOpen className="h-16 w-16 mx-auto text-slate-300 mb-4" />
      <h3 className="text-xl font-semibold text-slate-900">No groups created</h3>
      <p className="text-slate-500 mb-6">Create a group to start sharing materials</p>
      <Button variant="outline" onClick={() => setIsDialogOpen(true)}>Create First Group</Button>
    </div>) : (<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {groups?.map((group, i) => (<motion.div key={group.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}>
        <Card className="h-full flex flex-col hover:shadow-xl transition-all duration-300 border-slate-100">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4">
            <div className="flex justify-between items-start">
              <div>
                <CardTitle
                  className="text-xl font-bold text-slate-800 flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity"
                  onClick={() => setLocation(`/dashboard/faculty/group/${group.id}`)}
                >
                  {group.name}
                  <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
                </CardTitle>
                <CardDescription className="font-mono text-xs mt-1 bg-white inline-block px-2 py-1 rounded border">
                  {group.subject}
                </CardDescription>
              </div>
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive" onClick={() => {
                if (confirm("Are you sure? This will delete all materials in this group.")) {
                  deleteGroup.mutate(group.id);
                }
              }}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="flex-1 pt-6 space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-slate-400 block text-xs uppercase tracking-wider">Class</span>
                <span className="font-semibold">{group.className}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-xs uppercase tracking-wider">Batch</span>
                <span className="font-semibold">{group.batch}</span>
              </div>
              <div className="col-span-2">
                <span className="text-slate-400 block text-xs uppercase tracking-wider">Department</span>
                <Badge variant="outline" className="mt-1">{group.department === 'ALL' ? 'Multi-Department' : group.department}</Badge>
              </div>
            </div>

            {/* Material List (Status Check) */}
            <div className="pt-4 border-t border-slate-100 space-y-2">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Current Materials</span>
              {group.materials && group.materials.length > 0 ? (
                <div className="space-y-2 max-h-[150px] overflow-y-auto pr-2 custom-scrollbar">
                  {group.materials.map((m) => (
                    <div key={m.id} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100 text-sm">
                      <div className="flex items-center gap-2 truncate">
                        <FileText className="h-4 w-4 text-primary shrink-0" />
                        <span className="truncate font-medium">{m.title}</span>
                      </div>
                      <Badge variant="secondary" className="text-[10px] h-5">{m.type}</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 text-slate-400 text-xs italic bg-slate-50/50 rounded-lg border border-dashed">
                  No materials uploaded yet
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-100">
              <div className="flex justify-between items-center mb-4">
                <span className="text-sm font-medium text-slate-600">Materials</span>
                <span className="text-xs bg-slate-100 px-2 py-0.5 rounded-full text-slate-600">
                  Files
                </span>
              </div>

              {/* Integration of ObjectUploader */}
              <ObjectUploader onGetUploadParameters={async (file) => {
                // This matches the provided blueprint logic
                const res = await fetch("/api/uploads/request-url", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    name: file.name,
                    size: file.size,
                    contentType: file.type,
                  }),
                });
                const data = await res.json();

                // Fix for [Uppy] Failed to construct 'URL': Invalid URL
                // Uppy's AwsS3 plugin requires an absolute URL
                const absoluteUrl = data.uploadURL.startsWith('/')
                  ? `${window.location.origin}${data.uploadURL}`
                  : data.uploadURL;

                return {
                  method: "PUT",
                  url: absoluteUrl,
                  headers: { "Content-Type": file.type },
                };
              }} onComplete={handleUploadComplete} buttonClassName="w-full bg-slate-900 hover:bg-slate-800 text-white rounded-xl shadow-lg shadow-slate-900/20"
                onClick={(e) => {
                  e.stopPropagation(); // Prevent navigation when clicking upload button
                  setSelectedGroupId(group.id);
                }}>
                <div className="flex items-center gap-2">
                  <Upload className="h-4 w-4" /> Upload Material
                </div>
              </ObjectUploader>
            </div>
          </CardContent>
        </Card>
      </motion.div>))}
    </div>)}
  </div>);
}
