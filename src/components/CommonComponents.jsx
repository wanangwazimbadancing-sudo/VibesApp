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

export function BottomNavigationTab({ tab, isActive, onPress, styles, brandColor }) {
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: isActive }}
      onPress={onPress}
      style={styles.tabButton}
    >
      <Ionicons
        name={isActive && tab.activeIcon ? tab.activeIcon : tab.icon}
        size={24}
        color={isActive ? brandColor : "#71717a"}
      />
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
        <Ionicons name={icon} size={18} color="#3f3a35" />
      </View>
      <Text style={styles.profileRowLabel}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color="#57534e" />
    </Pressable>
  );
}
