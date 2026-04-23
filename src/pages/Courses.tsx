import { useAuth } from "@/lib/auth-context";
import { useCourses, useCreateCourse } from "@/hooks/use-courses";
import DashboardLayout from "@/components/DashboardLayout";
import { Link } from "react-router-dom";
import { Progress } from "@/components/ui/progress";
import { Search, Plus, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { toast } from "sonner";

function CreateCourseDialog() {
  const { user } = useAuth();
  const createCourse = useCreateCourse();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [videoEntries, setVideoEntries] = useState([{ title: "", youtube_id: "", duration: "" }]);

  const addVideoEntry = () => setVideoEntries([...videoEntries, { title: "", youtube_id: "", duration: "" }]);
  const updateVideoEntry = (i: number, field: string, value: string) => {
    const updated = [...videoEntries];
    (updated[i] as any)[field] = value;
    setVideoEntries(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const videos = videoEntries.filter(v => v.title && v.youtube_id).map((v, i) => ({ ...v, sort_order: i + 1 }));
    try {
      await createCourse.mutateAsync({ title, description: description || undefined, category: category || undefined, thumbnail: thumbnail || undefined, trainer_id: user?.id, videos });
      toast.success("Course created!");
      setOpen(false);
      setTitle(""); setDescription(""); setCategory(""); setThumbnail("");
      setVideoEntries([{ title: "", youtube_id: "", duration: "" }]);
    } catch { toast.error("Failed to create course"); }
  };

  if (!open) return <Button size="sm" className="h-9" onClick={() => setOpen(true)}><Plus className="w-4 h-4 mr-1" />New Course</Button>;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50">
      <div className="bg-card rounded-xl border border-border shadow-lg w-full max-w-lg max-h-[80vh] overflow-y-auto p-6 relative">
        <button className="absolute top-4 right-4 text-muted-foreground" onClick={() => setOpen(false)}><X className="w-5 h-5" /></button>
        <h2 className="text-lg font-bold font-display text-foreground mb-4">Create Course</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2"><Label>Title *</Label><Input value={title} onChange={e => setTitle(e.target.value)} required /></div>
          <div className="space-y-2"><Label>Description</Label><Textarea value={description} onChange={e => setDescription(e.target.value)} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2"><Label>Category</Label><Input value={category} onChange={e => setCategory(e.target.value)} /></div>
            <div className="space-y-2"><Label>Thumbnail URL</Label><Input value={thumbnail} onChange={e => setThumbnail(e.target.value)} placeholder="https://..." /></div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between"><Label>Videos</Label><Button type="button" variant="outline" size="sm" onClick={addVideoEntry}><Plus className="w-3 h-3 mr-1" />Add Video</Button></div>
            {videoEntries.map((entry, i) => (
              <div key={i} className="grid grid-cols-3 gap-2 p-3 rounded-lg bg-muted/50">
                <Input placeholder="Video title" value={entry.title} onChange={e => updateVideoEntry(i, "title", e.target.value)} />
                <Input placeholder="YouTube ID" value={entry.youtube_id} onChange={e => updateVideoEntry(i, "youtube_id", e.target.value)} />
                <Input placeholder="Duration" value={entry.duration} onChange={e => updateVideoEntry(i, "duration", e.target.value)} />
              </div>
            ))}
          </div>
          <Button type="submit" className="w-full" disabled={createCourse.isPending}>{createCourse.isPending ? "Creating..." : "Create Course"}</Button>
        </form>
      </div>
    </div>
  );
}

const Courses = () => {
  const { user } = useAuth();
  const { data: courses, isLoading } = useCourses();
  const [search, setSearch] = useState("");
  if (!user) return null;
  const isStudent = user.role === "student";
  const filtered = (courses || []).filter(c => c.title.toLowerCase().includes(search.toLowerCase()) || (c.category || "").toLowerCase().includes(search.toLowerCase()));

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold font-display text-foreground">Courses</h1>
            <p className="text-muted-foreground text-sm">{filtered.length} courses available</p>
          </div>
          <div className="flex gap-3">
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search courses..." value={search} onChange={e => setSearch(e.target.value)} className="pl-10" />
            </div>
            {!isStudent && <CreateCourseDialog />}
          </div>
        </div>
        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{[1,2,3].map(i => <Skeleton key={i} className="h-64 rounded-xl" />)}</div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map(course => (
              <Link key={course.id} to={`/courses/${course.id}`} className="group bg-card rounded-xl border border-border overflow-hidden shadow-sm hover:shadow-md transition-all">
                <div className="aspect-video overflow-hidden bg-muted">{course.thumbnail && <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />}</div>
                <div className="p-4">
                  <span className="text-xs font-medium text-accent">{course.category}</span>
                  <h3 className="font-semibold font-display text-foreground mt-1 mb-1">{course.title}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{course.description}</p>
                  {isStudent ? (
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs"><span className="text-muted-foreground">{course.total_videos} videos</span><span className="font-medium text-foreground">{course.progress}%</span></div>
                      <Progress value={course.progress} className="h-1.5" />
                    </div>
                  ) : <p className="text-xs text-muted-foreground">{course.total_videos} videos · {course.trainer_name}</p>}
                </div>
              </Link>
            ))}
            {filtered.length === 0 && <p className="text-muted-foreground col-span-full text-center py-12">No courses found.</p>}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Courses;
