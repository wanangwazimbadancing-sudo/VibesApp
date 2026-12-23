import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { creatorSubscriptionTiers } from "../data";
import { LoopingVideo } from "./CommonComponents";
import CreatorSubscriptionModal from "./CreatorSubscriptionModal";

export default function LiveCard({ trade, isActive, onPress, styles }) {
  const [isFollowing, setIsFollowing] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [selectedSubscriptionTier, setSelectedSubscriptionTier] = useState(
    creatorSubscriptionTiers[0].id,
  );
  const [isCreatorSubscriptionModalVisible, setIsCreatorSubscriptionModalVisible] =
    useState(false);
  const initials = trade.host
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <View style={styles.liveCard}>
      <View style={styles.liveImage}>
        <Image
          source={trade.thumbnail}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        />
        {isActive ? (
          <LoopingVideo source={trade.video} style={StyleSheet.absoluteFill} />
        ) : null}
        <View style={styles.imageShade} pointerEvents="none" />
        <Text
          style={[styles.liveBadge, styles.liveCardBadge]}
          pointerEvents="none"
        >
          LIVE
        </Text>
        <View style={styles.livePlayIndicator} pointerEvents="none">
          <View style={styles.livePlayCircle}>
            <Ionicons name="play" size={22} color="#ffffff" />
          </View>
        </View>
        <View style={styles.viewerBadge} pointerEvents="none">
          <Ionicons name="eye-outline" size={14} color="#ffffff" />
          <Text style={styles.viewerText}>
            {trade.viewers.toLocaleString()} viewers
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Watch ${trade.host}'s live video and comments`}
          onPress={onPress}
          style={StyleSheet.absoluteFill}
        />
      </View>
      <View style={styles.liveDetails}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Watch ${trade.host}'s live video and comments`}
          onPress={onPress}
        >
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
        </Pressable>
        <View style={styles.liveCopy}>
          <Text numberOfLines={2} style={styles.liveStreamTitle}>
            {trade.title}
          </Text>
          <View style={styles.liveHostRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Watch ${trade.host}'s live video and comments`}
              onPress={onPress}
              style={styles.liveHostButton}
            >
              <Text numberOfLines={1} style={styles.liveTitle}>
                {trade.host}
              </Text>
            </Pressable>
            <View style={styles.liveActions}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: isFollowing }}
                onPress={() => setIsFollowing((current) => !current)}
                style={styles.liveActionButton}
              >
                <Ionicons name="person-add-outline" size={12} color="#f5f5f5" />
                <Text style={styles.liveActionText}>
                  {isFollowing ? "Following" : "Follow"}
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: isSubscribed }}
                onPress={() => setIsCreatorSubscriptionModalVisible(true)}
                style={[styles.liveActionButton, styles.subscribeButton]}
              >
                <Ionicons
                  name="notifications-outline"
                  size={12}
                  color="#000000"
                />
                <Text
                  style={[styles.liveActionText, styles.subscribeButtonText]}
                >
                  {isSubscribed ? "Subscribed" : "Subscribe"}
                </Text>
              </Pressable>
            </View>
          </View>
          <View style={styles.chipRow}>
            <Text style={styles.chip}>Live trade</Text>
            <Text style={styles.chip}>{trade.language}</Text>
          </View>
        </View>
      </View>
      <CreatorSubscriptionModal
        visible={isCreatorSubscriptionModalVisible}
        hostName={trade.host}
        isSubscribed={isSubscribed}
        selectedTierId={selectedSubscriptionTier}
        onClose={() => setIsCreatorSubscriptionModalVisible(false)}
        onSelectTier={setSelectedSubscriptionTier}
        onConfirm={() => {
          setIsSubscribed(true);
          setIsCreatorSubscriptionModalVisible(false);
        }}
        styles={styles}
      />
    </View>
  );
}
