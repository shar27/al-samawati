import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Video, X } from "lucide-react";
import { useState } from "react";

export function VideoProfile() {
  const [hasVideo, setHasVideo] = useState(false);
  const [videoUrl, setVideoUrl] = useState("");
  const [showVideoModal, setShowVideoModal] = useState(false);

  const handleAddVideo = () => {
    if (videoUrl.trim()) {
      setHasVideo(true);
      setShowVideoModal(false);
    }
  };

  const handleRemoveVideo = () => {
    setHasVideo(false);
    setVideoUrl("");
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-lg flex items-center gap-2">
          <Video className="h-5 w-5 text-secondary" />
          Profile Video
        </h3>
        {!hasVideo && (
          <Button
            size="sm"
            onClick={() => setShowVideoModal(true)}
            className="gap-2 bg-primary hover:bg-primary/90"
          >
            Add Video Intro
          </Button>
        )}
      </div>

      {hasVideo ? (
        <Card className="border-muted overflow-hidden">
          <div className="aspect-video bg-black relative">
            <iframe
              width="100%"
              height="100%"
              src={videoUrl}
              title="Profile Video"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
            <button
              onClick={handleRemoveVideo}
              className="absolute top-2 right-2 p-2 bg-black/50 hover:bg-black/70 rounded-full transition text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="p-3 bg-muted/30">
            <p className="text-xs text-muted-foreground">
              Your profile video intro helps people get to know you better
            </p>
          </div>
        </Card>
      ) : (
        <Card className="border-muted p-6 text-center">
          <Video className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
          <p className="text-sm text-muted-foreground mb-2">
            Add a video intro to introduce yourself to your network
          </p>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setShowVideoModal(true)}
          >
            Record or Upload Video
          </Button>
        </Card>
      )}

      {showVideoModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-lg">Add Profile Video</h3>
              <button onClick={() => setShowVideoModal(false)} className="hover:opacity-80">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">YouTube or Vimeo Link</label>
                <input
                  type="text"
                  placeholder="e.g., https://youtube.com/embed/..."
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  className="w-full px-3 py-2 border border-muted rounded-lg bg-background text-foreground"
                />
                <p className="text-xs text-muted-foreground">
                  Paste the embed URL from YouTube or Vimeo
                </p>
              </div>

              <div className="bg-primary/5 rounded-lg p-3 text-xs text-muted-foreground">
                <p className="font-medium mb-1">Tips:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Keep it short (30 seconds - 2 minutes)</li>
                  <li>Introduce yourself professionally</li>
                  <li>Explain your expertise or mission</li>
                </ul>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setShowVideoModal(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleAddVideo}
                  disabled={!videoUrl.trim()}
                  className="flex-1 bg-primary hover:bg-primary/90"
                >
                  Add Video
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
