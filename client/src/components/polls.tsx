import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BarChart3, Plus, X } from "lucide-react";
import { useState } from "react";

interface Poll {
  id: number;
  question: string;
  options: PollOption[];
}

interface PollOption {
  id: number;
  text: string;
  votes: number;
}

export function PollComponent() {
  const [polls, setPolls] = useState<Poll[]>([
    {
      id: 1,
      question: "What's your preferred time for community events?",
      options: [
        { id: 1, text: "Weekends", votes: 45 },
        { id: 2, text: "Weekday evenings", votes: 32 },
        { id: 3, text: "Flexible", votes: 28 },
      ]
    }
  ]);

  const [showNewPoll, setShowNewPoll] = useState(false);
  const [newQuestion, setNewQuestion] = useState("");
  const [newOptions, setNewOptions] = useState(["", ""]);
  const [userVotes, setUserVotes] = useState<{ [key: number]: number }>({});

  const handleVote = (pollId: number, optionId: number) => {
    if (userVotes[pollId]) return;

    setPolls(polls.map(poll => 
      poll.id === pollId
        ? {
            ...poll,
            options: poll.options.map(opt =>
              opt.id === optionId ? { ...opt, votes: opt.votes + 1 } : opt
            )
          }
        : poll
    ));
    setUserVotes({ ...userVotes, [pollId]: optionId });
  };

  const handleCreatePoll = () => {
    if (newQuestion && newOptions.filter(o => o.trim()).length >= 2) {
      const newPoll: Poll = {
        id: polls.length + 1,
        question: newQuestion,
        options: newOptions
          .filter(o => o.trim())
          .map((text, idx) => ({ id: idx + 1, text, votes: 0 }))
      };
      setPolls([...polls, newPoll]);
      setNewQuestion("");
      setNewOptions(["", ""]);
      setShowNewPoll(false);
    }
  };

  const getTotalVotes = (poll: Poll) => poll.options.reduce((sum, opt) => sum + opt.votes, 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-lg flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-secondary" />
          Community Polls
        </h3>
        <Button
          size="sm"
          onClick={() => setShowNewPoll(true)}
          className="gap-2 bg-primary hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          New Poll
        </Button>
      </div>

      <div className="space-y-4">
        {polls.map((poll) => {
          const totalVotes = getTotalVotes(poll);
          const hasVoted = userVotes[poll.id];

          return (
            <Card key={poll.id} className="p-4 border-muted">
              <h4 className="font-semibold mb-3">{poll.question}</h4>
              <div className="space-y-3">
                {poll.options.map((option) => {
                  const percentage = totalVotes > 0 ? (option.votes / totalVotes) * 100 : 0;
                  
                  return (
                    <button
                      key={option.id}
                      onClick={() => handleVote(poll.id, option.id)}
                      disabled={hasVoted}
                      className="w-full text-left group"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium">{option.text}</span>
                        <span className="text-xs text-muted-foreground">{option.votes} votes</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            hasVoted ? "bg-primary/50" : "bg-primary group-hover:bg-primary/80"
                          }`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <span className="text-xs text-muted-foreground mt-1 block">
                        {percentage.toFixed(0)}%
                      </span>
                    </button>
                  );
                })}
                <p className="text-xs text-muted-foreground text-center">
                  {totalVotes} total votes
                </p>
                {hasVoted && (
                  <p className="text-xs text-primary text-center font-medium">✓ You voted</p>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {showNewPoll && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-lg">Create a Poll</h3>
              <button onClick={() => setShowNewPoll(false)} className="hover:opacity-80">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Question</label>
                <input
                  type="text"
                  placeholder="What would you like to ask?"
                  value={newQuestion}
                  onChange={(e) => setNewQuestion(e.target.value)}
                  className="w-full px-3 py-2 border border-muted rounded-lg bg-background"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Options</label>
                {newOptions.map((option, idx) => (
                  <input
                    key={idx}
                    type="text"
                    placeholder={`Option ${idx + 1}`}
                    value={option}
                    onChange={(e) => {
                      const updated = [...newOptions];
                      updated[idx] = e.target.value;
                      setNewOptions(updated);
                    }}
                    className="w-full px-3 py-2 border border-muted rounded-lg bg-background"
                  />
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setNewOptions([...newOptions, ""])}
                  className="w-full"
                >
                  + Add Option
                </Button>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setShowNewPoll(false)} className="flex-1">
                  Cancel
                </Button>
                <Button
                  onClick={handleCreatePoll}
                  disabled={!newQuestion || newOptions.filter(o => o.trim()).length < 2}
                  className="flex-1 bg-primary hover:bg-primary/90"
                >
                  Create Poll
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
