import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef } from "react";
import { toast } from "sonner";
import { useActor } from "./useActor";

const SOURCE_IPS = [
  "203.0.113.1",
  "185.220.101.5",
  "91.108.4.1",
  "198.51.100.42",
  "45.33.32.156",
  "192.168.1.100",
  "10.0.0.50",
  "172.16.0.25",
];

const COUNTRIES = [
  "USA",
  "Germany",
  "China",
  "Russia",
  "UK",
  "Japan",
  "Brazil",
  "India",
  "North Korea",
  "Iran",
  "Singapore",
  "France",
];

const PROTOCOLS = ["HTTP", "HTTPS", "SSH", "FTP", "DNS", "SMTP", "RDP"];

const TARGETS = ["10.0.0.1", "10.0.0.2", "10.0.0.3", "10.0.0.4"];

const EVENT_TYPES = [
  "normal",
  "normal",
  "normal",
  "normal",
  "normal",
  "normal",
  "login_attempt",
  "login_attempt",
  "login_attempt",
  "failed_login",
  "failed_login",
  "data_transfer",
  "data_transfer",
  "port_scan",
];

const SUSPICIOUS_COUNTRIES = ["North Korea", "Iran"];

function randItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function useSimulation() {
  const { actor, isFetching } = useActor();
  const queryClient = useQueryClient();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const mlIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isRunning = useRef(false);

  const showAlertToast = useCallback(
    (severity: string, alertType: string, ip: string, details: string) => {
      if (severity === "critical") {
        toast.error(`🚨 CRITICAL: ${alertType}`, {
          description: `${details} (${ip})`,
          duration: 5000,
        });
      } else if (severity === "high") {
        toast.warning(`⚠️ HIGH: ${alertType}`, {
          description: `${details} (${ip})`,
          duration: 5000,
        });
      }
    },
    [],
  );

  const runSimulationStep = useCallback(async () => {
    if (!actor || isRunning.current) return;
    isRunning.current = true;

    try {
      const sourceIP = randItem(SOURCE_IPS);
      const destIP = randItem(TARGETS);
      const protocol = randItem(PROTOCOLS);
      const country = randItem(COUNTRIES);
      const eventType = randItem(EVENT_TYPES);
      const bytes = BigInt(randInt(1000, 2_000_000_000));

      await actor.addNetworkEvent(
        sourceIP,
        destIP,
        protocol,
        bytes,
        country,
        eventType,
      );

      const detectionPromises: Promise<unknown>[] = [];

      if (
        SUSPICIOUS_COUNTRIES.includes(country) &&
        eventType === "login_attempt"
      ) {
        const details = `Login from ${country}`;
        detectionPromises.push(
          actor
            .addAlert("unusual_location", "high", sourceIP, details)
            .then(() => {
              showAlertToast("high", "Unusual Location", sourceIP, details);
            }),
        );
      }

      if (bytes > 500_000_000n) {
        const gb = (Number(bytes) / 1e9).toFixed(1);
        const details = `Transfer of ${gb}GB detected`;
        detectionPromises.push(
          actor
            .addAlert("large_transfer", "critical", sourceIP, details)
            .then(() => {
              showAlertToast("critical", "Large Transfer", sourceIP, details);
            }),
        );
      }

      if (eventType === "port_scan") {
        const details = `Port scan detected from ${sourceIP}`;
        detectionPromises.push(
          actor.addAlert("port_scan", "medium", sourceIP, details),
        );
      }

      if (eventType === "failed_login" && Math.random() < 0.3) {
        const details = `Multiple failed logins from ${sourceIP}`;
        detectionPromises.push(
          actor.addAlert("failed_login", "high", sourceIP, details).then(() => {
            showAlertToast("high", "Failed Login", sourceIP, details);
          }),
        );
      }

      await Promise.all(detectionPromises);

      queryClient.invalidateQueries({ queryKey: ["systemStats"] });
      queryClient.invalidateQueries({ queryKey: ["recentEvents"] });
      queryClient.invalidateQueries({ queryKey: ["alerts"] });
    } catch {
      // silent fail during simulation
    } finally {
      isRunning.current = false;
    }
  }, [actor, queryClient, showAlertToast]);

  useEffect(() => {
    if (!actor || isFetching) return;

    intervalRef.current = setInterval(runSimulationStep, 3000);

    mlIntervalRef.current = setInterval(async () => {
      try {
        const details = "Behavioral anomaly detected by ML model";
        await actor.addAlert(
          "behavioral_anomaly",
          "medium",
          "10.0.0.x",
          details,
        );
        queryClient.invalidateQueries({ queryKey: ["alerts"] });
      } catch {
        // silent fail
      }
    }, 30000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (mlIntervalRef.current) clearInterval(mlIntervalRef.current);
    };
  }, [actor, isFetching, runSimulationStep, queryClient]);
}
