"use client"

import { useState } from "react"
import type { Job, Skill, Company } from "@prisma/client"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { Building } from "lucide-react"

type JobWithCompany = Job & {
  company: Pick<Company, 'name' | 'logoUrl'>;
  skills: { skill: Pick<Skill, 'id' | 'name'> }[];
};

interface JobDialogProps {
  job: JobWithCompany | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function JobDialog({ job, open, onOpenChange }: JobDialogProps) {
  const [isApplying, setIsApplying] = useState(false);

  if (!job) return null;

  const handleApply = async () => {
    if (!job) return;
    setIsApplying(true);
    try {
      const response = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId: job.id, companyId: job.companyId }),
      });

      if (response.status === 201) {
        toast.success(`Successfully applied for ${job.title}!`);
        onOpenChange(false); // Close dialog on success
      } else {
        const errorData = await response.json();
        toast.error(errorData.message || "Failed to submit application.");
      }
    } catch (error) {
      toast.error("An error occurred while applying.");
    } finally {
      setIsApplying(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="job-dialog-content">
        <DialogHeader className="job-dialog-header">
          <div className="flex items-start gap-4">
            <Avatar className="h-16 w-16 rounded-lg border">
              <AvatarImage src={job.company.logoUrl || ''} />
              <AvatarFallback className="rounded-lg bg-primary/10">
                <Building className="w-8 h-8 text-primary" />
              </AvatarFallback>
            </Avatar>
            <div>
              <DialogTitle className="text-2xl font-bold">{job.title}</DialogTitle>
              <DialogDescription className="text-base">
                {job.company.name} &middot; {job.location}
              </DialogDescription>
              <div className="flex flex-wrap gap-2 mt-3">
                <Badge variant="outline">{job.employmentType}</Badge>
                <Badge variant="outline">{job.remoteType}</Badge>
                <Badge variant="outline">
                  {job.salaryMin && job.salaryMax ? `$${job.salaryMin/1000}k - $${job.salaryMax/1000}k` : 'Competitive Salary'}
                </Badge>
              </div>
            </div>
          </div>
        </DialogHeader>
        <div className="job-dialog-body">
          <div>
            <h4 className="font-semibold text-lg mb-2">Job Description</h4>
            <p className="text-muted-foreground whitespace-pre-wrap">{job.description}</p>
          </div>
          {job.requirements && <div><h4 className="font-semibold text-lg mb-2">Requirements</h4><p className="text-muted-foreground whitespace-pre-wrap">{job.requirements}</p></div>}
          {job.benefits && <div><h4 className="font-semibold text-lg mb-2">Benefits</h4><p className="text-muted-foreground whitespace-pre-wrap">{job.benefits}</p></div>}
        </div>
        <DialogFooter className="job-dialog-footer">
          <Button size="lg" className="w-full btn-gradient" onClick={handleApply} disabled={isApplying}>
            {isApplying ? 'Submitting...' : 'Apply Now'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}