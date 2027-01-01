import { Ionicons } from "@expo/vector-icons";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import CreatorCardActions from "./CreatorCardActions";
import { LoopingVideo } from "./CommonComponents";

export default function LiveCard({
  trade,
  cardWidth,
  isLive = false,
  showCreatorActions = false,
  isActive,
  isFavorite,
  isFollowing = false,
  isSubscribed = false,
  onPress,
  onToggleFollow,
  onSubscribe,
  onToggleFavorite,
  styles,
}) {
  return (
    <>
      <View style={[styles.liveCard, { width: cardWidth }]}>
        <View style={styles.liveImage}>
          {trade.thumbnail ? (
            <Image
              source={
                typeof trade.thumbnail === "string"
                  ? { uri: trade.thumbnail }
                  : trade.thumbnail
              }
              style={StyleSheet.absoluteFill}
              resizeMode="cover"
            />
          ) : null}
          {isActive ? (
            <LoopingVideo source={trade.video} style={StyleSheet.absoluteFill} />
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              trade.isProfilePost
                ? `Watch ${trade.title}`
                : `Watch ${trade.host}'s live video and comments`
            }
            onPress={onPress}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.imageShade} pointerEvents="none" />
          {isLive ? (
            <Text
              style={[styles.liveBadge, styles.liveCardBadge]}
              pointerEvents="none"
            >
              LIVE
            </Text>
          ) : null}
          <View style={styles.livePlayIndicator} pointerEvents="none">
            <View style={styles.livePlayCircle}>
              <Ionicons name="play" size={22} color="#ffffff" />
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${isFavorite ? "Remove from" : "Add to"} favorites: ${trade.title}`}
            accessibilityState={{ selected: isFavorite }}
            onPress={onToggleFavorite}
            style={styles.homeProductFavoriteButton}
          >
            <Ionicons
              name={isFavorite ? "heart" : "heart-outline"}
              size={19}
              color={isFavorite ? "#e11d48" : "#f5f5f5"}
            />
          </Pressable>
        </View>
        <View style={styles.liveDetails}>
          <View style={styles.liveCopy}>
            <Text numberOfLines={2} style={styles.liveStreamTitle}>
              {trade.title}
            </Text>
            <Text numberOfLines={1} style={styles.liveTitle}>
              {trade.host} - {trade.language}
            </Text>
          </View>
          {showCreatorActions ? (
            <CreatorCardActions
              creatorName={trade.host}
              isFollowing={isFollowing}
              isSubscribed={isSubscribed}
              onToggleFollow={onToggleFollow}
              onSubscribe={onSubscribe}
              styles={styles}
            />
          ) : null}
        </View>
      </View>
    </>
  );
}
