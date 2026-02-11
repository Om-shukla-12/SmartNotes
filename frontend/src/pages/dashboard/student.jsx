import { useState } from "react";
import { useStudentMaterials, useStudentOptions } from "@/hooks/use-student";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { FileText, Download, Search, FileIcon, Loader2, Filter, X } from "lucide-react";
import { motion } from "framer-motion";
export default function StudentDashboard() {
  // Temporary filter state (what user is selecting)
  const [tempFilters, setTempFilters] = useState({
    subject: "",
    department: "",
    className: "",
    batch: "",
  });

  // Applied filters (what's actually sent to API)
  const [appliedFilters, setAppliedFilters] = useState({
    subject: "",
    department: "",
    className: "",
    batch: "",
  });

  const { data: materials, isLoading } = useStudentMaterials(appliedFilters);
  const { data: options } = useStudentOptions();

  const handleApplyFilters = () => {
    setAppliedFilters(tempFilters);
  };

  const handleClearFilters = () => {
    const emptyFilters = {
      subject: "",
      department: "",
      className: "",
      batch: "",
    };
    setTempFilters(emptyFilters);
    setAppliedFilters(emptyFilters);
  };

  const hasActiveFilters = Object.values(appliedFilters).some(val => val !== "");
  return (<div className="space-y-8">
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
      <div>
        <h1 className="text-3xl font-display font-bold text-slate-900">Student Portal</h1>
        <p className="text-slate-500">Find and download your study materials</p>
      </div>
    </div>

    {/* Filters Bar */}
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
      <div className="flex items-center gap-2 mb-4">
        <Filter className="h-5 w-5 text-primary" />
        <h2 className="text-lg font-semibold text-slate-900">Filter Notes</h2>
        {hasActiveFilters && (
          <Badge variant="secondary" className="ml-auto">
            {Object.values(appliedFilters).filter(v => v !== "").length} active
          </Badge>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        {/* Subject Filter */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">Subject</label>
          <Select value={tempFilters.subject || ""} onValueChange={(val) => setTempFilters(prev => ({ ...prev, subject: val }))}>
            <SelectTrigger className="h-11 rounded-xl">
              <SelectValue placeholder="All Subjects" />
            </SelectTrigger>
            <SelectContent>
              {options?.subjects?.map((subject) => (
                <SelectItem key={subject} value={subject}>
                  {subject}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Department Filter */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">Department</label>
          <Select value={tempFilters.department || ""} onValueChange={(val) => setTempFilters(prev => ({ ...prev, department: val }))}>
            <SelectTrigger className="h-11 rounded-xl">
              <SelectValue placeholder="All Departments" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">ALL Departments</SelectItem>
              {options?.departments?.map((dept) => (
                <SelectItem key={dept} value={dept}>
                  {dept}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Batch Filter */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">Batch (Year)</label>
          <Select value={tempFilters.batch || ""} onValueChange={(val) => setTempFilters(prev => ({ ...prev, batch: val }))}>
            <SelectTrigger className="h-11 rounded-xl">
              <SelectValue placeholder="All Batches" />
            </SelectTrigger>
            <SelectContent>
              {options?.batches?.map((batch) => (
                <SelectItem key={batch} value={batch}>
                  {batch}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Class/Semester Filter */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">Class / Semester</label>
          <Select value={tempFilters.className || ""} onValueChange={(val) => setTempFilters(prev => ({ ...prev, className: val }))}>
            <SelectTrigger className="h-11 rounded-xl">
              <SelectValue placeholder="All Classes" />
            </SelectTrigger>
            <SelectContent>
              {options?.classes?.map((cls) => (
                <SelectItem key={cls} value={cls}>
                  {cls}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <Button
          onClick={handleApplyFilters}
          className="flex-1 rounded-xl gap-2 h-11"
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Applying...
            </>
          ) : (
            <>
              <Filter className="h-4 w-4" />
              Apply Filters
            </>
          )}
        </Button>
        <Button
          onClick={handleClearFilters}
          variant="outline"
          className="rounded-xl gap-2 h-11"
          disabled={isLoading}
        >
          <X className="h-4 w-4" />
          Clear
        </Button>
      </div>
    </div>

    {/* Results Section */}
    {!isLoading && materials && materials.length > 0 && (
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-slate-600">
          Found <span className="font-semibold text-slate-900">{materials.length}</span> material{materials.length !== 1 ? 's' : ''}
        </p>
      </div>
    )}

    {/* Results Grid */}
    {isLoading ? (<div className="flex justify-center py-20">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
    </div>) : materials?.length === 0 ? (<div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-200">
      <FileText className="h-16 w-16 mx-auto text-slate-300 mb-4" />
      <h3 className="text-xl font-semibold text-slate-900">No materials found</h3>
      <p className="text-slate-500 mb-2">
        {hasActiveFilters ? "No materials match your current filters" : "No materials available"}
      </p>
      {hasActiveFilters && (
        <Button onClick={handleClearFilters} variant="outline" className="mt-4 rounded-xl">
          Clear Filters
        </Button>
      )}
    </div>) : (<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {materials?.map((material, i) => (<motion.div key={material.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
        <Card className="hover:shadow-lg transition-all duration-300 border-slate-100 overflow-hidden group">
          <div className={`h-2 w-full ${material.type === 'pdf' ? 'bg-red-500' :
            material.type === 'ppt' ? 'bg-orange-500' : 'bg-blue-500'}`} />
          <CardHeader className="pb-2">
            <div className="flex justify-between items-start">
              <Badge variant="secondary" className="mb-2 uppercase text-xs font-bold">
                {material.type}
              </Badge>
              <span className="text-xs text-slate-400">
                {new Date(material.uploadedAt).toLocaleDateString()}
              </span>
            </div>
            <CardTitle className="text-lg leading-tight group-hover:text-primary transition-colors">
              {material.title}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-slate-500 space-y-1">
              <div className="flex items-center gap-2">
                <FileIcon className="h-4 w-4" />
                <span>{material.subject}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-medium">By:</span>
                <span>{material.facultyName}</span>
              </div>
            </div>
          </CardContent>
          <CardFooter className="pt-2 bg-slate-50/50">
            <Button className="w-full rounded-xl gap-2" variant="outline" onClick={() => {
              if (!material.fileUrl) return;
              // Ensure the URL is absolute if it's a relative API path
              const url = material.fileUrl.startsWith('http') ? material.fileUrl : `${window.location.origin}${material.fileUrl}`;
              const link = document.createElement('a');
              link.href = url;
              link.target = '_blank';
              link.setAttribute('download', material.title);
              document.body.appendChild(link);
              link.click();
              link.remove();
            }}>
              <Download className="h-4 w-4" /> Download
            </Button>
          </CardFooter>
        </Card>
      </motion.div>))}
    </div>)}
  </div>);
}
