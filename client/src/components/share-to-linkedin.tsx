import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Linkedin, X } from "lucide-react";

interface ShareToLinkedinProps {
  postContent: string;
  onClose: () => void;
  onShare: () => void;
}

export function ShareToLinkedin({ postContent, onClose, onShare }: ShareToLinkedinProps) {
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="flex items-center gap-2">
            <Linkedin className="h-5 w-5 text-blue-600" />
            Share to LinkedIn
          </CardTitle>
          <button onClick={onClose} className="hover:opacity-80">
            <X className="h-5 w-5" />
          </button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-3 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground mb-2">Your post:</p>
            <p className="text-sm text-foreground line-clamp-3">{postContent}</p>
          </div>
          
          <div className="bg-primary/10 border border-primary/20 rounded-lg p-3">
            <p className="text-xs text-muted-foreground mb-2">LinkedIn requires you to connect your account</p>
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full gap-2 border-blue-200 text-blue-600 hover:bg-blue-50"
            >
              <Linkedin className="h-4 w-4" />
              Connect LinkedIn Account
            </Button>
          </div>

          <Textarea
            placeholder="Add any additional context for LinkedIn..."
            className="min-h-20"
          />

          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button 
              onClick={onShare} 
              className="flex-1 gap-2 bg-blue-600 hover:bg-blue-700"
            >
              <Linkedin className="h-4 w-4" />
              Share to LinkedIn
            </Button>
          </div>

          <p className="text-xs text-muted-foreground text-center">
            💡 Tip: Cross-posting helps you reach your professional network on LinkedIn while building your community here.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
