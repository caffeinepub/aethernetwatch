import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  Alert,
  DetectionRule,
  NetworkEvent,
  SystemStats,
} from "../backend";
import { useActor } from "./useActor";

export function useSystemStats() {
  const { actor, isFetching } = useActor();
  return useQuery<SystemStats>({
    queryKey: ["systemStats"],
    queryFn: async () => {
      if (!actor)
        return {
          totalEvents: 0n,
          activeAlerts: 0n,
          blockedIPs: 0n,
          threatsDetected: 0n,
        };
      return actor.getSystemStats();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 5000,
  });
}

export function useAlerts(onlyActive = false) {
  const { actor, isFetching } = useActor();
  return useQuery<Alert[]>({
    queryKey: ["alerts", onlyActive],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAlerts(onlyActive);
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 3000,
  });
}

export function useRecentEvents(limit = 50n) {
  const { actor, isFetching } = useActor();
  return useQuery<NetworkEvent[]>({
    queryKey: ["recentEvents", limit.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getRecentEvents(limit);
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 3000,
  });
}

export function useDetectionRules() {
  const { actor, isFetching } = useActor();
  return useQuery<DetectionRule[]>({
    queryKey: ["detectionRules"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getDetectionRules();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAcknowledgeAlert() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (alertId: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.acknowledgeAlert(alertId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["alerts"] });
    },
  });
}

export function useToggleRule() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (ruleId: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.toggleDetectionRule(ruleId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["detectionRules"] });
    },
  });
}
