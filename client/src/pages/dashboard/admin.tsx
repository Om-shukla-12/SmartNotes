import { useAdmin } from "@/hooks/use-admin";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Check, X, MessageSquare, Mail, ShieldAlert } from "lucide-react";
import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function AdminDashboard() {
  const { 
    pendingFaculty, 
    feedbacks, 
    messages, 
    loadingFaculty, 
    loadingFeedbacks, 
    loadingMessages,
    approveFaculty,
    rejectFaculty 
  } = useAdmin();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold text-slate-900">Admin Portal</h1>
        <p className="text-slate-500">Overview of platform activity and requests</p>
      </div>

      <Tabs defaultValue="faculty" className="w-full">
        <TabsList className="bg-white p-1 rounded-xl shadow-sm border border-slate-100 h-14 mb-8">
          <TabsTrigger value="faculty" className="rounded-lg h-12 px-6 data-[state=active]:bg-slate-900 data-[state=active]:text-white transition-all">
             Faculty Approvals 
             {pendingFaculty?.length ? (
               <Badge className="ml-2 bg-red-500 hover:bg-red-600 text-white border-0">{pendingFaculty.length}</Badge>
             ) : null}
          </TabsTrigger>
          <TabsTrigger value="messages" className="rounded-lg h-12 px-6 data-[state=active]:bg-slate-900 data-[state=active]:text-white transition-all">
            Messages
          </TabsTrigger>
          <TabsTrigger value="feedback" className="rounded-lg h-12 px-6 data-[state=active]:bg-slate-900 data-[state=active]:text-white transition-all">
            Feedbacks
          </TabsTrigger>
        </TabsList>

        <TabsContent value="faculty" className="space-y-4">
          {loadingFaculty ? (
            <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
          ) : pendingFaculty?.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-200">
              <ShieldAlert className="h-12 w-12 mx-auto text-slate-300 mb-4" />
              <p className="text-slate-500">No pending faculty approvals</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingFaculty?.map((faculty) => (
                <motion.div key={faculty.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <Card className="rounded-2xl border-slate-200 hover:shadow-lg transition-shadow">
                    <CardHeader className="flex flex-row items-center gap-4">
                      <Avatar className="h-12 w-12 border-2 border-white shadow-sm">
                        <AvatarFallback className="bg-primary/10 text-primary">{faculty.name[0]}</AvatarFallback>
                      </Avatar>
                      <div>
                        <CardTitle>{faculty.name}</CardTitle>
                        <CardDescription>{faculty.email}</CardDescription>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex justify-between items-center mb-6 bg-slate-50 p-3 rounded-lg">
                        <span className="text-sm text-slate-500">Department</span>
                        <Badge variant="outline" className="bg-white">{faculty.department}</Badge>
                      </div>
                      <div className="flex gap-3">
                        <Button 
                          className="flex-1 rounded-xl bg-green-600 hover:bg-green-700"
                          onClick={() => approveFaculty.mutate(faculty.id)}
                        >
                          <Check className="mr-2 h-4 w-4" /> Approve
                        </Button>
                        <Button 
                          variant="outline" 
                          className="flex-1 rounded-xl text-red-600 hover:text-red-700 hover:bg-red-50 border-red-100"
                          onClick={() => rejectFaculty.mutate(faculty.id)}
                        >
                          <X className="mr-2 h-4 w-4" /> Reject
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="messages" className="space-y-4">
          <div className="grid gap-4">
            {loadingMessages ? <Loader2 className="animate-spin mx-auto" /> : 
             messages?.map((msg) => (
               <Card key={msg.id} className="rounded-2xl">
                 <CardHeader>
                   <div className="flex justify-between">
                     <div className="flex items-center gap-2">
                       <Mail className="h-4 w-4 text-blue-500" />
                       <span className="font-semibold">{msg.name}</span>
                     </div>
                     <span className="text-xs text-slate-400">{new Date(msg.createdAt!).toLocaleDateString()}</span>
                   </div>
                   <CardDescription>{msg.email}</CardDescription>
                 </CardHeader>
                 <CardContent>
                   <p className="text-slate-600 bg-slate-50 p-4 rounded-xl text-sm">{msg.message}</p>
                 </CardContent>
               </Card>
             ))}
          </div>
        </TabsContent>

        <TabsContent value="feedback" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {loadingFeedbacks ? <Loader2 className="animate-spin mx-auto" /> : 
             feedbacks?.map((item) => (
               <Card key={item.id} className="rounded-2xl bg-yellow-50/50 border-yellow-100">
                 <CardHeader>
                   <div className="flex justify-between">
                     <div className="flex items-center gap-2">
                       <MessageSquare className="h-4 w-4 text-yellow-600" />
                       <span className="font-semibold">{item.name}</span>
                     </div>
                   </div>
                 </CardHeader>
                 <CardContent>
                   <p className="text-slate-700 italic">"{item.message}"</p>
                 </CardContent>
               </Card>
             ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
