import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import type { UserRole } from "@/lib/auth-context";

export interface UserWithRole {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  date_joined: string;
  avatar_url: string | null;
}

export function useUsers() {
  return useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      const { data } = await api.get("/auth/users/");
      return data as UserWithRole[];
    },
  });
}

export function useToggleUserStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId }: { userId: number; isActive: boolean }) => {
      await api.patch(`/auth/users/${userId}/toggle-status/`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["users"] }),
  });
}

export function useSessions() {
  return useQuery({
    queryKey: ["sessions"],
    queryFn: async () => {
      const { data } = await api.get("/sessions/");
      return data;
    },
  });
}

export function useForceLogout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (sessionId: number) => {
      await api.post(`/sessions/${sessionId}/force-logout/`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["sessions"] }),
  });
}
