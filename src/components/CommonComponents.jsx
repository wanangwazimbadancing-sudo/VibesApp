import { useEffect } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useVideoPlayer, VideoView } from "expo-video";
import { Pressable, Text, View } from "react-native";

export function SectionTitle({ children, action, styles }) {
  return (
    <View style={styles.sectionHeading}>
      <Text style={styles.sectionTitle}>{children}</Text>
      {action}
    </View>
  );
}

export function LoopingVideo({ source, style }) {
  const player = useVideoPlayer(source, (videoPlayer) => {
    videoPlayer.loop = true;
    videoPlayer.muted = true;
  });

  useEffect(() => {
    player.play();
    return () => player.pause();
  }, [player]);

  return (
    <VideoView
      player={player}
      style={style}
      contentFit="cover"
      nativeControls={false}
      pointerEvents="none"
    />
  );
}

export function BottomNavigationTab({
  tab,
  isActive,
  onPress,
  styles,
  brandColor,
  hasUnreadMessages = false,
}) {
  const showUnreadDot = tab.label === "Chat" && hasUnreadMessages;

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: isActive }}
      accessibilityLabel={showUnreadDot ? "Chat, unread messages" : tab.label}
      onPress={onPress}
      style={styles.tabButton}
    >
      <View style={{ position: "relative" }}>
        <Ionicons
          name={isActive && tab.activeIcon ? tab.activeIcon : tab.icon}
          size={24}
          color={isActive ? brandColor : "#a1a1aa"}
        />
        {showUnreadDot ? (
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              top: 0,
              right: -2,
              width: 9,
              height: 9,
              borderWidth: 1,
              borderColor: "#000000",
              borderRadius: 5,
              backgroundColor: "#22c55e",
            }}
          />
        ) : null}
      </View>
      <Text style={[styles.tabLabel, isActive && styles.activeTabLabel]}>
        {tab.label}
      </Text>
    </Pressable>
  );
}

export function ProfileRow({ icon, label, onPress, styles }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={styles.profileRow}
    >
      <View style={styles.profileRowIcon}>
        <Ionicons name={icon} size={18} color="#d4d4d8" />
      </View>
      <Text style={styles.profileRowLabel}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color="#a1a1aa" />
    </Pressable>
  );
}
