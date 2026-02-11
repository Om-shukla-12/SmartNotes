import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
export function usePublic() {
    const { toast } = useToast();
    const sendContactMessage = useMutation({
        mutationFn: async (data) => {
            const res = await fetch(api.public.contact.path, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            if (!res.ok)
                throw new Error("Failed to send message");
            return api.public.contact.responses[201].parse(await res.json());
        },
        onSuccess: () => {
            toast({ title: "Sent!", description: "We'll get back to you soon." });
        },
        onError: () => {
            toast({ title: "Error", description: "Failed to send message", variant: "destructive" });
        },
    });
    const sendFeedback = useMutation({
        mutationFn: async (data) => {
            const res = await fetch(api.public.feedback.path, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            if (!res.ok)
                throw new Error("Failed to send feedback");
            return api.public.feedback.responses[201].parse(await res.json());
        },
        onSuccess: () => {
            toast({ title: "Thank you!", description: "Your feedback helps us improve." });
        },
        onError: () => {
            toast({ title: "Error", description: "Failed to send feedback", variant: "destructive" });
        },
    });
    return {
        sendContactMessage,
        sendFeedback,
    };
}
