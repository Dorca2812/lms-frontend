import { useAuth } from "@/lib/auth-context";
import { useCourses } from "@/hooks/use-courses";
import DashboardLayout from "@/components/DashboardLayout";
import { BookOpen, Users, Video, TrendingUp, Award } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Link } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";

function StatCard({ icon, label, value, accent }: { icon: React.ReactNode; label: string; value: string; accent?: boolean }) {
  return (
    <div className="bg-card rounded-xl p-5 shadow-sm border border-border">
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${accent ? "bg-accent/10 text-accent" : "bg-primary/10 text-primary"}`}>{icon}</div>
        <span className="text-sm font-medium text-muted-foreground">{label}</span>
      </div>
      <p className="text-2xl font-bold font-display text-foreground">{value}</p>
    </div>
  );
}

const Dashboard = () => {
  const { user } = useAuth();
  const { data: courses, isLoading } = useCourses();
  if (!user) return null;
  const isStudent = user.role === "student";
  const totalVideos = courses?.reduce((sum, c) => sum + c.total_videos, 0) || 0;
  const avgProgress = courses?.length ? Math.round(courses.reduce((sum, c) => sum + c.progress, 0) / courses.length) : 0;

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl lg:text-3xl font-bold font-display text-foreground mb-1">Welcome back, {user.name.split(" ")[0]}!</h1>
          <p className="text-muted-foreground">{isStudent ? "Continue where you left off" : "Here's your platform overview"}</p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard icon={<BookOpen className="w-5 h-5" />} label="Courses" value={String(courses?.length || 0)} />
          <StatCard icon={<Video className="w-5 h-5" />} label="Videos" value={String(totalVideos)} accent />
          {isStudent && <StatCard icon={<TrendingUp className="w-5 h-5" />} label="Progress" value={`${avgProgress}%`} />}
          {isStudent && <StatCard icon={<Award className="w-5 h-5" />} label="Completed" value={String(courses?.filter((c) => c.progress === 100).length || 0)} accent />}
          {!isStudent && <StatCard icon={<Users className="w-5 h-5" />} label="Total Videos" value={String(totalVideos)} />}
          {!isStudent && <StatCard icon={<BookOpen className="w-5 h-5" />} label="Categories" value={String(new Set(courses?.map(c => c.category).filter(Boolean)).size)} accent />}
        </div>
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold font-display text-foreground">{isStudent ? "My Courses" : "All Courses"}</h2>
          <Link to="/courses" className="text-sm font-medium text-accent hover:underline">View all</Link>
        </div>
        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{[1,2,3].map(i => <Skeleton key={i} className="h-64 rounded-xl" />)}</div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {courses?.map((course) => (
              <Link key={course.id} to={`/courses/${course.id}`} className="group bg-card rounded-xl border border-border overflow-hidden shadow-sm hover:shadow-md transition-all">
                <div className="aspect-video overflow-hidden bg-muted">
                  {course.thumbnail && <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />}
                </div>
                <div className="p-4">
                  <span className="text-xs font-medium text-accent">{course.category}</span>
                  <h3 className="font-semibold font-display text-foreground mt-1 mb-1">{course.title}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{course.description}</p>
                  {isStudent ? (
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">{course.total_videos} videos</span>
                        <span className="font-medium text-foreground">{course.progress}%</span>
                      </div>
                      <Progress value={course.progress} className="h-1.5" />
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">{course.total_videos} videos · {course.trainer_name}</p>
                  )}
                </div>
              </Link>
            ))}
            {courses?.length === 0 && <p className="text-muted-foreground col-span-full text-center py-12">No courses yet.</p>}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
