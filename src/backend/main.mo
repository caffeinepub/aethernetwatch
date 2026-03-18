import List "mo:core/List";
import Text "mo:core/Text";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Array "mo:core/Array";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Initialize the access control system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User profile type
  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  // User profile management functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Network monitoring types
  type NetworkEvent = {
    id : Nat;
    timestamp : Int;
    sourceIP : Text;
    destIP : Text;
    protocol : Text;
    bytes : Nat;
    country : Text;
    eventType : Text;
  };

  type Alert = {
    id : Nat;
    timestamp : Int;
    alertType : Text;
    severity : Text;
    sourceIP : Text;
    details : Text;
    acknowledged : Bool;
  };

  type DetectionRule = {
    id : Nat;
    name : Text;
    category : Text;
    enabled : Bool;
    triggerCount : Nat;
  };

  type SystemStats = {
    totalEvents : Nat;
    activeAlerts : Nat;
    blockedIPs : Nat;
    threatsDetected : Nat;
  };

  var nextEventId = 1;
  var nextAlertId = 1;

  let events = Map.empty<Nat, NetworkEvent>();
  let alerts = Map.empty<Nat, Alert>();
  let detectionRules = Map.empty<Nat, DetectionRule>();

  // Pre-populate detection rules
  detectionRules.add(
    1,
    {
      id = 1;
      name = "Multiple Failed Logins";
      category = "rule_based";
      enabled = true;
      triggerCount = 0;
    },
  );
  detectionRules.add(
    2,
    {
      id = 2;
      name = "Large Data Transfer";
      category = "rule_based";
      enabled = true;
      triggerCount = 0;
    },
  );
  detectionRules.add(
    3,
    {
      id = 3;
      name = "Unusual Login Location";
      category = "anomaly";
      enabled = true;
      triggerCount = 0;
    },
  );
  detectionRules.add(
    4,
    {
      id = 4;
      name = "Port Scan Detection";
      category = "rule_based";
      enabled = true;
      triggerCount = 0;
    },
  );
  detectionRules.add(
    5,
    {
      id = 5;
      name = "Behavioral Anomaly";
      category = "ml";
      enabled = true;
      triggerCount = 0;
    },
  );

  // Admin-only: Adding network events (could inject false data)
  public shared ({ caller }) func addNetworkEvent(sourceIP : Text, destIP : Text, protocol : Text, bytes : Nat, country : Text, eventType : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add network events");
    };

    let eventId = nextEventId;
    nextEventId += 1;

    let event : NetworkEvent = {
      id = eventId;
      timestamp = 0;
      sourceIP;
      destIP;
      protocol;
      bytes;
      country;
      eventType;
    };

    events.add(eventId, event);
    eventId;
  };

  // User-level: Viewing recent events
  public query ({ caller }) func getRecentEvents(limit : Nat) : async [NetworkEvent] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view network events");
    };

    let allEvents = events.values().toArray();
    let slicedEvents = if (allEvents.size() > limit) {
      allEvents.sliceToArray(0, limit);
    } else {
      allEvents;
    };
    slicedEvents;
  };

  // User-level: Viewing alerts
  public query ({ caller }) func getAlerts(onlyActive : Bool) : async [Alert] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view alerts");
    };

    var filteredAlerts = alerts.values().toList<Alert>();
    if (onlyActive) {
      filteredAlerts := filteredAlerts.filter(func(alert) { not alert.acknowledged });
    };
    filteredAlerts.toArray();
  };

  // Admin-only: Acknowledging security alerts
  public shared ({ caller }) func acknowledgeAlert(alertId : Nat) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can acknowledge alerts");
    };

    switch (alerts.get(alertId)) {
      case (null) { Runtime.trap("Alert with id " # alertId.toText() # " does not exist") };
      case (?alert) {
        let updatedAlert = { alert with acknowledged = true };
        alerts.add(alertId, updatedAlert);
        true;
      };
    };
  };

  // User-level: Viewing detection rules
  public query ({ caller }) func getDetectionRules() : async [DetectionRule] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view detection rules");
    };

    detectionRules.values().toArray();
  };

  // Admin-only: Toggling security rules
  public shared ({ caller }) func toggleDetectionRule(ruleId : Nat) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can toggle detection rules");
    };

    switch (detectionRules.get(ruleId)) {
      case (null) {
        Runtime.trap("Detection rule with id " # ruleId.toText() # " does not exist");
      };
      case (?rule) {
        let updatedRule = {
          rule with enabled = not rule.enabled;
        };
        detectionRules.add(ruleId, updatedRule);
        updatedRule.enabled;
      };
    };
  };

  // User-level: Viewing system statistics
  public query ({ caller }) func getSystemStats() : async SystemStats {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view system stats");
    };

    let totalEvents = events.size();
    let activeAlerts = alerts.values().toList<Alert>().filter(func(alert) { not alert.acknowledged }).size();
    let stats : SystemStats = {
      totalEvents;
      activeAlerts;
      blockedIPs = 0;
      threatsDetected = 0;
    };
    stats;
  };

  // Admin-only: Creating security alerts
  public shared ({ caller }) func addAlert(alertType : Text, severity : Text, sourceIP : Text, details : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add alerts");
    };

    let alertId = nextAlertId;
    nextAlertId += 1;

    let alert : Alert = {
      id = alertId;
      timestamp = 0;
      alertType;
      severity;
      sourceIP;
      details;
      acknowledged = false;
    };

    alerts.add(alertId, alert);
    alertId;
  };
};
