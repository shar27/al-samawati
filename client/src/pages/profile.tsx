import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Heart, Award, Trophy, Plus, X, Briefcase, Users, Image as ImageIcon, Loader2, Search } from "lucide-react";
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

interface MosqueData {
  id: string;
  name: string;
  city?: string;
  country?: string;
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
  const [jobPostings, setJobPostings] = useState<JobPosting[]>([]);
  const [skills, setSkills] = useState<SkillWithEndorsements[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loadingSkills, setLoadingSkills] = useState(true);
  const [loadingCerts, setLoadingCerts] = useState(true);
  const [addingSkill, setAddingSkill] = useState(false);
  const [addingCert, setAddingCert] = useState(false);
  const [newSkillName, setNewSkillName] = useState("");
  const [showAddSkill, setShowAddSkill] = useState(false);

  const [affiliatedMosque, setAffiliatedMosque] = useState<MosqueData | null>(null);
  const [mosques, setMosques] = useState<MosqueData[]>([]);
  const [mosqueSearch, setMosqueSearch] = useState("");
  const [loadingMosques, setLoadingMosques] = useState(false);

  const [featuredImages, setFeaturedImages] = useState<FeaturedImage[]>([]);
  const [openToMentoring, setOpenToMentoring] = useState(true);
  const [showCertModal, setShowCertModal] = useState(false);
  const [showJobModal, setShowJobModal] = useState(false);
  const [showMosqueModal, setShowMosqueModal] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showAddImage, setShowAddImage] = useState(false);

  const [editForm, setEditForm] = useState({ name: "", title: "" });
  const [newImageForm, setNewImageForm] = useState({ url: "", title: "" });
  const [newJob, setNewJob] = useState({ title: "", description: "" });
  const [newCert, setNewCert] = useState({
    name: "",
    issuer: "",
    credlyUrl: "",
    certificateId: "",
    dateEarned: ""
  });

  const networkUsers: NetworkUser[] = [];

  useEffect(() => {
    if (currentUser?.id) {
      loadSkills();
      loadCertificates();
      searchMosques();
      setEditForm({ name: currentUser.name || "", title: currentUser.title || "" });
    }
  }, [currentUser?.id]);

 const searchMosques = async () => {
  if (mosqueSearch.length < 2) return;
  try {
    setLoadingMosques(true);
    const res = await fetch(`/api/mosques/search?query=${encodeURIComponent(mosqueSearch)}`);
    if (res.ok) {
      const data = await res.json();
      setMosques(data);
    }
  } catch (error) {
    console.error("Failed to search mosques:", error);
  } finally {
    setLoadingMosques(false);
  }
};

  const filteredMosques = mosques.filter(m =>
    m.name.toLowerCase().includes(mosqueSearch.toLowerCase()) ||
    m.city?.toLowerCase().includes(mosqueSearch.toLowerCase())
  );

  const loadSkills = async () => {
    if (!currentUser?.id) return;
    try {
      setLoadingSkills(true);
      const data = await skillsAPI.getByUser(currentUser.id);
      setSkills(data.map((skill: SkillWithEndorsements) => ({
        ...skill,
        endorsed: skill.endorsements.some((e) => e.endorserId === currentUser.id),
      })));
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
    if (!newCert.name || !newCert.issuer) return;
    try {
      setAddingCert(true);
      await certificatesAPI.create({
        name: newCert.name,
        issuer: newCert.issuer,
        credentialId: newCert.certificateId || undefined,
        credentialUrl: newCert.credlyUrl || undefined,
        issueDate: newCert.dateEarned || undefined,
      });
      setNewCert({ name: "", issuer: "", credlyUrl: "", certificateId: "", dateEarned: "" });
      setShowCertModal(false);
      loadCertificates();
    } catch (error) {
      console.error("Failed to add certificate:", error);
    } finally {
      setAddingCert(false);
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
      setJobPostings([...jobPostings, { id: Date.now(), ...newJob, postedAt: "now" }]);
      setNewJob({ title: "", description: "" });
      setShowJobModal(false);
    }
  };

  const removeJob = (id: number) => {
    setJobPostings(jobPostings.filter(j => j.id !== id));
  };

  const handleEditProfile = async () => {
    if (!editForm.name || !editForm.title) return;
    try {
      await fetch(`/api/users/${currentUser?.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name: editForm.name, title: editForm.title }),
      });
      setShowEditProfile(false);
      window.location.reload();
    } catch (error) {
      console.error("Failed to update profile:", error);
    }
  };

  const handleAddImage = () => {
    if (newImageForm.url && newImageForm.title) {
      setFeaturedImages([{ id: Date.now(), ...newImageForm, addedAt: "now" }, ...featuredImages]);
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
      default: return "bg-gray-400";
    }
  };

  const getStatusLabel = () => {
    switch (hiringStatus) {
      case "hiring": return "Hiring";
      case "open-to-work": return "Open to Work";
      default: return "Not Hiring";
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
                  <AvatarImage src={currentUser?.avatar || undefined} />
                  <AvatarFallback>{currentUser?.name?.[0] || "?"}</AvatarFallback>
                </Avatar>
                {hiringStatus !== "not-hiring" && (
                  <div className={`absolute bottom-0 right-0 ${getStatusColor()} rounded-full px-2 py-1 text-white text-xs font-bold border-2 border-background whitespace-nowrap`}>
                    {getStatusLabel()}
                  </div>
                )}
              </div>
              <div className="flex-1">
                <h1 className="text-3xl font-display font-bold">{currentUser?.name}</h1>
                <p className="text-lg text-primary font-medium mb-2">{currentUser?.title}</p>
                <p className="text-muted-foreground mb-4">Muslim Professional</p>
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => setShowEditProfile(true)} size="sm">Edit Profile</Button>
                  <Button variant="outline" size="sm">View Public Profile</Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="featured" className="space-y-6">
          <TabsList className="grid w-full grid-cols-6 h-12">
            <TabsTrigger value="featured">Featured</TabsTrigger>
            <TabsTrigger value="endorsements">Skills</TabsTrigger>
            <TabsTrigger value="certificates">Certs</TabsTrigger>
            <TabsTrigger value="jobs">Jobs</TabsTrigger>
            <TabsTrigger value="community">Community</TabsTrigger>
            <TabsTrigger value="mentoring">Mentoring</TabsTrigger>
          </TabsList>

          {/* Featured Tab */}
          <TabsContent value="featured">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <ImageIcon className="h-5 w-5" /> Featured Gallery
                </CardTitle>
                <Button size="sm" onClick={() => setShowAddImage(true)}>
                  <Plus className="h-4 w-4 mr-2" /> Add Image
                </Button>
              </CardHeader>
              <CardContent>
                {featuredImages.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">No featured images yet.</p>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {featuredImages.map((img) => (
                      <div key={img.id} className="relative group rounded-lg overflow-hidden border">
                        <img src={img.url} alt={img.title} className="w-full h-32 object-cover" />
                        <button
                          onClick={() => removeImage(img.id)}
                          className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100"
                        >
                          <X className="h-3 w-3" />
                        </button>
                        <div className="p-2 text-xs">
                          <p className="font-medium truncate">{img.title}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Skills Tab */}
          <TabsContent value="endorsements">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="h-5 w-5" /> Skills & Endorsements
                </CardTitle>
                <Button size="sm" onClick={() => setShowAddSkill(true)}>
                  <Plus className="h-4 w-4 mr-2" /> Add Skill
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {showAddSkill && (
                  <div className="flex gap-2 p-3 bg-muted/50 rounded-lg">
                    <Input
                      placeholder="Enter skill name..."
                      value={newSkillName}
                      onChange={(e) => setNewSkillName(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleAddSkill()}
                    />
                    <Button size="sm" onClick={handleAddSkill} disabled={addingSkill}>
                      {addingSkill ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add"}
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setShowAddSkill(false)}>Cancel</Button>
                  </div>
                )}
                {loadingSkills ? (
                  <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin" /></div>
                ) : skills.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">No skills added yet.</p>
                ) : (
                  <div className="space-y-3">
                    {skills.map((skill) => (
                      <div key={skill.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-muted">
                        <div>
                          <p className="font-medium">{skill.name}</p>
                          <p className="text-sm text-muted-foreground">{skill.endorsementCount} endorsements</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => toggleEndorsement(skill.id, skill.endorsed || false)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-full ${skill.endorsed ? "bg-red-100 text-red-600" : "bg-primary/10 text-primary"}`}
                          >
                            <Heart className={`h-4 w-4 ${skill.endorsed ? "fill-current" : ""}`} />
                            {skill.endorsed ? "Endorsed" : "Endorse"}
                          </button>
                          <button onClick={() => handleDeleteSkill(skill.id)} className="p-1 hover:text-red-500">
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
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5" /> Certificates
                </CardTitle>
                <Button size="sm" onClick={() => setShowCertModal(true)}>
                  <Plus className="h-4 w-4 mr-2" /> Add Certificate
                </Button>
              </CardHeader>
              <CardContent>
                {loadingCerts ? (
                  <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin" /></div>
                ) : certificates.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">No certificates yet.</p>
                ) : (
                  <div className="space-y-3">
                    {certificates.map((cert) => (
                      <div key={cert.id} className="p-4 border rounded-lg">
                        <div className="flex justify-between">
                          <div>
                            <h3 className="font-semibold">{cert.name}</h3>
                            <p className="text-sm text-muted-foreground">{cert.issuer}</p>
                            {cert.issueDate && <p className="text-xs text-muted-foreground">Earned: {cert.issueDate}</p>}
                          </div>
                          <button onClick={() => removeCertificate(cert.id)} className="p-1 hover:text-red-500">
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                        {cert.credentialUrl && (
                          <a href={cert.credentialUrl} target="_blank" className="text-xs text-primary hover:underline">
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

          {/* Jobs Tab */}
          <TabsContent value="jobs">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="h-5 w-5" /> Jobs Posted
                </CardTitle>
                <div className="flex items-center gap-4">
                  <select
                    value={hiringStatus}
                    onChange={(e) => setHiringStatus(e.target.value as any)}
                    className="px-3 py-1 text-sm border rounded-lg"
                  >
                    <option value="hiring">Hiring</option>
                    <option value="open-to-work">Open to Work</option>
                    <option value="not-hiring">Not Hiring</option>
                  </select>
                  <Button size="sm" onClick={() => setShowJobModal(true)}>
                    <Plus className="h-4 w-4 mr-2" /> Post Job
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {jobPostings.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">No jobs posted yet.</p>
                ) : (
                  <div className="space-y-3">
                    {jobPostings.map((job) => (
                      <div key={job.id} className="p-4 border rounded-lg">
                        <div className="flex justify-between">
                          <div>
                            <h3 className="font-semibold">{job.title}</h3>
                            <p className="text-sm text-muted-foreground">{job.description}</p>
                            <p className="text-xs text-muted-foreground mt-2">Posted {job.postedAt}</p>
                          </div>
                          <button onClick={() => removeJob(job.id)} className="p-1 hover:text-red-500">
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

          {/* Community Tab */}
          <TabsContent value="community">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" /> Mosque Affiliation
                </CardTitle>
                <Button size="sm" onClick={() => setShowMosqueModal(true)}>
                  <Plus className="h-4 w-4 mr-2" /> {affiliatedMosque ? "Change" : "Select"} Mosque
                </Button>
              </CardHeader>
              <CardContent>
                <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                  <p className="text-sm text-muted-foreground mb-2">Your Mosque</p>
                  <p className="font-semibold text-lg">{affiliatedMosque?.name || "Not selected"}</p>
                  {affiliatedMosque?.city && (
                    <p className="text-xs text-muted-foreground">{affiliatedMosque.city}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Mentoring Tab */}
          <TabsContent value="mentoring">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="h-5 w-5" /> Mentoring
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                  <div>
                    <h3 className="font-semibold">Open to Mentoring</h3>
                    <p className="text-sm text-muted-foreground">Let others know you're available to mentor.</p>
                  </div>
                  <Switch checked={openToMentoring} onCheckedChange={setOpenToMentoring} />
                </div>
                {openToMentoring && (
                  <div className="mt-4 p-4 bg-primary/5 border border-primary/20 rounded-lg space-y-3">
                    <div className="space-y-2">
                      <Label>Topics You Can Mentor On</Label>
                      <Textarea placeholder="e.g., Web Development, Career Growth..." className="min-h-20" />
                    </div>
                    <Button className="w-full">Save Mentoring Profile</Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Edit Profile Modal */}
      {showEditProfile && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Edit Profile</CardTitle>
              <button onClick={() => setShowEditProfile(false)}><X className="h-5 w-5" /></button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Headline</Label>
                <Input value={editForm.title} onChange={(e) => setEditForm({ ...editForm, title: e.target.value })} />
              </div>
              <Button onClick={handleEditProfile} disabled={!editForm.name || !editForm.title} className="w-full">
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
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Add Featured Image</CardTitle>
              <button onClick={() => setShowAddImage(false)}><X className="h-5 w-5" /></button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Image URL</Label>
                <Input value={newImageForm.url} onChange={(e) => setNewImageForm({ ...newImageForm, url: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Title</Label>
                <Input value={newImageForm.title} onChange={(e) => setNewImageForm({ ...newImageForm, title: e.target.value })} />
              </div>
              <Button onClick={handleAddImage} disabled={!newImageForm.url || !newImageForm.title} className="w-full">
                Add Image
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Mosque Modal */}
      {showMosqueModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Select Your Mosque</CardTitle>
              <button onClick={() => { setShowMosqueModal(false); setMosqueSearch(""); }}><X className="h-5 w-5" /></button>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
  placeholder="Enter postcode or city..."
  value={mosqueSearch}
  onChange={(e) => setMosqueSearch(e.target.value)}
  onKeyDown={(e) => e.key === "Enter" && searchMosques()}
  className="pl-10"
/>
<Button size="sm" onClick={searchMosques} disabled={loadingMosques || mosqueSearch.length < 2}>
  Search
</Button>
              </div>
              <div className="max-h-72 overflow-y-auto space-y-2">
                {loadingMosques ? (
                  <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin" /></div>
                ) : filteredMosques.length === 0 ? (
                  <div className="text-center py-6">
                    <p className="text-muted-foreground text-sm mb-3">No mosques found</p>
                    <Button variant="outline" size="sm" onClick={() => window.location.href = '/mosque-signup'}>
                      Add Your Mosque
                    </Button>
                  </div>
                ) : (
                  filteredMosques.map((mosque) => (
                    <button
                      key={mosque.id}
                      onClick={() => { setAffiliatedMosque(mosque); setShowMosqueModal(false); setMosqueSearch(""); }}
                      className={`w-full text-left p-3 rounded-lg border transition ${affiliatedMosque?.id === mosque.id ? "border-primary bg-primary/10" : "hover:border-primary/50"}`}
                    >
                      <p className="font-medium text-sm">{mosque.name}</p>
                      <p className="text-xs text-muted-foreground">{mosque.city}</p>
                    </button>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Job Modal */}
      {showJobModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Post a Job</CardTitle>
              <button onClick={() => setShowJobModal(false)}><X className="h-5 w-5" /></button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Job Title</Label>
                <Input value={newJob.title} onChange={(e) => setNewJob({ ...newJob, title: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={newJob.description} onChange={(e) => setNewJob({ ...newJob, description: e.target.value })} />
              </div>
              <Button onClick={handleAddJob} disabled={!newJob.title || !newJob.description} className="w-full">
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
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Add Certificate</CardTitle>
              <button onClick={() => setShowCertModal(false)}><X className="h-5 w-5" /></button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Certificate Name</Label>
                <Input value={newCert.name} onChange={(e) => setNewCert({ ...newCert, name: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Issuing Organization</Label>
                <Input value={newCert.issuer} onChange={(e) => setNewCert({ ...newCert, issuer: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Certificate ID</Label>
                <Input value={newCert.certificateId} onChange={(e) => setNewCert({ ...newCert, certificateId: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Credly Link (Optional)</Label>
                <Input value={newCert.credlyUrl} onChange={(e) => setNewCert({ ...newCert, credlyUrl: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Date Earned</Label>
                <Input value={newCert.dateEarned} onChange={(e) => setNewCert({ ...newCert, dateEarned: e.target.value })} />
              </div>
              <Button onClick={handleAddCertificate} disabled={!newCert.name || !newCert.issuer || addingCert} className="w-full">
                {addingCert ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Add Certificate
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}