import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Github, Linkedin, Twitter } from "lucide-react";

const developers = [
  {
    name: "Alex Johnson",
    role: "Full Stack Developer",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?fit=crop&w=400&h=400",
    bio: "Passionate about building scalable web applications and intuitive user interfaces.",
  },
  {
    name: "Sarah Chen",
    role: "UI/UX Designer",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?fit=crop&w=400&h=400",
    bio: "Creating beautiful and accessible digital experiences is my calling.",
  },
  {
    name: "Michael Smith",
    role: "Backend Engineer",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?fit=crop&w=400&h=400",
    bio: "Architecting robust server-side solutions and optimizing database performance.",
  },
  {
    name: "Emily Davis",
    role: "Frontend Specialist",
    image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?fit=crop&w=400&h=400",
    bio: "React enthusiast with a keen eye for animations and responsive design.",
  },
];

export default function Developers() {
  return (
    <div className="space-y-12 pb-12">
      <div className="text-center max-w-2xl mx-auto space-y-4">
        <h1 className="text-4xl font-display font-bold text-slate-900">Meet the Team</h1>
        <p className="text-slate-500 text-lg">
          The creative minds behind SmartNotes, dedicated to revolutionizing the educational experience.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {developers.map((dev, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.2, duration: 0.5 }}
          >
            <Card className="overflow-hidden border-none shadow-xl hover:shadow-2xl transition-all duration-300 group rounded-3xl h-full">
              <div className="relative overflow-hidden aspect-[4/5]">
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10 opacity-60 group-hover:opacity-80 transition-opacity" />
                <img 
                  src={dev.image} 
                  alt={dev.name} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                
                <div className="absolute bottom-0 left-0 right-0 p-6 z-20 text-white transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                  <h3 className="text-xl font-bold font-display">{dev.name}</h3>
                  <p className="text-blue-300 font-medium mb-2">{dev.role}</p>
                  <p className="text-sm text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100">
                    {dev.bio}
                  </p>
                  
                  <div className="flex gap-4 mt-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-200">
                    <a href="#" className="hover:text-blue-400 transition-colors"><Github className="h-5 w-5" /></a>
                    <a href="#" className="hover:text-blue-400 transition-colors"><Linkedin className="h-5 w-5" /></a>
                    <a href="#" className="hover:text-blue-400 transition-colors"><Twitter className="h-5 w-5" /></a>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
