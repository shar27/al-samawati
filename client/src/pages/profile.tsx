import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Heart, Award, Trophy, Linkedin, Share2, Plus, X, Briefcase, Users, Image as ImageIcon, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { skillsAPI, certificatesAPI } from "@/lib/api";

interface SkillWithEndorsements {
  id: string;
  userId: string;
  name: string;
  endorsementCount: number;
  endorsements: { id: string; skillId: string; endorserId: string }[];
  endorsed?: boolean;
}

interface Certificate {
  id: string;
  userId: string;
  name: string;
  issuer: string;
  credentialId?: string | null;
  credentialUrl?: string | null;
  issueDate?: string | null;
  expiryDate?: string | null;
}

interface JobPosting {
  id: number;
  title: string;
  description: string;
  postedAt: string;
}

interface Mosque {
  id: number;
  name: string;
  location: string;
}

interface NetworkUser {
  id: number;
  name: string;
  title: string;
  avatar: string;
  mosques: string[];
}

interface FeaturedImage {
  id: number;
  url: string;
  title: string;
  addedAt: string;
}

export default function Profile() {
  const { user: currentUser } = useAuth();

  const [hiringStatus, setHiringStatus] = useState<"hiring" | "open-to-work" | "not-hiring">("open-to-work");
  const [jobPostings, setJobPostings] = useState<JobPosting[]>([
    {
      id: 1,
      title: "Senior React Developer",
      description: "Looking for an experienced React developer to join our team on a contract basis.",
      postedAt: "3 days ago"
    }
  ]);

  const [skills, setSkills] = useState<SkillWithEndorsements[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loadingSkills, setLoadingSkills] = useState(true);
  const [loadingCerts, setLoadingCerts] = useState(true);
  const [addingSkill, setAddingSkill] = useState(false);
  const [addingCert, setAddingCert] = useState(false);
  const [newSkillName, setNewSkillName] = useState("");
  const [showAddSkill, setShowAddSkill] = useState(false);

  useEffect(() => {
    if (currentUser?.id) {
      loadSkills();
      loadCertificates();
    }
  }, [currentUser?.id]);

  const loadSkills = async () => {
    if (!currentUser?.id) return;
    try {
      setLoadingSkills(true);
      const data = await skillsAPI.getByUser(currentUser.id);
      const skillsWithEndorseStatus = data.map((skill: SkillWithEndorsements) => ({
        ...skill,
        endorsed: skill.endorsements.some((e) => e.endorserId === currentUser.id),
      }));
      setSkills(skillsWithEndorseStatus);
    } catch (error) {
      console.error("Failed to load skills:", error);
    } finally {
      setLoadingSkills(false);
    }
  };

  const loadCertificates = async () => {
    if (!currentUser?.id) return;
    try {
      setLoadingCerts(true);
      const data = await certificatesAPI.getByUser(currentUser.id);
      setCertificates(data);
    } catch (error) {
      console.error("Failed to load certificates:", error);
    } finally {
      setLoadingCerts(false);
    }
  };

  const [featuredImages, setFeaturedImages] = useState<FeaturedImage[]>([
    { id: 1, url: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=400&fit=crop", title: "Team Project", addedAt: "2 weeks ago" },
    { id: 2, url: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=400&fit=crop", title: "Conference Speaking", addedAt: "1 month ago" },
  ]);

  const [openToMentoring, setOpenToMentoring] = useState(true);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showCertModal, setShowCertModal] = useState(false);
  const [showJobModal, setShowJobModal] = useState(false);
  const [showMosqueModal, setShowMosqueModal] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showAddImage, setShowAddImage] = useState(false);
  const [affiliatedMosque, setAffiliatedMosque] = useState("Masjid Al-Noor");
  
  const [editForm, setEditForm] = useState({ name: currentUser?.name, title: currentUser?.title });
  const [newImageForm, setNewImageForm] = useState({ url: "", title: "" });

  const mosques: Mosque[] = [
    { id: 1, name: "Masjid Al-Noor", location: "London, UK" },
    { id: 2, name: "Islamic Center of America", location: "Chicago, USA" },
    { id: 3, name: "East London Mosque", location: "London, UK" },
    { id: 4, name: "Jami Masjid", location: "New York, USA" },
    { id: 5, name: "Dar Al-Hijra", location: "Washington DC, USA" },
    { id: 6, name: "Islamic Society of North America", location: "Toronto, Canada" },
    { id: 7, name: "Central Mosque", location: "Manchester, UK" },
    { id: 8, name: "Muslim Community Center", location: "Los Angeles, USA" },
    { id: 9, name: "Badr Mosque", location: "Birmingham, UK" },
    { id: 10, name: "Shaikh Zaid Mosque", location: "Abu Dhabi, UAE" },
  ];

  const networkUsers: NetworkUser[] = [
    { id: 1, name: "Fatima Khan", title: "Product Manager", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100", mosques: ["Masjid Al-Noor"] },
    { id: 2, name: "Omar Hassan", title: "UX Designer", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100", mosques: ["Masjid Al-Noor"] },
    { id: 3, name: "Aisha Mohammad", title: "Data Scientist", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100", mosques: ["Masjid Al-Noor"] },
  ];

  const [newJob, setNewJob] = useState({
    title: "",
    description: ""
  });
  const [newCert, setNewCert] = useState({
    name: "",
    issuer: "",
    credlyUrl: "",
    certificateId: "",
    dateEarned: ""
  });

  const handleAddSkill = async () => {
    if (!newSkillName.trim()) return;
    try {
      setAddingSkill(true);
      await skillsAPI.create(newSkillName.trim());
      setNewSkillName("");
      setShowAddSkill(false);
      loadSkills();
    } catch (error) {
      console.error("Failed to add skill:", error);
    } finally {
      setAddingSkill(false);
    }
  };

  const handleDeleteSkill = async (skillId: string) => {
    try {
      await skillsAPI.delete(skillId);
      loadSkills();
    } catch (error) {
      console.error("Failed to delete skill:", error);
    }
  };

  const toggleEndorsement = async (skillId: string, isEndorsed: boolean) => {
    try {
      if (isEndorsed) {
        await skillsAPI.unendorse(skillId);
      } else {
        await skillsAPI.endorse(skillId);
      }
      loadSkills();
    } catch (error) {
      console.error("Failed to toggle endorsement:", error);
    }
  };

  const handleAddCertificate = async () => {
    if (newCert.name && newCert.issuer) {
      try {
        setAddingCert(true);
        await certificatesAPI.create({
          name: newCert.name,
          issuer: newCert.issuer,
          credentialId: newCert.certificateId || undefined,
          credentialUrl: newCert.credlyUrl || undefined,
          issueDate: newCert.dateEarned || undefined,
        });
        setNewCert({
          name: "",
          issuer: "",
          credlyUrl: "",
          certificateId: "",
          dateEarned: ""
        });
        setShowCertModal(false);
        loadCertificates();
      } catch (error) {
        console.error("Failed to add certificate:", error);
      } finally {
        setAddingCert(false);
      }
    }
  };

  const removeCertificate = async (id: string) => {
    try {
      await certificatesAPI.delete(id);
      loadCertificates();
    } catch (error) {
      console.error("Failed to delete certificate:", error);
    }
  };

  const handleAddJob = () => {
    if (newJob.title && newJob.description) {
      const job: JobPosting = {
        id: jobPostings.length + 1,
        ...newJob,
        postedAt: "now"
      };
      setJobPostings([...jobPostings, job]);
      setNewJob({ title: "", description: "" });
      setShowJobModal(false);
    }
  };

  const removeJob = (id: number) => {
    setJobPostings(jobPostings.filter(j => j.id !== id));
  };

  const handleEditProfile = () => {
    if (editForm.name && editForm.title) {
      const updated = { ...currentUser, name: editForm.name, title: editForm.title };
      setCurrentUser(updated);
      localStorage.setItem("currentUser", JSON.stringify(updated));
      setShowEditProfile(false);
    }
  };

  const handleAddImage = () => {
    if (newImageForm.url && newImageForm.title) {
      const img: FeaturedImage = {
        id: featuredImages.length + 1,
        ...newImageForm,
        addedAt: "now"
      };
      setFeaturedImages([img, ...featuredImages]);
      setNewImageForm({ url: "", title: "" });
      setShowAddImage(false);
    }
  };

  const removeImage = (id: number) => {
    setFeaturedImages(featuredImages.filter(img => img.id !== id));
  };

  const getStatusColor = () => {
    switch (hiringStatus) {
      case "hiring": return "bg-green-500";
      case "open-to-work": return "bg-blue-500";
      case "not-hiring": return "bg-gray-400";
      default: return "bg-gray-400";
    }
  };

  const getStatusLabel = () => {
    switch (hiringStatus) {
      case "hiring": return "Hiring";
      case "open-to-work": return "Open to Work";
      case "not-hiring": return "Not Hiring";
      default: return "";
    }
  };

  return (
    <div className="min-h-screen bg-background font-sans">
      <div className="container max-w-4xl px-4 md:px-6 py-8">
        {/* Profile Header */}
        <Card className="border-muted mb-8">
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">
              <div className="relative">
                <Avatar className="h-24 w-24">
                  <AvatarImage src={currentUser?.avatar} />
                  <AvatarFallback>{currentUser?.name[0]}</AvatarFallback>
                </Avatar>
                {hiringStatus !== "not-hiring" && (
                  <div className={`absolute bottom-0 right-0 ${getStatusColor()} rounded-full px-2 py-1 text-white text-xs font-bold border-2 border-background whitespace-nowrap`}>
                    {getStatusLabel()}
                  </div>
                )}
              </div>
              <div className="flex-1">
                <h1 className="text-3xl font-display font-bold text-foreground">{currentUser?.name}</h1>
                <p className="text-lg text-primary font-medium mb-2">{currentUser?.title}</p>
                <p className="text-muted-foreground mb-4">Muslim Professional • Empowering the Ummah through skilled work</p>
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => setShowEditProfile(true)} size="sm" className="bg-primary hover:bg-primary/90">Edit Profile</Button>
                  <Button variant="outline" size="sm">View Public Profile</Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="featured" className="space-y-6">
          <TabsList className="grid w-full grid-cols-6 mb-8 h-12">
            <TabsTrigger value="featured" className="text-base">Featured</TabsTrigger>
            <TabsTrigger value="endorsements" className="text-base">Skills</TabsTrigger>
            <TabsTrigger value="certificates" className="text-base">Certificates</TabsTrigger>
            <TabsTrigger value="jobs" className="text-base">Jobs Posted</TabsTrigger>
            <TabsTrigger value="community" className="text-base">Community</TabsTrigger>
            <TabsTrigger value="mentoring" className="text-base">Mentoring</TabsTrigger>
          </TabsList>

          {/* Featured Images Tab */}
          <TabsContent value="featured">
            <Card className="border-muted">
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle className="flex items-center gap-2">
                  <ImageIcon className="h-5 w-5 text-secondary" />
                  Featured Gallery
                </CardTitle>
                <Button
                  size="sm"
                  onClick={() => setShowAddImage(true)}
                  className="gap-2 bg-primary hover:bg-primary/90"
                >
                  <Plus className="h-4 w-4" />
                  Add Image
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                <Separator />
                {featuredImages.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    No featured images yet. Add images to showcase your work and projects.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {featuredImages.map((img) => (
                      <div key={img.id} className="relative group rounded-lg overflow-hidden border border-muted hover:border-primary/50 transition">
                        <img src={img.url} alt={img.title} className="w-full h-32 object-cover" />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition flex items-center justify-center opacity-0 group-hover:opacity-100">
                          <button
                            onClick={() => removeImage(img.id)}
                            className="p-2 bg-red-500 hover:bg-red-600 rounded-full text-white transition"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="p-2 text-xs">
                          <p className="font-medium truncate">{img.title}</p>
                          <p className="text-muted-foreground">{img.addedAt}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Jobs Posted Tab */}
          <TabsContent value="jobs">
            <Card className="border-muted">
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="h-5 w-5 text-secondary" />
                  Jobs & Opportunities
                </CardTitle>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-2 mr-4">
                    <label className="text-sm font-medium">Hiring Status:</label>
                    <select
                      value={hiringStatus}
                      onChange={(e) => setHiringStatus(e.target.value as any)}
                      className="px-3 py-1 text-sm border border-muted rounded-lg bg-background text-foreground"
                    >
                      <option value="hiring">Hiring</option>
                      <option value="open-to-work">Open to Work</option>
                      <option value="not-hiring">Not Hiring</option>
                    </select>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => setShowJobModal(true)}
                    className="gap-2 bg-primary hover:bg-primary/90"
                  >
                    <Plus className="h-4 w-4" />
                    Post Job
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <Separator />
                {jobPostings.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    No jobs posted yet. Post a job opportunity to find collaborators.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {jobPostings.map((job) => (
                      <div key={job.id} className="p-4 border border-muted rounded-lg hover:border-primary/50 transition">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex-1">
                            <h3 className="font-semibold text-foreground">{job.title}</h3>
                            <p className="text-sm text-muted-foreground mt-1">{job.description}</p>
                          </div>
                          <button
                            onClick={() => removeJob(job.id)}
                            className="p-1 hover:bg-muted rounded-full transition text-muted-foreground hover:text-foreground ml-2 shrink-0"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="text-xs text-muted-foreground mt-3">
                          Posted {job.postedAt}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Skills & Endorsements Tab */}
          <TabsContent value="endorsements">
            <Card className="border-muted">
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-secondary" />
                  Skills & Endorsements
                </CardTitle>
                <Button
                  size="sm"
                  onClick={() => setShowAddSkill(true)}
                  className="gap-2 bg-primary hover:bg-primary/90"
                  data-testid="button-add-skill"
                >
                  <Plus className="h-4 w-4" />
                  Add Skill
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Get endorsed for the skills that define your work. Your endorsements appear on your profile and help others discover your expertise.
                </p>
                <Separator />
                
                {showAddSkill && (
                  <div className="flex gap-2 p-3 bg-muted/50 rounded-lg">
                    <Input
                      placeholder="Enter skill name..."
                      value={newSkillName}
                      onChange={(e) => setNewSkillName(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleAddSkill()}
                      className="flex-1"
                      data-testid="input-new-skill"
                    />
                    <Button
                      size="sm"
                      onClick={handleAddSkill}
                      disabled={addingSkill || !newSkillName.trim()}
                      data-testid="button-save-skill"
                    >
                      {addingSkill ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add"}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => { setShowAddSkill(false); setNewSkillName(""); }}
                    >
                      Cancel
                    </Button>
                  </div>
                )}
                
                {loadingSkills ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  </div>
                ) : skills.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    No skills added yet. Add skills to showcase your expertise.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {skills.map((skill) => (
                      <div key={skill.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-muted transition" data-testid={`skill-item-${skill.id}`}>
                        <div className="flex-1">
                          <p className="font-medium">{skill.name}</p>
                          <p className="text-sm text-muted-foreground">{skill.endorsementCount} endorsements</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => toggleEndorsement(skill.id, skill.endorsed || false)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-full transition ${
                              skill.endorsed
                                ? "bg-red-100 text-red-600 hover:bg-red-200"
                                : "bg-primary/10 text-primary hover:bg-primary/20"
                            }`}
                            data-testid={`button-endorse-${skill.id}`}
                          >
                            <Heart className={`h-4 w-4 ${skill.endorsed ? "fill-current" : ""}`} />
                            <span className="text-sm font-medium">{skill.endorsed ? "Endorsed" : "Endorse"}</span>
                          </button>
                          <button
                            onClick={() => handleDeleteSkill(skill.id)}
                            className="p-1 hover:bg-muted rounded-full transition text-muted-foreground hover:text-red-500"
                            data-testid={`button-delete-skill-${skill.id}`}
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Certificates Tab */}
          <TabsContent value="certificates">
            <Card className="border-muted">
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-secondary" />
                  Certificates & Credentials
                </CardTitle>
                <Button
                  size="sm"
                  onClick={() => setShowCertModal(true)}
                  className="gap-2 bg-primary hover:bg-primary/90"
                  data-testid="button-add-certificate"
                >
                  <Plus className="h-4 w-4" />
                  Add Certificate
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                <Separator />
                {loadingCerts ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  </div>
                ) : certificates.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    No certificates yet. Add your credentials to showcase your expertise.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {certificates.map((cert) => (
                      <div key={cert.id} className="p-4 border border-muted rounded-lg hover:border-primary/50 transition" data-testid={`cert-item-${cert.id}`}>
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex-1">
                            <h3 className="font-semibold text-foreground">{cert.name}</h3>
                            <p className="text-sm text-muted-foreground">{cert.issuer}</p>
                          </div>
                          <button
                            onClick={() => removeCertificate(cert.id)}
                            className="p-1 hover:bg-muted rounded-full transition text-muted-foreground hover:text-foreground"
                            data-testid={`button-delete-cert-${cert.id}`}
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="space-y-1 text-xs text-muted-foreground mb-2">
                          {cert.credentialId && (
                            <p>Credential ID: <span className="font-mono text-foreground">{cert.credentialId}</span></p>
                          )}
                          {cert.issueDate && <p>Earned: {cert.issueDate}</p>}
                          {cert.expiryDate && <p>Expires: {cert.expiryDate}</p>}
                        </div>
                        {cert.credentialUrl && (
                          <a
                            href={cert.credentialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-primary hover:underline flex items-center gap-1"
                          >
                            View Certificate →
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Community Tab */}
          <TabsContent value="community">
            <Card className="border-muted">
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-secondary" />
                  Mosque Affiliation & Network
                </CardTitle>
                <Button
                  size="sm"
                  onClick={() => setShowMosqueModal(true)}
                  className="gap-2 bg-primary hover:bg-primary/90"
                >
                  <Plus className="h-4 w-4" />
                  Change Mosque
                </Button>
              </CardHeader>
              <CardContent className="space-y-6">
                <Separator />
                
                <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                  <p className="text-sm text-muted-foreground mb-2">Your Mosque Affiliation</p>
                  <p className="font-semibold text-lg">{affiliatedMosque}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    You pray at this mosque and connect with community members
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    In Common ({networkUsers.filter(u => u.mosques.includes(affiliatedMosque)).length})
                  </h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    Other professionals in your network who also pray at {affiliatedMosque}
                  </p>
                  <div className="space-y-2">
                    {networkUsers
                      .filter(u => u.mosques.includes(affiliatedMosque))
                      .map((user) => (
                        <div key={user.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-muted transition">
                          <div className="flex items-center gap-3">
                            <img src={user.avatar} alt={user.name} className="h-10 w-10 rounded-full object-cover" />
                            <div>
                              <p className="font-medium text-sm">{user.name}</p>
                              <p className="text-xs text-muted-foreground">{user.title}</p>
                            </div>
                          </div>
                          <Button variant="outline" size="sm">
                            Connect
                          </Button>
                        </div>
                      ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Mentoring Tab */}
          <TabsContent value="mentoring">
            <Card className="border-muted">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="h-5 w-5 text-secondary" />
                  Mentoring & Collaboration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <Separator />
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30">
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground mb-1">Open to Mentoring</h3>
                      <p className="text-sm text-muted-foreground">
                        Let others know you're available to mentor and share your expertise with the Muslim professional community.
                      </p>
                    </div>
                    <Switch
                      checked={openToMentoring}
                      onCheckedChange={setOpenToMentoring}
                      className="ml-4 shrink-0"
                    />
                  </div>

                  {openToMentoring && (
                    <div className="p-4 rounded-lg bg-primary/5 border border-primary/20 space-y-3">
                      <p className="text-sm font-medium text-foreground">Mentoring Details</p>
                      <div className="space-y-3">
                        <div className="space-y-2">
                          <Label htmlFor="mentoring-topics">Topics You Can Mentor On</Label>
                          <Textarea
                            id="mentoring-topics"
                            placeholder="e.g., Web Development, Career Growth, Islamic Finance, etc."
                            className="min-h-20"
                            defaultValue="Web Development, Full Stack Engineering, Career Growth in Tech"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="mentoring-availability">Availability</Label>
                          <select className="w-full px-3 py-2 border border-muted rounded-lg bg-background text-foreground">
                            <option>2-3 hours per week</option>
                            <option>5-10 hours per week</option>
                            <option>10+ hours per week</option>
                          </select>
                        </div>
                        <Button className="w-full bg-primary hover:bg-primary/90">Save Mentoring Profile</Button>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Edit Profile Modal */}
      {showEditProfile && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>Edit Profile</CardTitle>
              <button onClick={() => setShowEditProfile(false)} className="hover:opacity-80">
                <X className="h-5 w-5" />
              </button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Name</Label>
                <Input
                  id="edit-name"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  placeholder="Your full name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-title">Headline</Label>
                <Input
                  id="edit-title"
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  placeholder="e.g., Senior Developer at Tech Co"
                />
              </div>
              <Button
                onClick={handleEditProfile}
                disabled={!editForm.name || !editForm.title}
                className="w-full bg-primary hover:bg-primary/90"
              >
                Save Changes
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Add Image Modal */}
      {showAddImage && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>Add Featured Image</CardTitle>
              <button onClick={() => setShowAddImage(false)} className="hover:opacity-80">
                <X className="h-5 w-5" />
              </button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="img-url">Image URL</Label>
                <Input
                  id="img-url"
                  placeholder="https://example.com/image.jpg"
                  value={newImageForm.url}
                  onChange={(e) => setNewImageForm({ ...newImageForm, url: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="img-title">Image Title</Label>
                <Input
                  id="img-title"
                  placeholder="e.g., Team Project, Conference Speaking"
                  value={newImageForm.title}
                  onChange={(e) => setNewImageForm({ ...newImageForm, title: e.target.value })}
                />
              </div>
              <Button
                onClick={handleAddImage}
                disabled={!newImageForm.url || !newImageForm.title}
                className="w-full bg-primary hover:bg-primary/90"
              >
                Add Image
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Mosque Selection Modal */}
      {showMosqueModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>Select Your Mosque</CardTitle>
              <button onClick={() => setShowMosqueModal(false)} className="hover:opacity-80">
                <X className="h-5 w-5" />
              </button>
            </CardHeader>
            <CardContent className="space-y-3 max-h-96 overflow-y-auto">
              {mosques.map((mosque) => (
                <button
                  key={mosque.id}
                  onClick={() => {
                    setAffiliatedMosque(mosque.name);
                    setShowMosqueModal(false);
                  }}
                  className={`w-full text-left p-3 rounded-lg border transition ${
                    affiliatedMosque === mosque.name
                      ? "border-primary bg-primary/10"
                      : "border-muted hover:border-primary/50"
                  }`}
                >
                  <p className="font-medium text-sm">{mosque.name}</p>
                  <p className="text-xs text-muted-foreground">{mosque.location}</p>
                </button>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Job Posting Modal */}
      {showJobModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>Post a Job</CardTitle>
              <button onClick={() => setShowJobModal(false)} className="hover:opacity-80">
                <X className="h-5 w-5" />
              </button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="job-title">Job Title</Label>
                <Input
                  id="job-title"
                  placeholder="e.g., Senior Developer, Project Manager"
                  value={newJob.title}
                  onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="job-desc">Description</Label>
                <Textarea
                  id="job-desc"
                  placeholder="Describe the role, requirements, and what you're looking for..."
                  value={newJob.description}
                  onChange={(e) => setNewJob({ ...newJob, description: e.target.value })}
                  className="min-h-24"
                />
              </div>
              <Button
                onClick={handleAddJob}
                disabled={!newJob.title || !newJob.description}
                className="w-full bg-primary hover:bg-primary/90"
              >
                Post Job
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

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
                  placeholder="e.g., AWS Certified Solutions Architect"
                  value={newCert.name}
                  onChange={(e) => setNewCert({ ...newCert, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cert-issuer">Issuing Organization</Label>
                <Input
                  id="cert-issuer"
                  placeholder="e.g., Amazon Web Services"
                  value={newCert.issuer}
                  onChange={(e) => setNewCert({ ...newCert, issuer: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cert-id">Certificate ID</Label>
                <Input
                  id="cert-id"
                  placeholder="e.g., AWS-2024-12345"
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
                  placeholder="e.g., Dec 2024"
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
    </div>
  );
}
