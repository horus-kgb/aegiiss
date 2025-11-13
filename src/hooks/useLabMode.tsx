import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { AlertTriangle } from 'lucide-react';

interface LabModeContextType {
  isLabModeEnabled: boolean;
  toggleLabMode: () => void;
  canAccessLabTools: () => boolean;
  labModeReason: string;
}

const LabModeContext = createContext<LabModeContextType | undefined>(undefined);

interface LabModeProviderProps {
  children: ReactNode;
}

export function LabModeProvider({ children }: LabModeProviderProps) {
  const [isLabModeEnabled, setIsLabModeEnabled] = useState(false);
  const [labModeReason, setLabModeReason] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [reasonInput, setReasonInput] = useState('');

  // Load lab mode state from localStorage
  useEffect(() => {
    const savedLabMode = localStorage.getItem('aegis-lab-mode');
    const savedReason = localStorage.getItem('aegis-lab-mode-reason');
    
    if (savedLabMode === 'true') {
      setIsLabModeEnabled(true);
      setLabModeReason(savedReason || 'Lab mode enabled');
    }
  }, []);

  const toggleLabMode = () => {
    if (!isLabModeEnabled) {
      // Show confirmation dialog for enabling lab mode
      setIsDialogOpen(true);
    } else {
      // Disable lab mode
      setIsLabModeEnabled(false);
      setLabModeReason('');
      localStorage.removeItem('aegis-lab-mode');
      localStorage.removeItem('aegis-lab-mode-reason');
      localStorage.removeItem('aegis-lab-mode-timestamp');
    }
  };

  const handleEnableLabMode = () => {
    if (reasonInput.trim()) {
      setIsLabModeEnabled(true);
      setLabModeReason(reasonInput.trim());
      localStorage.setItem('aegis-lab-mode', 'true');
      localStorage.setItem('aegis-lab-mode-reason', reasonInput.trim());
      localStorage.setItem('aegis-lab-mode-timestamp', new Date().toISOString());
      setIsDialogOpen(false);
      setReasonInput('');
    }
  };

  const handleCancelLabMode = () => {
    setIsDialogOpen(false);
    setReasonInput('');
  };

  const canAccessLabTools = () => {
    return isLabModeEnabled;
  };

  return (
    <LabModeContext.Provider value={{
      isLabModeEnabled,
      toggleLabMode,
      canAccessLabTools,
      labModeReason
    }}>
      {children}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-destructive/10">
                <AlertTriangle className="h-5 w-5 text-destructive" />
              </div>
              <DialogTitle>Enable Lab Mode</DialogTitle>
            </div>
            <DialogDescription className="pt-2">
              Lab Mode enables access to destructive security tools that can modify or damage systems.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="reason">
                Reason for enabling Lab Mode <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="reason"
                placeholder="Provide a detailed reason for enabling lab mode (e.g., 'Testing exploit modules in isolated lab environment for training purposes')"
                value={reasonInput}
                onChange={(e) => setReasonInput(e.target.value)}
                rows={4}
                className="resize-none"
              />
              <p className="text-xs text-muted-foreground">
                This reason will be logged for security audit purposes and is required.
              </p>
            </div>
            <div className="rounded-md bg-muted p-3">
              <p className="text-sm text-muted-foreground">
                <strong>Warning:</strong> Lab Mode allows the execution of potentially destructive tools including exploitation frameworks, password crackers, and network scanners. Only enable this mode in authorized lab or testing environments.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={handleCancelLabMode}>
              Cancel
            </Button>
            <Button 
              onClick={handleEnableLabMode}
              disabled={!reasonInput.trim()}
              variant="destructive"
            >
              Enable Lab Mode
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </LabModeContext.Provider>
  );
}

export function useLabMode() {
  const context = useContext(LabModeContext);
  if (context === undefined) {
    throw new Error('useLabMode must be used within a LabModeProvider');
  }
  return context;
}

