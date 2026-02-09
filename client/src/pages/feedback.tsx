import { usePublic } from "@/hooks/use-public";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertFeedbackSchema } from "@shared/schema";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2, ThumbsUp } from "lucide-react";
import { motion } from "framer-motion";

type FeedbackFormData = z.infer<typeof insertFeedbackSchema>;

export default function Feedback() {
  const { sendFeedback } = usePublic();
  const form = useForm<FeedbackFormData>({
    resolver: zodResolver(insertFeedbackSchema)
  });

  const onSubmit = (data: FeedbackFormData) => {
    sendFeedback.mutate(data, {
      onSuccess: () => form.reset()
    });
  };

  return (
    <div className="max-w-2xl mx-auto py-12">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <Card className="shadow-2xl border-slate-100 rounded-3xl overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-8 text-white text-center">
            <div className="bg-white/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
              <ThumbsUp className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-3xl font-display font-bold mb-2">We Value Your Feedback</h1>
            <p className="text-blue-100">Help us improve the learning experience for everyone</p>
          </div>
          
          <CardHeader className="pt-8">
            <CardTitle className="text-center">Share Your Thoughts</CardTitle>
            <CardDescription className="text-center">Tell us what you like or what could be better</CardDescription>
          </CardHeader>

          <CardContent className="pb-8 px-8">
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="space-y-2">
                <Label>Your Name</Label>
                <Input {...form.register("name")} className="rounded-xl h-12 bg-slate-50" placeholder="Optional" />
                {form.formState.errors.name && <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>}
              </div>

              <div className="space-y-2">
                <Label>Feedback</Label>
                <Textarea {...form.register("message")} className="rounded-xl min-h-[150px] resize-none bg-slate-50" placeholder="Your suggestions..." />
                {form.formState.errors.message && <p className="text-xs text-destructive">{form.formState.errors.message.message}</p>}
              </div>

              <Button type="submit" className="w-full h-12 rounded-xl text-lg shadow-lg shadow-blue-500/20" disabled={sendFeedback.isPending}>
                {sendFeedback.isPending ? <Loader2 className="animate-spin mr-2" /> : "Submit Feedback"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
