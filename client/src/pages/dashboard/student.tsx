import { useState } from "react";
import { useStudentMaterials } from "@/hooks/use-student";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { FileText, Download, Search, FileIcon, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function StudentDashboard() {
  const [filters, setFilters] = useState({
    search: "",
    department: "",
    className: "",
    batch: "",
  });

  const { data: materials, isLoading } = useStudentMaterials({
    subject: filters.search,
    department: filters.department,
    className: filters.className,
    batch: filters.batch,
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900">Student Portal</h1>
          <p className="text-slate-500">Find and download your study materials</p>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
          <Input 
            placeholder="Search by subject..." 
            className="pl-10 h-11 rounded-xl"
            value={filters.search}
            onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
          />
        </div>
        <Select onValueChange={(val) => setFilters(prev => ({ ...prev, department: val }))}>
          <SelectTrigger className="w-full md:w-[180px] h-11 rounded-xl">
            <SelectValue placeholder="Department" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="CSE">Computer Science</SelectItem>
            <SelectItem value="ECE">Electronics</SelectItem>
            <SelectItem value="MECH">Mechanical</SelectItem>
            <SelectItem value="CIVIL">Civil</SelectItem>
          </SelectContent>
        </Select>
        <Select onValueChange={(val) => setFilters(prev => ({ ...prev, className: val }))}>
          <SelectTrigger className="w-full md:w-[150px] h-11 rounded-xl">
            <SelectValue placeholder="Class/Sem" />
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

      {/* Results Grid */}
      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
      ) : materials?.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-200">
          <FileText className="h-16 w-16 mx-auto text-slate-300 mb-4" />
          <h3 className="text-xl font-semibold text-slate-900">No materials found</h3>
          <p className="text-slate-500">Try adjusting your filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {materials?.map((material, i) => (
            <motion.div
              key={material.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className="hover:shadow-lg transition-all duration-300 border-slate-100 overflow-hidden group">
                <div className={`h-2 w-full ${
                  material.type === 'pdf' ? 'bg-red-500' : 
                  material.type === 'ppt' ? 'bg-orange-500' : 'bg-blue-500'
                }`} />
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <Badge variant="secondary" className="mb-2 uppercase text-xs font-bold">
                      {material.type}
                    </Badge>
                    <span className="text-xs text-slate-400">
                      {new Date(material.uploadedAt!).toLocaleDateString()}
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
                  <Button className="w-full rounded-xl gap-2" variant="outline" onClick={() => window.open(material.fileUrl, '_blank')}>
                    <Download className="h-4 w-4" /> Download
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
