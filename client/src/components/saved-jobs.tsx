import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Briefcase, Bookmark, X } from "lucide-react";
import { useState } from "react";

interface SavedJob {
  id: number;
  title: string;
  company: string;
  salary: string;
  type: string;
  savedAt: string;
}

export function SavedJobsList() {
  const [savedJobs, setSavedJobs] = useState<SavedJob[]>([
    { id: 1, title: "Senior React Developer", company: "Tech Co", salary: "$80-120k", type: "Full-time", savedAt: "2 days ago" },
    { id: 2, title: "Product Manager", company: "Startup", salary: "$70-100k", type: "Full-time", savedAt: "5 days ago" },
  ]);

  const removeSavedJob = (id: number) => {
    setSavedJobs(savedJobs.filter(job => job.id !== id));
  };

  return (
    <div className="space-y-3">
      {savedJobs.length === 0 ? (
        <Card className="border-muted p-8 text-center">
          <Bookmark className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">No saved jobs yet</p>
        </Card>
      ) : (
        savedJobs.map((job) => (
          <Card key={job.id} className="border-muted">
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-3 flex-1">
                  <Briefcase className="h-5 w-5 text-secondary shrink-0" />
                  <div>
                    <h3 className="font-semibold">{job.title}</h3>
                    <p className="text-sm text-muted-foreground">{job.company}</p>
                  </div>
                </div>
                <button
                  onClick={() => removeSavedJob(job.id)}
                  className="p-1 hover:bg-muted rounded-full transition"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <div className="flex gap-2">
                  <Badge variant="outline">{job.type}</Badge>
                  <span>{job.salary}</span>
                </div>
                <span>Saved {job.savedAt}</span>
              </div>
              <Button className="w-full mt-3 bg-primary hover:bg-primary/90">
                View & Apply
              </Button>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
