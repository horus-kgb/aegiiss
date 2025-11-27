import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useCreateProject } from "@/hooks/useProjects";
import { useToast } from "@/hooks/use-toast";
import { Plus } from "lucide-react";

interface CreateProjectDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function CreateProjectDialog({ open: openProp, onOpenChange }: CreateProjectDialogProps = {}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const createProject = useCreateProject();
  const { toast } = useToast();

  // Use controlled or uncontrolled mode
  const isControlled = openProp !== undefined && onOpenChange !== undefined;
  const open = isControlled ? openProp : internalOpen;
  const setOpen = isControlled ? onOpenChange! : setInternalOpen;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form
    if (!name.trim()) {
      toast({
        title: "Validation Error",
        description: "Project name is required. Please enter a project name.",
        variant: "destructive",
      });
      return;
    }
    
    if (name.length > 255) {
      toast({
        title: "Validation Error",
        description: "Project name is too long. Please use a shorter name (max 255 characters).",
        variant: "destructive",
      });
      return;
    }
    
    try {
      await createProject.mutateAsync({
        name: name.trim(),
        description: description.trim() || null,
      });
      
      toast({
        title: "Project created",
        description: "Your new project has been created successfully.",
      });
      
      setName("");
      setDescription("");
      setOpen(false);
    } catch (error) {
      console.error("Project creation error:", error);
      
      // Extract meaningful error message
      let errorMessage = "Failed to create project. Please try again.";
      if (error instanceof Error) {
        errorMessage = error.message;
        
        // Provide more helpful error messages
        if (error.message.includes("not authenticated") || error.message.includes("authentication")) {
          errorMessage = "You are not authenticated. Please log in and try again.";
        } else if (error.message.includes("permission") || error.message.includes("policy")) {
          errorMessage = "You don't have permission to create projects. Please contact your administrator.";
        } else if (error.message.includes("unique") || error.message.includes("duplicate") || error.message.includes("already exists")) {
          errorMessage = "A project with this name already exists. Please use a different name.";
        } else if (error.message.includes("null") || error.message.includes("required")) {
          errorMessage = "Project name is required. Please enter a project name.";
        } else if (error.message.includes("network") || error.message.includes("fetch")) {
          errorMessage = "Network error. Please check your connection and try again.";
        } else if (error.message) {
          // Use the error message if available
          errorMessage = error.message;
        }
      }
      
      toast({
        title: "Error Creating Project",
        description: errorMessage,
        variant: "destructive",
        duration: 5000
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {!isControlled && (
        <DialogTrigger asChild>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New Project
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create New Project</DialogTitle>
          <DialogDescription>
            Create a new cybersecurity project to organize your engagements and assessments.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Project Name</Label>
              <Input
                id="name"
                placeholder="e.g., ACME Corp Security Assessment"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea
                id="description"
                placeholder="Brief description of the project scope and objectives..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={createProject.isPending}>
              {createProject.isPending ? "Creating..." : "Create Project"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}