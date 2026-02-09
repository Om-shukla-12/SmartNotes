import { motion } from "framer-motion";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, Book, Download, Users, Shield } from "lucide-react";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function Landing() {
  const cardsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".branch-card", {
        scrollTrigger: {
          trigger: cardsRef.current,
          start: "top 80%",
        },
        y: 100,
        opacity: 0,
        duration: 0.8,
        stagger: 0.2,
        ease: "power3.out",
      });
    }, cardsRef);

    return () => ctx.revert();
  }, []);

  return (
    <div className="space-y-24 pb-20">
      {/* Hero Section */}
      <section className="relative pt-10 md:pt-20 text-center md:text-left flex flex-col md:flex-row items-center gap-12">
        <motion.div 
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="flex-1 space-y-8"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-blue-600 font-semibold text-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
            Smart Learning Portal
          </div>
          
          <h1 className="text-5xl md:text-7xl font-display font-bold leading-tight text-slate-900">
            Notes sharing <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
              made intelligent
            </span>
          </h1>
          
          <p className="text-xl text-slate-500 max-w-lg leading-relaxed">
            Access study materials, share resources, and connect with faculty in one unified platform designed for modern education.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <Link href="/auth?mode=register">
              <Button size="xl" className="h-14 px-8 text-lg rounded-2xl shadow-xl shadow-blue-500/20 hover:shadow-blue-500/30 hover:-translate-y-1 transition-all">
                Get Started <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/developers">
              <Button variant="outline" size="xl" className="h-14 px-8 text-lg rounded-2xl hover:bg-slate-50">
                Meet the Team
              </Button>
            </Link>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="flex-1 relative"
        >
          <div className="relative w-full aspect-square max-w-[500px] mx-auto">
            {/* Abstract blobs/shapes */}
            <div className="absolute top-0 right-0 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-float"></div>
            <div className="absolute top-0 left-0 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-float" style={{ animationDelay: "2s" }}></div>
            <div className="absolute -bottom-8 left-20 w-72 h-72 bg-indigo-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-float" style={{ animationDelay: "4s" }}></div>
            
            {/* Hero Illustration Placeholder */}
            {/* Using a nice SVG composition or Unsplash */}
            {/* illustration: 3d stack of books and laptop */}
            <img 
              src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
              alt="Students collaborating" 
              className="relative z-10 rounded-3xl shadow-2xl border-4 border-white object-cover w-full h-full rotate-3 hover:rotate-0 transition-all duration-500"
            />
          </div>
        </motion.div>
      </section>

      {/* Stats/Features Banner */}
      <section className="bg-white rounded-3xl p-8 md:p-12 shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-col md:flex-row justify-between gap-8">
        {[
          { icon: Users, label: "Active Students", value: "2,000+" },
          { icon: Book, label: "Study Resources", value: "500+" },
          { icon: Download, label: "Daily Downloads", value: "1,200+" },
          { icon: Shield, label: "Verified Faculty", value: "50+" },
        ].map((stat, i) => (
          <div key={i} className="flex items-center gap-4 group">
            <div className="h-14 w-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <stat.icon className="h-7 w-7" />
            </div>
            <div>
              <div className="text-2xl font-bold font-display text-slate-900">{stat.value}</div>
              <div className="text-slate-500 font-medium">{stat.label}</div>
            </div>
          </div>
        ))}
      </section>

      {/* Branch Cards (GSAP Animated) */}
      <section ref={cardsRef} className="space-y-12">
        <div className="text-center space-y-4">
          <h2 className="text-4xl font-display font-bold text-slate-900">Explore by Department</h2>
          <p className="text-slate-500 text-lg">Curated materials for every engineering discipline</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            { name: "Computer Science", color: "bg-blue-500", desc: "Algorithms, Web Dev, AI" },
            { name: "Electronics", color: "bg-purple-500", desc: "Circuits, VLSI, IoT" },
            { name: "Mechanical", color: "bg-orange-500", desc: "Thermodynamics, CAD, Robotics" },
            { name: "Civil", color: "bg-emerald-500", desc: "Structures, Geotech, Surveying" },
            { name: "Information Tech", color: "bg-indigo-500", desc: "Networks, DBMS, Security" },
            { name: "Electrical", color: "bg-yellow-500", desc: "Machines, Power Systems, Control" },
          ].map((dept, i) => (
            <div key={i} className="branch-card bg-white p-8 rounded-3xl border border-slate-100 shadow-lg hover:shadow-2xl transition-all duration-300 group cursor-pointer">
              <div className={`h-12 w-12 rounded-xl mb-6 ${dept.color} text-white flex items-center justify-center shadow-lg`}>
                <Book className="h-6 w-6" />
              </div>
              <h3 className="text-2xl font-bold font-display text-slate-900 mb-2 group-hover:text-primary transition-colors">{dept.name}</h3>
              <p className="text-slate-500 mb-6">{dept.desc}</p>
              <div className="flex items-center text-primary font-semibold text-sm group-hover:translate-x-2 transition-transform">
                View Materials <ArrowRight className="ml-1 h-4 w-4" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
