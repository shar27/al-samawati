import { Navbar } from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { MapPin, Clock, Users, DollarSign, Plus, X, Calendar, Award, Trophy } from "lucide-react";
import { useState } from "react";

interface JobPosting {
  id: number;
  title: string;
  type: "job" | "project";
  description: string;
  budget?: string;
  postedAt: string;
}

interface Certificate {
  id: number;
  name: string;
  issuer: string;
  credlyUrl: string;
  certificateId: string;
  dateEarned: string;
}

export default function MosqueProfile() {
  const [currentUser] = useState(() => {
    const user = localStorage.getItem("currentUser");
    return user ? JSON.parse(user) : null;
  });

  const [jobPostings, setJobPostings] = useState<JobPosting[]>([
    {
      id: 1,
      title: "Web Developer Needed for Mosque Website",
      type: "project",
      description: "We need a professional website with prayer times, donation system, and event calendar.",
      budget: "$1000 - $2000",
      postedAt: "2 days ago"
    },
    {
      id: 2,
      title: "Youth Coordinator (Part-Time)",
      type: "job",
      description: "Looking for someone to lead our weekend youth programs and organize sports activities.",
      postedAt: "5 hours ago"
    }
  ]);

  const [certificates, setCertificates] = useState<Certificate[]>([
    {
      id: 1,
      name: "ISO 9001 Certification",
      issuer: "International Organization for Standardization",
      credlyUrl: "https://credly.com",
      certificateId: "ISO-2024-12345",
      dateEarned: "Oct 2024"
    }
  ]);

  const [mosqueSkills] = useState([
    { skill: "Community Engagement", endorsed: false },
    { skill: "Islamic Education", endorsed: false },
    { skill: "Event Organization", endorsed: false },
    { skill: "Charity & Zakat", endorsed: false },
  ]);

  const [showJobModal, setShowJobModal] = useState(false);
  const [showCertModal, setShowCertModal] = useState(false);
  const [newCert, setNewCert] = useState({
    name: "",
    issuer: "",
    credlyUrl: "",
    certificateId: "",
    dateEarned: ""
  });
  const [newJob, setNewJob] = useState({
    title: "",
    type: "project" as "job" | "project",
    description: "",
    budget: ""
  });

  const handleAddJob = () => {
    if (newJob.title && newJob.description) {
      const job: JobPosting = {
        id: jobPostings.length + 1,
        ...newJob,
        postedAt: "now"
      };
      setJobPostings([...jobPostings, job]);
      setNewJob({
        title: "",
        type: "project",
        description: "",
        budget: ""
      });
      setShowJobModal(false);
    }
  };

  const handleAddCertificate = () => {
    if (newCert.name && newCert.issuer) {
      const cert: Certificate = {
        id: certificates.length + 1,
        ...newCert
      };
      setCertificates([...certificates, cert]);
      setNewCert({
        name: "",
        issuer: "",
        credlyUrl: "",
        certificateId: "",
        dateEarned: ""
      });
      setShowCertModal(false);
    }
  };

  const removeJob = (id: number) => {
    setJobPostings(jobPostings.filter(j => j.id !== id));
  };

  const removeCertificate = (id: number) => {
    setCertificates(certificates.filter(c => c.id !== id));
  };

  return (
    <div className="min-h-screen bg-background font-sans">
      <Navbar />

      <div className="container max-w-4xl px-4 md:px-6 py-8">
        {/* Mosque Header */}
        <Card className="border-muted mb-8">
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">
              <Avatar className="h-24 w-24">
                <AvatarImage src={currentUser?.avatar} />
                <AvatarFallback>{currentUser?.name[0]}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h1 className="text-3xl font-display font-bold text-foreground">{currentUser?.name}</h1>
                <div className="flex items-center gap-2 text-lg text-muted-foreground mb-2">
                  <MapPin className="h-4 w-4" />
                  {currentUser?.location}
                </div>
                <p className="text-muted-foreground mb-4">An Islamic institution connecting with Muslim professionals to serve the community.</p>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" className="bg-primary hover:bg-primary/90">Edit Profile</Button>
                  <Button variant="outline" size="sm">View Public Profile</Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="jobs" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 mb-8 h-12">
            <TabsTrigger value="jobs" className="text-base">Jobs</TabsTrigger>
            <TabsTrigger value="skills" className="text-base">Skills</TabsTrigger>
            <TabsTrigger value="certificates" className="text-base">Certificates</TabsTrigger>
            <TabsTrigger value="about" className="text-base">About</TabsTrigger>
            <TabsTrigger value="team" className="text-base">Team</TabsTrigger>
          </TabsList>

          {/* Skills Tab */}
          <TabsContent value="skills">
            <Card className="border-muted">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-secondary" />
                  Mosque Expertise & Skills
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Highlight the areas of expertise and services your mosque offers to the community.
                </p>
                <Separator />
                <div className="space-y-3">
                  {mosqueSkills.map((skill) => (
                    <div key={skill.skill} className="flex items-center justify-between p-3 rounded-lg hover:bg-muted transition">
                      <div className="flex-1">
                        <p className="font-medium">{skill.skill}</p>
                        <p className="text-sm text-muted-foreground">Recognized expertise area</p>
                      </div>
                      <button className="px-4 py-2 rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition text-sm font-medium">
                        Edit
                      </button>
                    </div>
                  ))}
                </div>
                <Button variant="outline" className="w-full mt-4">+ Add Skill</Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Certificates Tab */}
          <TabsContent value="certificates">
            <Card className="border-muted">
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-secondary" />
                  Certifications & Credentials
                </CardTitle>
                <Button
                  size="sm"
                  onClick={() => setShowCertModal(true)}
                  className="gap-2 bg-primary hover:bg-primary/90"
                >
                  <Plus className="h-4 w-4" />
                  Add Certificate
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                <Separator />
                {certificates.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    No certificates yet. Add your institutional credentials and certifications.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {certificates.map((cert) => (
                      <div key={cert.id} className="p-4 border border-muted rounded-lg hover:border-primary/50 transition">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex-1">
                            <h3 className="font-semibold text-foreground">{cert.name}</h3>
                            <p className="text-sm text-muted-foreground">{cert.issuer}</p>
                          </div>
                          <button
                            onClick={() => removeCertificate(cert.id)}
                            className="p-1 hover:bg-muted rounded-full transition text-muted-foreground hover:text-foreground"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="space-y-1 text-xs text-muted-foreground mb-2">
                          <p>Certificate ID: <span className="font-mono text-foreground">{cert.certificateId}</span></p>
                          <p>Earned: {cert.dateEarned}</p>
                        </div>
                        {cert.credlyUrl && (
                          <a
                            href={cert.credlyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-primary hover:underline flex items-center gap-1"
                          >
                            View on Credly →
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Job Postings Tab */}
          <TabsContent value="jobs">
            <Card className="border-muted">
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-secondary" />
                  Projects & Jobs
                </CardTitle>
                <Button
                  size="sm"
                  onClick={() => setShowJobModal(true)}
                  className="gap-2 bg-primary hover:bg-primary/90"
                >
                  <Plus className="h-4 w-4" />
                  Post New
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                <Separator />
                {jobPostings.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    No jobs posted yet. Post a project or job opening to find professionals.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {jobPostings.map((job) => (
                      <div key={job.id} className="p-4 border border-muted rounded-lg hover:border-primary/50 transition">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-semibold text-foreground">{job.title}</h3>
                              <Badge variant={job.type === "job" ? "default" : "secondary"}>
                                {job.type}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">{job.description}</p>
                          </div>
                          <button
                            onClick={() => removeJob(job.id)}
                            className="p-1 hover:bg-muted rounded-full transition text-muted-foreground hover:text-foreground ml-2 shrink-0"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="flex items-center justify-between text-xs text-muted-foreground mt-3">
                          <div className="flex items-center gap-3">
                            {job.budget && (
                              <span className="font-medium text-primary">{job.budget}</span>
                            )}
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" /> {job.postedAt}
                            </span>
                          </div>
                          <Button size="sm" variant="outline">View Applications</Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* About Tab */}
          <TabsContent value="about">
            <Card className="border-muted">
              <CardHeader>
                <CardTitle>About {currentUser?.name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Separator />
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold mb-2">Mission</h3>
                    <p className="text-muted-foreground">
                      We are dedicated to serving our Muslim community through Islamic education, spiritual guidance, and social support.
                    </p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">Contact Information</h3>
                    <div className="space-y-1 text-sm">
                      <p><span className="text-muted-foreground">Email:</span> <span className="font-medium">{currentUser?.email}</span></p>
                      <p><span className="text-muted-foreground">Location:</span> <span className="font-medium">{currentUser?.location}</span></p>
                      <p><span className="text-muted-foreground">Contact Person:</span> <span className="font-medium">{currentUser?.contact}</span></p>
                    </div>
                  </div>
                  <Button variant="outline" className="w-full">Edit About Section</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Team Tab */}
          <TabsContent value="team">
            <Card className="border-muted">
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-secondary" />
                  Team Members
                </CardTitle>
                <Button size="sm" className="gap-2 bg-primary hover:bg-primary/90">
                  <Plus className="h-4 w-4" />
                  Add Member
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                <Separator />
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={currentUser?.avatar} />
                      <AvatarFallback>{currentUser?.contact[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="font-medium text-sm">{currentUser?.contact}</p>
                      <p className="text-xs text-muted-foreground">Imam / Administrator</p>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground text-center py-4">
                  Add team members to collaborate on managing mosque projects and communications.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Certificate Modal */}
      {showCertModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>Add Certificate</CardTitle>
              <button onClick={() => setShowCertModal(false)} className="hover:opacity-80">
                <X className="h-5 w-5" />
              </button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="cert-name">Certificate Name</Label>
                <Input
                  id="cert-name"
                  placeholder="e.g., ISO 9001 Certification"
                  value={newCert.name}
                  onChange={(e) => setNewCert({ ...newCert, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cert-issuer">Issuing Organization</Label>
                <Input
                  id="cert-issuer"
                  placeholder="e.g., International Standards Organization"
                  value={newCert.issuer}
                  onChange={(e) => setNewCert({ ...newCert, issuer: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cert-id">Certificate ID</Label>
                <Input
                  id="cert-id"
                  placeholder="e.g., ISO-2024-12345"
                  value={newCert.certificateId}
                  onChange={(e) => setNewCert({ ...newCert, certificateId: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cert-url">Credly Link (Optional)</Label>
                <Input
                  id="cert-url"
                  placeholder="https://credly.com/..."
                  value={newCert.credlyUrl}
                  onChange={(e) => setNewCert({ ...newCert, credlyUrl: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cert-date">Date Earned</Label>
                <Input
                  id="cert-date"
                  placeholder="e.g., Oct 2024"
                  value={newCert.dateEarned}
                  onChange={(e) => setNewCert({ ...newCert, dateEarned: e.target.value })}
                />
              </div>
              <Button
                onClick={handleAddCertificate}
                disabled={!newCert.name || !newCert.issuer}
                className="w-full bg-primary hover:bg-primary/90"
              >
                Add Certificate
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Job Posting Modal */}
      {showJobModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>Post a Job or Project</CardTitle>
              <button onClick={() => setShowJobModal(false)} className="hover:opacity-80">
                <X className="h-5 w-5" />
              </button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="job-title">Job Title</Label>
                <Input
                  id="job-title"
                  placeholder="e.g., Website Developer"
                  value={newJob.title}
                  onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="job-type">Type</Label>
                <select 
                  id="job-type"
                  value={newJob.type}
                  onChange={(e) => setNewJob({ ...newJob, type: e.target.value as "job" | "project" })}
                  className="w-full px-3 py-2 border border-muted rounded-lg bg-background text-foreground"
                >
                  <option value="project">Project</option>
                  <option value="job">Job</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="job-description">Description</Label>
                <Textarea
                  id="job-description"
                  placeholder="Describe the role and requirements..."
                  value={newJob.description}
                  onChange={(e) => setNewJob({ ...newJob, description: e.target.value })}
                  className="min-h-24"
                />
              </div>
              {newJob.type === "project" && (
                <div className="space-y-2">
                  <Label htmlFor="job-budget">Budget</Label>
                  <Input
                    id="job-budget"
                    placeholder="e.g., $500 - $1000"
                    value={newJob.budget}
                    onChange={(e) => setNewJob({ ...newJob, budget: e.target.value })}
                  />
                </div>
              )}
              <Button
                onClick={handleAddJob}
                disabled={!newJob.title || !newJob.description}
                className="w-full bg-primary hover:bg-primary/90"
              >
                Post Now
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
