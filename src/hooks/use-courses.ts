import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

export interface CourseWithDetails {
  id: number;
  title: string;
  description: string | null;
  thumbnail: string | null;
  category: string | null;
  trainer_id: number | null;
  trainer_name: string;
  created_at: string;
  videos: { id: number; title: string; youtube_id: string; duration: string | null; sort_order: number }[];
  total_videos: number;
  progress: number;
  progressMap?: Record<string, boolean>;
}

export function useCourses() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["courses"],
    queryFn: async () => {
      const { data } = await api.get("/courses/");
      return data as CourseWithDetails[];
    },
    enabled: !!user,
  });
}

export function useCourse(id: string) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["course", id],
    queryFn: async () => {
      const { data } = await api.get(`/courses/${id}/`);
      return data as CourseWithDetails;
    },
    enabled: !!user && !!id,
  });
}

export function useMarkVideoComplete() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (videoId: number) => {
      await api.post(`/videos/${videoId}/complete/`);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["course"] });
      qc.invalidateQueries({ queryKey: ["courses"] });
    },
  });
}

export function useCreateCourse() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      title: string;
      description?: string;
      thumbnail?: string;
      category?: string;
      trainer_id?: number;
      videos?: { title: string; youtube_id: string; duration?: string; sort_order: number }[];
    }) => {
      const { data: course } = await api.post("/courses/", data);
      return course;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["courses"] }),
  });
}
