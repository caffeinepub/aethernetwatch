import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface NetworkEvent {
    id: bigint;
    protocol: string;
    country: string;
    sourceIP: string;
    destIP: string;
    timestamp: bigint;
    bytes: bigint;
    eventType: string;
}
export interface Alert {
    id: bigint;
    alertType: string;
    sourceIP: string;
    acknowledged: boolean;
    timestamp: bigint;
    details: string;
    severity: string;
}
export interface DetectionRule {
    id: bigint;
    name: string;
    enabled: boolean;
    category: string;
    triggerCount: bigint;
}
export interface UserProfile {
    name: string;
}
export interface SystemStats {
    totalEvents: bigint;
    activeAlerts: bigint;
    blockedIPs: bigint;
    threatsDetected: bigint;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    acknowledgeAlert(alertId: bigint): Promise<boolean>;
    addAlert(alertType: string, severity: string, sourceIP: string, details: string): Promise<bigint>;
    addNetworkEvent(sourceIP: string, destIP: string, protocol: string, bytes: bigint, country: string, eventType: string): Promise<bigint>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getAlerts(onlyActive: boolean): Promise<Array<Alert>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDetectionRules(): Promise<Array<DetectionRule>>;
    getRecentEvents(limit: bigint): Promise<Array<NetworkEvent>>;
    getSystemStats(): Promise<SystemStats>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    toggleDetectionRule(ruleId: bigint): Promise<boolean>;
}
