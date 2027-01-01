import { Text, View } from "react-native";
import { ProfileRow } from "./CommonComponents";

export default function AccountPreferencesScreen({
  session,
  styles,
  onAction,
}) {
  return (
    <View style={styles.profileScreen}>
      <View style={styles.profileGroups}>
        <View style={styles.profileGroup}>
          <Text style={styles.profileGroupTitle}>Account</Text>
          <ProfileRow
            icon="card-outline"
            label="Subscription"
            onPress={() => onAction("subscription")}
            styles={styles}
          />
          <ProfileRow
            icon="analytics-outline"
            label="Analytics"
            onPress={() => onAction("analytics")}
            styles={styles}
          />
          <ProfileRow
            icon="notifications-outline"
            label="Notifications"
            onPress={() => onAction("notifications")}
            styles={styles}
          />
          <ProfileRow
            icon="shield-checkmark-outline"
            label="Privacy and security"
            styles={styles}
          />
          <ProfileRow
            icon={session ? "log-out-outline" : "log-in-outline"}
            label={session ? "Log Out" : "Log In"}
            onPress={() => onAction(session ? "logout" : "login")}
            styles={styles}
          />
          {session ? (
            <ProfileRow
              icon="trash-outline"
              label="Delete Account"
              onPress={() => onAction("delete")}
              styles={styles}
            />
          ) : null}
        </View>
        <View style={styles.profileGroup}>
          <Text style={styles.profileGroupTitle}>Preferences</Text>
          <ProfileRow
            icon="megaphone-outline"
            label="Ad Preferences"
            onPress={() => onAction("ad-preferences")}
            styles={styles}
          />
          <ProfileRow
            icon="link-outline"
            label="Connections"
            styles={styles}
          />
          <ProfileRow
            icon="people-outline"
            label="Affiliates"
            styles={styles}
          />
        </View>
      </View>
    </View>
  );
}
