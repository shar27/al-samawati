import { Navbar } from "@/components/layout/navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Briefcase, Plus, X } from "lucide-react";
import { useState } from "react";

interface JobApplication {
  id: number;
  jobTitle: string;
  company: string;
  status: "applied" | "reviewing" | "rejected" | "accepted";
  appliedDate: string;
  coverLetter: string;
}

export default function JobApplications() {
  const [applications, setApplications] = useState<JobApplication[]>([
    { id: 1, jobTitle: "Senior React Developer", company: "Tech Co", status: "reviewing", appliedDate: "3 days ago", coverLetter: "Excited about this opportunity..." },
    { id: 2, jobTitle: "Product Manager", company: "Startup", status: "applied", appliedDate: "1 week ago", coverLetter: "Looking forward to contributing..." },
  ]);
  const [showForm, setShowForm] = useState(false);
  const [newApplication, setNewApplication] = useState({
    jobTitle: "",
    company: "",
    coverLetter: ""
  });

  const handleApply = () => {
    if (newApplication.jobTitle && newApplication.company) {
      const app: JobApplication = {
        id: applications.length + 1,
        ...newApplication,
        status: "applied",
        appliedDate: "now"
      };
      setApplications([app, ...applications]);
      setNewApplication({ jobTitle: "", company: "", coverLetter: "" });
      setShowForm(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "accepted": return "bg-green-100 text-green-800";
      case "reviewing": return "bg-blue-100 text-blue-800";
      case "applied": return "bg-yellow-100 text-yellow-800";
      case "rejected": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="min-h-screen bg-background font-sans">
      <Navbar />

      <div className="container max-w-2xl px-4 md:px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-display font-bold text-foreground">Job Applications</h1>
          <Button
            onClick={() => setShowForm(!showForm)}
            className="gap-2 bg-primary hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" />
            Apply to Job
          </Button>
        </div>

        {showForm && (
          <Card className="border-muted mb-8">
            <CardHeader>
              <CardTitle>Apply to Job</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="job-title">Job Title</Label>
                <Input
                  id="job-title"
                  placeholder="e.g., Senior Developer"
                  value={newApplication.jobTitle}
                  onChange={(e) => setNewApplication({ ...newApplication, jobTitle: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="company">Company</Label>
                <Input
                  id="company"
                  placeholder="e.g., Tech Company Inc."
                  value={newApplication.company}
                  onChange={(e) => setNewApplication({ ...newApplication, company: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cover-letter">Cover Letter</Label>
                <Textarea
                  id="cover-letter"
                  placeholder="Tell them why you're interested in this role..."
                  value={newApplication.coverLetter}
                  onChange={(e) => setNewApplication({ ...newApplication, coverLetter: e.target.value })}
                  className="min-h-32"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setShowForm(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleApply}
                  disabled={!newApplication.jobTitle || !newApplication.company}
                  className="flex-1 bg-primary hover:bg-primary/90"
                >
                  Submit Application
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="space-y-4">
          {applications.map((app) => (
            <Card key={app.id} className="border-muted">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-lg">{app.jobTitle}</h3>
                    <p className="text-muted-foreground">{app.company}</p>
                  </div>
                  <Badge className={getStatusColor(app.status)}>
                    {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-3">{app.coverLetter}</p>
                <p className="text-xs text-muted-foreground">Applied {app.appliedDate}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
