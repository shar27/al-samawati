import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Briefcase, Plus, X } from "lucide-react";
import { useState } from "react";

interface Experience {
  id: number;
  title: string;
  company: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  description: string;
}

interface WorkExperienceProps {
  experiences?: Experience[];
  onChange?: (experiences: Experience[]) => void;
}

export function WorkExperience({ experiences = [], onChange }: WorkExperienceProps) {
  const [items, setItems] = useState<Experience[]>(experiences);
  const [showForm, setShowForm] = useState(false);
  const [newExperience, setNewExperience] = useState({
    title: "",
    company: "",
    startDate: "",
    endDate: "",
    isCurrent: false,
    description: ""
  });

  const handleAddExperience = () => {
    if (newExperience.title && newExperience.company && newExperience.startDate) {
      const exp: Experience = {
        id: items.length + 1,
        ...newExperience
      };
      const updated = [exp, ...items];
      setItems(updated);
      onChange?.(updated);
      setNewExperience({
        title: "",
        company: "",
        startDate: "",
        endDate: "",
        isCurrent: false,
        description: ""
      });
      setShowForm(false);
    }
  };

  const removeExperience = (id: number) => {
    const updated = items.filter(item => item.id !== id);
    setItems(updated);
    onChange?.(updated);
  };

  return (
    <Card className="border-muted">
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2">
          <Briefcase className="h-5 w-5 text-secondary" />
          Experience
        </CardTitle>
        <Button
          size="sm"
          onClick={() => setShowForm(!showForm)}
          className="gap-2 bg-primary hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          Add Experience
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {showForm && (
          <div className="border border-muted rounded-lg p-4 space-y-3 mb-4">
            <div className="space-y-2">
              <Label htmlFor="job-title">Job Title</Label>
              <Input
                id="job-title"
                placeholder="e.g., Senior Developer"
                value={newExperience.title}
                onChange={(e) => setNewExperience({ ...newExperience, title: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="company">Company</Label>
              <Input
                id="company"
                placeholder="e.g., Tech Company Inc."
                value={newExperience.company}
                onChange={(e) => setNewExperience({ ...newExperience, company: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="start-date">Start Date</Label>
                <Input
                  id="start-date"
                  type="month"
                  value={newExperience.startDate}
                  onChange={(e) => setNewExperience({ ...newExperience, startDate: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end-date">End Date</Label>
                <Input
                  id="end-date"
                  type="month"
                  disabled={newExperience.isCurrent}
                  value={newExperience.endDate}
                  onChange={(e) => setNewExperience({ ...newExperience, endDate: e.target.value })}
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={newExperience.isCurrent}
                onChange={(e) => setNewExperience({ ...newExperience, isCurrent: e.target.checked })}
                className="w-4 h-4"
              />
              <span>I currently work here</span>
            </label>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Describe your responsibilities and achievements..."
                value={newExperience.description}
                onChange={(e) => setNewExperience({ ...newExperience, description: e.target.value })}
                className="min-h-20"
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
                onClick={handleAddExperience}
                disabled={!newExperience.title || !newExperience.company}
                className="flex-1 bg-primary hover:bg-primary/90"
              >
                Add Experience
              </Button>
            </div>
          </div>
        )}

        <div className="space-y-4">
          {items.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              No experience added yet
            </p>
          ) : (
            items.map((exp) => (
              <div key={exp.id} className="border border-muted rounded-lg p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-semibold">{exp.title}</h3>
                    <p className="text-sm text-muted-foreground">{exp.company}</p>
                  </div>
                  <button
                    onClick={() => removeExperience(exp.id)}
                    className="p-1 hover:bg-muted rounded-full transition"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-xs text-muted-foreground mb-2">
                  {exp.startDate} – {exp.isCurrent ? "Present" : exp.endDate}
                </p>
                {exp.description && (
                  <p className="text-sm text-muted-foreground">{exp.description}</p>
                )}
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
