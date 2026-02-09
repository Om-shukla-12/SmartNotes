import { usePublic } from "@/hooks/use-public";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertContactMessageSchema } from "@shared/schema";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Mail, Phone, MapPin, Loader2, Send } from "lucide-react";
import { motion } from "framer-motion";

type ContactFormData = z.infer<typeof insertContactMessageSchema>;

export default function Contact() {
  const { sendContactMessage } = usePublic();
  const form = useForm<ContactFormData>({
    resolver: zodResolver(insertContactMessageSchema)
  });

  const onSubmit = (data: ContactFormData) => {
    sendContactMessage.mutate(data, {
      onSuccess: () => form.reset()
    });
  };

  return (
    <div className="max-w-5xl mx-auto py-12">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="grid md:grid-cols-2 gap-12"
      >
        <div className="space-y-8">
          <div>
            <h1 className="text-4xl font-display font-bold text-slate-900 mb-4">Get in Touch</h1>
            <p className="text-slate-500 text-lg">
              Have questions or suggestions? We'd love to hear from you. Fill out the form and we'll be in touch shortly.
            </p>
          </div>

          <div className="space-y-6">
            <Card className="bg-blue-50 border-none shadow-none">
              <CardContent className="flex items-center gap-4 p-6">
                <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                  <Mail className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">Email Us</h3>
                  <p className="text-slate-500">support@smartnotes.edu</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-purple-50 border-none shadow-none">
              <CardContent className="flex items-center gap-4 p-6">
                <div className="h-12 w-12 rounded-full bg-purple-100 flex items-center justify-center text-purple-600">
                  <Phone className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">Call Us</h3>
                  <p className="text-slate-500">+1 (555) 123-4567</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-emerald-50 border-none shadow-none">
              <CardContent className="flex items-center gap-4 p-6">
                <div className="h-12 w-12 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                  <MapPin className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">Visit Us</h3>
                  <p className="text-slate-500">123 University Ave, Tech City</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <Card className="shadow-2xl border-slate-100 rounded-3xl">
          <CardHeader>
            <CardTitle>Send a Message</CardTitle>
            <CardDescription>We typically reply within 24 hours</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input {...form.register("name")} className="rounded-xl h-12" placeholder="Your name" />
                {form.formState.errors.name && <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>}
              </div>

              <div className="space-y-2">
                <Label>Email</Label>
                <Input {...form.register("email")} type="email" className="rounded-xl h-12" placeholder="your@email.com" />
                {form.formState.errors.email && <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>}
              </div>

              <div className="space-y-2">
                <Label>Message</Label>
                <Textarea {...form.register("message")} className="rounded-xl min-h-[150px] resize-none" placeholder="How can we help?" />
                {form.formState.errors.message && <p className="text-xs text-destructive">{form.formState.errors.message.message}</p>}
              </div>

              <Button type="submit" className="w-full h-12 rounded-xl" disabled={sendContactMessage.isPending}>
                {sendContactMessage.isPending ? <Loader2 className="animate-spin mr-2" /> : <Send className="mr-2 h-4 w-4" />}
                Send Message
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
