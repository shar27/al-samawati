import { SavedJobsList } from "@/components/saved-jobs";

export default function SavedJobsPage() {
  return (
    <div className="min-h-screen bg-background font-sans">

      <div className="container max-w-2xl px-4 md:px-6 py-8">
        <h1 className="text-3xl font-display font-bold text-foreground mb-8">Saved Jobs</h1>
        <SavedJobsList />
      </div>
    </div>
  );
}
