import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search as SearchIcon, Briefcase, Users } from "lucide-react";
import { useState } from "react";

interface Professional {
  id: number;
  name: string;
  title: string;
  company: string;
  skills: string[];
  hiringStatus: "hiring" | "open" | "not-hiring";
  mosque?: string;
}

interface Job {
  id: number;
  title: string;
  company: string;
  salary: string;
  type: string;
  posted: string;
  postedBy: string;
  hiringStatus: "hiring";
}

export default function SearchPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("people");

  const mockProfessionals: Professional[] = [
    { id: 1, name: "Ahmed Hassan", title: "Senior React Developer", company: "Tech Corp", skills: ["React", "TypeScript", "Node.js"], hiringStatus: "hiring", mosque: "Downtown Mosque" },
    { id: 2, name: "Fatima Khan", title: "Product Designer", company: "Design Studio", skills: ["UI/UX", "Figma", "Prototyping"], hiringStatus: "open", mosque: "Central Mosque" },
    { id: 3, name: "Omar Ibrahim", title: "Full Stack Engineer", company: "Startup Co", skills: ["JavaScript", "Python", "AWS"], hiringStatus: "not-hiring" },
    { id: 4, name: "Aisha Muhammad", title: "Data Scientist", company: "Analytics Inc", skills: ["Python", "ML", "SQL"], hiringStatus: "hiring" },
  ];

  const mockJobs: Job[] = [
    { id: 1, title: "Senior React Developer", company: "Tech Corp", salary: "$100-150k", type: "Full-time", posted: "2 days ago", postedBy: "Ahmed Hassan", hiringStatus: "hiring" },
    { id: 2, title: "Product Manager", company: "Startup Co", salary: "$80-120k", type: "Full-time", posted: "1 week ago", postedBy: "Omar Ibrahim", hiringStatus: "hiring" },
    { id: 3, title: "UX/UI Designer", company: "Design Studio", salary: "$70-100k", type: "Full-time", posted: "3 days ago", postedBy: "Fatima Khan", hiringStatus: "hiring" },
  ];

  const filteredProfessionals = mockProfessionals.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.skills.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const filteredJobs = mockJobs.filter(j =>
    j.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    j.company.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background font-sans">

      <div className="container max-w-3xl px-4 md:px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-display font-bold text-foreground mb-4">Search Al-Samawati</h1>
          <div className="relative">
            <SearchIcon className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search professionals, skills, or jobs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12"
            />
          </div>
        </div>

        <Tabs defaultValue="people" value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="people" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              People {searchQuery && `(${filteredProfessionals.length})`}
            </TabsTrigger>
            <TabsTrigger value="jobs" className="flex items-center gap-2">
              <Briefcase className="h-4 w-4" />
              Jobs {searchQuery && `(${filteredJobs.length})`}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="people" className="space-y-4">
            {filteredProfessionals.length === 0 ? (
              <Card className="border-muted p-8 text-center">
                <p className="text-muted-foreground">No professionals found</p>
              </Card>
            ) : (
              filteredProfessionals.map((pro) => (
                <Card key={pro.id} className="border-muted hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-semibold text-lg">{pro.name}</h3>
                        <p className="text-sm text-muted-foreground">{pro.title}</p>
                        <p className="text-xs text-muted-foreground">{pro.company}</p>
                      </div>
                      <Badge
                        className={
                          pro.hiringStatus === "hiring"
                            ? "bg-green-100 text-green-800"
                            : pro.hiringStatus === "open"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-gray-100 text-gray-800"
                        }
                      >
                        {pro.hiringStatus === "hiring"
                          ? "Hiring"
                          : pro.hiringStatus === "open"
                          ? "Open to Work"
                          : "Not Hiring"}
                      </Badge>
                    </div>
                    {pro.mosque && (
                      <p className="text-xs text-secondary mb-2">📍 {pro.mosque}</p>
                    )}
                    <div className="flex flex-wrap gap-2 mb-4">
                      {pro.skills.map((skill) => (
                        <Badge key={skill} variant="outline">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                    <Button className="w-full mt-4 bg-primary hover:bg-primary/90" onClick={() => window.location.href = '/profile'} data-testid="button-view-profile">View Profile</Button>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="jobs" className="space-y-4">
            {filteredJobs.length === 0 ? (
              <Card className="border-muted p-8 text-center">
                <p className="text-muted-foreground">No jobs found</p>
              </Card>
            ) : (
              filteredJobs.map((job) => (
                <Card key={job.id} className="border-muted hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="mb-2">
                      <h3 className="font-semibold text-lg">{job.title}</h3>
                      <p className="text-sm text-muted-foreground">{job.company}</p>
                      <p className="text-xs text-secondary">Posted by {job.postedBy} • {job.posted}</p>
                    </div>
                    <div className="flex items-center gap-3 mb-4 text-sm">
                      <Badge variant="outline">{job.type}</Badge>
                      <span className="font-semibold text-primary">{job.salary}</span>
                    </div>
                    <Button className="w-full bg-primary hover:bg-primary/90" size="sm">
                      View & Apply
                    </Button>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
