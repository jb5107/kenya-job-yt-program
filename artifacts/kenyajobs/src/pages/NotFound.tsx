import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Briefcase } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="text-center">
        <div className="text-8xl font-bold text-primary mb-4">404</div>
        <h1 className="text-2xl font-bold text-secondary mb-2">Page Not Found</h1>
        <p className="text-muted-foreground mb-8">The page you're looking for doesn't exist or has been moved.</p>
        <div className="flex gap-3 justify-center">
          <Link href="/"><Button className="bg-primary hover:bg-primary/90">Go Home</Button></Link>
          <Link href="/jobs"><Button variant="outline" className="gap-2"><Briefcase className="w-4 h-4" />Browse Jobs</Button></Link>
        </div>
      </div>
    </div>
  );
}
