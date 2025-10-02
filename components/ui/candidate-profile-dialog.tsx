"use client"

import type { JobSeeker, Skill, Company, Application, Job, User, Experience, Education } from "@prisma/client"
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
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Building, Briefcase, GraduationCap, Mail, MessageSquare, Calendar, User as UserIcon } from "lucide-react"

type ApplicationWithFullRelations = Application & {
  job: Pick<Job, 'title'>;
  jobSeeker: JobSeeker & {
    user: Pick<User, 'name' | 'email' | 'image'>;
    skills: { skill: Skill }[];
    experiences: Experience[];
    educations: Education[];
  };
};

interface CandidateProfileDialogProps {
  application: ApplicationWithFullRelations | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSchedule: (application: ApplicationWithFullRelations) => void;
  isScheduled: boolean;
}

export function CandidateProfileDialog({ application, open, onOpenChange, onSchedule, isScheduled }: CandidateProfileDialogProps) {
  if (!application) return null;

  const { jobSeeker, job } = application;
  const { user, bio, experiences, educations, skills } = jobSeeker;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="job-dialog-content">
        <DialogHeader className="job-dialog-header text-left">
          <div className="flex items-start gap-4">
            <Avatar className="h-20 w-20 rounded-lg border">
              <AvatarImage src={user.image || ''} />
              <AvatarFallback className="rounded-lg bg-primary/10 text-lg">
                {user.name?.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div>
              <DialogTitle className="text-2xl font-bold">{user.name}</DialogTitle>
              <DialogDescription className="text-base">
                {jobSeeker.title || 'No title provided'}
              </DialogDescription>
              <p className="text-sm text-muted-foreground mt-1">Applied for: {job.title}</p>
            </div>
          </div>
        </DialogHeader>
        
        <ScrollArea className="job-dialog-body">
          {bio && (
            <section>
              <h4 className="font-semibold text-lg mb-2">About</h4>
              <p className="text-muted-foreground whitespace-pre-wrap">{bio}</p>
            </section>
          )}

          {skills.length > 0 && (
            <section>
              <h4 className="font-semibold text-lg mb-2">Skills</h4>
              <div className="flex flex-wrap gap-2">
                {skills.map(({ skill }) => <Badge key={skill.id} variant="secondary">{skill.name}</Badge>)}
              </div>
            </section>
          )}

          {experiences.length > 0 && (
            <section>
              <h4 className="font-semibold text-lg mb-2 flex items-center gap-2"><Briefcase className="w-5 h-5" /> Experience</h4>
              <div className="space-y-4">
                {experiences.map(exp => (
                  <div key={exp.id}>
                    <p className="font-semibold">{exp.title} at {exp.company}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(exp.startDate).getFullYear()} - {exp.endDate ? new Date(exp.endDate).getFullYear() : 'Present'}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {educations.length > 0 && (
            <section>
              <h4 className="font-semibold text-lg mb-2 flex items-center gap-2"><GraduationCap className="w-5 h-5" /> Education</h4>
              <div className="space-y-4">
                {educations.map(edu => (
                  <div key={edu.id}>
                    <p className="font-semibold">{edu.degree} in {edu.field}</p>
                    <p className="text-sm text-muted-foreground">{edu.institution}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </ScrollArea>

        <DialogFooter className="job-dialog-footer">
          <Button variant="outline" className="flex-1"><MessageSquare className="w-4 h-4 mr-2" /> Message</Button>
          <Button className="flex-1 btn-gradient" onClick={() => onSchedule(application)} disabled={isScheduled}>
            <Calendar className="w-4 h-4 mr-2" /> {isScheduled ? 'Scheduled' : 'Schedule Interview'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}