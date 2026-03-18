# AetherNetWatch - Network Security Monitoring Dashboard

## Current State
New project. No existing application files.

## Requested Changes (Diff)

### Add
- Full-stack network security monitoring and intrusion detection dashboard
- Backend: store network events, alerts, detection rules, system stats
- Frontend: dark SOC-style dashboard with live traffic visualization, threat detection panels, alert feed, world map, settings

### Modify
- N/A

### Remove
- N/A

## Implementation Plan

### Backend (Motoko)
- NetworkEvent: id, timestamp, sourceIP, destIP, protocol, bytes, country, eventType (login_attempt/data_transfer/port_scan/normal)
- Alert: id, timestamp, type (failed_login/large_transfer/unusual_location/port_scan), severity (low/medium/high/critical), details, acknowledged
- DetectionRule: id, name, category (rule_based/anomaly/ml), enabled, triggerCount
- SystemStats: totalEvents, activeAlerts, blockedIPs, threatsDetected
- APIs: addNetworkEvent, getRecentEvents, getAlerts, acknowledgeAlert, getDetectionRules, getSystemStats, addSimulatedTraffic (generates realistic fake events)

### Frontend
- App shell: dark navy theme, fixed top header (brand + nav + bell + user), left sidebar with icon+label nav
- Pages: Overview (default), Traffic, Threats, Alerts, Devices, Settings, Logs
- Overview page:
  - Top stats row: Total Events, Active Alerts, Blocked IPs, Threats Detected
  - Main card: Sankey-style live network traffic flow chart (sources → protocols → targets)
  - Right column top: Threat Detection card (rule-based / anomaly / ML bars with counts and severity)
  - Right column bottom: Real-time Alert Feed (live list with severity badges)
- Threats page: world map with glowing nodes + arcs showing suspicious IP geolocations, active threats list
- Alerts page: full alert table with filter/search, acknowledge actions
- Traffic page: line chart of network traffic over time, protocol breakdown pie
- Logs page: paginated event log table
- Simulated live updates: auto-generate new events every few seconds using setInterval, animate alert feed
- Detection logic in frontend:
  - Rule-based: >5 failed logins from same IP in 60s = alert
  - Anomaly: transfer >500MB = large data transfer alert
  - Unusual location: login from flagged countries
- Alert notification: in-app toast notifications for new critical alerts
- Footer: ONLINE status, last sync timestamp, version
