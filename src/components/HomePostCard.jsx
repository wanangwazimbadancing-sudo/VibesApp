import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import VideoCoverImage from "./VideoCoverImage";

export default function HomePostCard({
  post,
  width,
  likeCount,
  isFavorite,
  onToggleFavorite,
  onPress,
  onDelete,
  onOpenProfile,
  onOpenProfileModal,
}) {
  const imageUrl =
    post.media_type === "image"
      ? post.video_url || post.image_urls?.[0]
      : null;
  const videoCoverUrl = post.cover_url || post.image_urls?.[0];
  const creatorName =
    post.owner?.display_name || post.owner?.username || "Vibes member";
  const openProfile = () => {
    if (post.owner?.id) onOpenProfile?.(post.owner.id);
  };
  const avatar = post.owner?.avatar_url ? (
    <Image source={{ uri: post.owner.avatar_url }} style={styles.avatar} />
  ) : (
    <View style={styles.avatarFallback}>
      <Text style={styles.avatarInitial}>
        {creatorName[0]?.toUpperCase() || "V"}
      </Text>
    </View>
  );

  return (
    <View style={{ width }}>
      <View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Open ${post.caption || "post"} by ${creatorName}`}
          onPress={onPress}
        >
          <View style={styles.media}>
            {post.media_type === "video" ? (
              <VideoCoverImage
                videoUrl={post.video_url}
                coverUrl={videoCoverUrl}
                style={StyleSheet.absoluteFill}
              />
            ) : imageUrl ? (
              <Image
                source={{ uri: imageUrl }}
                style={StyleSheet.absoluteFill}
                resizeMode="cover"
              />
            ) : null}
            {typeof likeCount === "number" ? (
              <View style={styles.likeCount}>
                <Ionicons name="heart" size={13} color="#ffffff" />
                <Text style={styles.likeCountText}>{likeCount}</Text>
              </View>
            ) : null}
          </View>
        </Pressable>
        {onToggleFavorite ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${isFavorite ? "Remove from" : "Add to"} favorites: ${post.caption || "post"}`}
            accessibilityState={{ selected: Boolean(isFavorite) }}
            onPress={onToggleFavorite}
            style={styles.favoriteButton}
          >
            <Ionicons
              name={isFavorite ? "heart" : "heart-outline"}
              size={19}
              color={isFavorite ? "#e11d48" : "#f5f5f5"}
            />
          </Pressable>
        ) : null}
        {onDelete ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Delete ${post.caption || "post"}`}
            onPress={onDelete}
            style={styles.deleteButton}
          >
            <Ionicons name="trash-outline" size={18} color="#f5f5f5" />
          </Pressable>
        ) : null}
      </View>
      <View style={styles.creatorRow}>
        {post.owner?.id && (onOpenProfileModal || onOpenProfile) ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Open ${creatorName}'s profile preview`}
          accessibilityHint="Opens profile details in a modal"
          onPress={() =>
            (onOpenProfileModal || onOpenProfile)(post.owner.id)
          }
          style={styles.avatarButton}
        >
          {avatar}
        </Pressable>
        ) : avatar}
        <View style={styles.copy}>
          <Text numberOfLines={1} style={styles.caption}>
            {post.caption || post.category || "Untitled post"}
          </Text>
          {post.owner?.id && onOpenProfile ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`View ${creatorName}'s full profile`}
              onPress={openProfile}
            >
              <Text numberOfLines={1} style={styles.creatorName}>
                {creatorName}
              </Text>
            </Pressable>
          ) : (
            <Text numberOfLines={1} style={styles.creatorName}>
              {creatorName}
            </Text>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  media: {
    aspectRatio: 0.75,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: "#18181b",
  },
  favoriteButton: {
    position: "absolute",
    top: 8,
    right: 8,
    zIndex: 1,
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 17,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
  },
  deleteButton: {
    position: "absolute",
    right: 8,
    bottom: 8,
    zIndex: 1,
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    backgroundColor: "rgba(0, 0, 0, 0.72)",
  },
  likeCount: {
    position: "absolute",
    left: 8,
    bottom: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
  },
  likeCountText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "600",
  },
  creatorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 8,
    marginBottom: 16,
  },
  avatarButton: {
    borderRadius: 16,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  avatarFallback: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: "#3f3f46",
  },
  avatarInitial: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "700",
  },
  copy: {
    flex: 1,
  },
  caption: {
    color: "#f4f4f5",
    fontSize: 13,
    fontWeight: "600",
  },
  creatorName: {
    marginTop: 2,
    color: "#a1a1aa",
    fontSize: 12,
  },
});
