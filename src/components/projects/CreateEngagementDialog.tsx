import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useProjects, useCreateEngagement } from "@/hooks/useProjects";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

interface CreateEngagementDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId?: string;
}

export function CreateEngagementDialog({ open, onOpenChange, projectId }: CreateEngagementDialogProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedProjectId, setSelectedProjectId] = useState<string>(projectId || "");
  const [labMode, setLabMode] = useState(false);
  const [status, setStatus] = useState<"draft" | "active" | "completed" | "archived">("active");
  const { data: projects } = useProjects();
  const createEngagement = useCreateEngagement();
  const { user } = useAuth();
  const { toast } = useToast();

  // Update selectedProjectId when projectId prop changes
  useEffect(() => {
    if (projectId) {
      setSelectedProjectId(projectId);
    }
  }, [projectId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      toast({
        title: "Validation Error",
        description: "Engagement name is required.",
        variant: "destructive",
      });
      return;
    }

    if (!selectedProjectId) {
      toast({
        title: "Validation Error",
        description: "Please select a project.",
        variant: "destructive",
      });
      return;
    }

    if (!user?.id) {
      toast({
        title: "Authentication Error",
        description: "You must be logged in to create an engagement.",
        variant: "destructive",
      });
      return;
    }

    try {
      // Default scope YAML
      const scopeYaml = `engagement: "${name.toLowerCase().replace(/\s+/g, '-')}"
lab_mode: ${labMode}
allowlist:
  domains: []
  hosts: []
  cidrs: []
blocklist:
  cidrs: []
notes: "${description || 'No notes'}"`;

      await createEngagement.mutateAsync({
        project_id: selectedProjectId,
        name: name.trim(),
        description: description.trim() || null,
        scope_yaml: scopeYaml,
        lab_mode: labMode,
        authorization_required: true,
        status: status,
      });

      toast({
        title: "Engagement created",
        description: "Your new engagement has been created successfully.",
      });

      // Reset form
      setName("");
      setDescription("");
      setLabMode(false);
      setStatus("active");
      onOpenChange(false);
    } catch (error) {
      console.error("Engagement creation error:", error);
      
      let errorMessage = "Failed to create engagement. Please try again.";
      if (error instanceof Error) {
        errorMessage = error.message;
        
        if (error.message.includes("permission") || error.message.includes("policy")) {
          errorMessage = "You don't have permission to create engagements. Please contact your administrator.";
        } else if (error.message.includes("foreign key")) {
          errorMessage = "The selected project is invalid. Please select a valid project.";
        }
      }
      
      toast({
        title: "Error Creating Engagement",
        description: errorMessage,
        variant: "destructive",
        duration: 5000
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Create New Engagement</DialogTitle>
          <DialogDescription>
            Create a new engagement within a project. Engagements define the scope and authorization for security assessments.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="project">Project *</Label>
              <Select 
                value={selectedProjectId} 
                onValueChange={setSelectedProjectId}
                required
                disabled={!!projectId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a project" />
                </SelectTrigger>
                <SelectContent>
                  {projects?.map((project) => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {!projects || projects.length === 0 && (
                <p className="text-xs text-muted-foreground">
                  No projects found. Please create a project first.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">Engagement Name *</Label>
              <Input
                id="name"
                placeholder="e.g., Web Application Testing"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea
                id="description"
                placeholder="Brief description of the engagement scope and objectives..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status *</Label>
              <Select 
                value={status} 
                onValueChange={(value) => setStatus(value as typeof status)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="archived">Archived</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Active engagements can be used for running tools.
              </p>
            </div>

            <div className="flex items-center justify-between space-x-2 rounded-lg border p-4">
              <div className="space-y-0.5">
                <Label htmlFor="lab-mode" className="text-base">Lab Mode</Label>
                <p className="text-sm text-muted-foreground">
                  Enable lab mode to allow destructive tools. Only use in authorized testing environments.
                </p>
              </div>
              <Switch
                id="lab-mode"
                checked={labMode}
                onCheckedChange={setLabMode}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">
              Create Engagement
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

