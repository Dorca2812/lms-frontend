import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/auth-context";
import { useCourse, useMarkVideoComplete } from "@/hooks/use-courses";
import DashboardLayout from "@/components/DashboardLayout";
import VideoPlayer from "@/components/VideoPlayer";
import { useState } from "react";
import { ArrowLeft, Play, Clock, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const CourseDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: course, isLoading } = useCourse(id || "");
  const markComplete = useMarkVideoComplete();
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);

  if (!user) return null;
  if (isLoading) return <DashboardLayout><div className="max-w-6xl mx-auto space-y-4"><Skeleton className="h-8 w-32" /><Skeleton className="aspect-video rounded-xl" /></div></DashboardLayout>;
  if (!course || !course.videos.length) return <DashboardLayout><div className="max-w-6xl mx-auto text-center py-20"><p className="text-muted-foreground">Course not found or has no videos.</p><Button variant="ghost" className="mt-4" onClick={() => navigate("/courses")}>Back to courses</Button></div></DashboardLayout>;

  const activeVideo = course.videos[activeVideoIndex];
  const isCompleted = (videoId: number) => course.progressMap?.[String(videoId)] || false;

  const handleVideoSelect = (idx: number) => {
    setActiveVideoIndex(idx);
    if (user.role === "student") markComplete.mutate(course.videos[idx].id);
  };

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto">
        <Button variant="ghost" size="sm" className="mb-4 text-muted-foreground" onClick={() => navigate("/courses")}>
          <ArrowLeft className="w-4 h-4 mr-1" />Back to courses
        </Button>
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <VideoPlayer youtubeId={activeVideo.youtube_id} watermarkText={`${user.email} • ${user.name}`} />
            <div>
              <h1 className="text-xl font-bold font-display text-foreground">{activeVideo.title}</h1>
              <p className="text-sm text-muted-foreground mt-1">Lesson {activeVideoIndex + 1} of {course.total_videos} · {activeVideo.duration || "—"}</p>
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <div className="p-4 border-b border-border">
              <h2 className="font-semibold font-display text-foreground">{course.title}</h2>
              <p className="text-xs text-muted-foreground mt-0.5">{course.total_videos} lessons · {course.trainer_name}</p>
            </div>
            <div className="divide-y divide-border max-h-[500px] overflow-y-auto">
              {course.videos.map((video, idx) => (
                <button key={video.id} onClick={() => handleVideoSelect(idx)} className={cn("w-full flex items-center gap-3 px-4 py-3 text-left transition-colors", idx === activeVideoIndex ? "bg-accent/10" : "hover:bg-muted/50")}>
                  <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-xs font-semibold", isCompleted(video.id) ? "bg-green-100 text-green-600" : idx === activeVideoIndex ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground")}>
                    {isCompleted(video.id) ? <CheckCircle2 className="w-4 h-4" /> : idx === activeVideoIndex ? <Play className="w-3.5 h-3.5" /> : video.sort_order}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={cn("text-sm font-medium truncate", idx === activeVideoIndex ? "text-foreground" : "text-muted-foreground")}>{video.title}</p>
                    {video.duration && <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5"><Clock className="w-3 h-3" />{video.duration}</p>}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CourseDetail;
