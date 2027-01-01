import { useEffect, useState } from "react";
import {
  Alert,
  BackHandler,
  Image,
  Pressable,
  Share,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useVideoPlayer, VideoView } from "expo-video";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

function formatTime(seconds) {
  const safeSeconds = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
  const minutes = Math.floor(safeSeconds / 60);
  const remainingSeconds = Math.floor(safeSeconds % 60);
  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

export default function HomePostDetailScreen({ post, onClose }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isVideo = post.media_type === "video" && Boolean(post.video_url);
  const player = useVideoPlayer(isVideo ? post.video_url : null, (videoPlayer) => {
    videoPlayer.loop = true;
    videoPlayer.muted = false;
  });
  const creatorName =
    post.owner?.display_name || post.owner?.username || "Vibes member";
  const [isLiked, setIsLiked] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [progressWidth, setProgressWidth] = useState(0);
  const [playbackError, setPlaybackError] = useState("");
  const product = Array.isArray(post.products)
    ? post.products[0]
    : post.products;
  const images = [
    ...new Set([post.video_url, ...(post.image_urls || [])].filter(Boolean)),
  ];
  const likeCount = (post.likeCount || 0) + (isLiked ? 1 : 0);

  useEffect(() => {
    if (!isVideo) return undefined;

    const playingSubscription = player.addListener(
      "playingChange",
      ({ isPlaying }) => setIsPaused(!isPlaying),
    );
    const timeSubscription = player.addListener("timeUpdate", (event) => {
      setCurrentTime(event.currentTime);
      setDuration(player.duration || 0);
    });
    const sourceSubscription = player.addListener("sourceLoad", (event) => {
      setDuration(event.duration);
    });
    const statusSubscription = player.addListener("statusChange", (event) => {
      if (event.status === "error") {
        const message = event.error?.message || "Video playback failed.";
        console.error("Home post video playback failed:", message);
        setPlaybackError(message);
      } else if (event.status === "readyToPlay") {
        setPlaybackError("");
      }
    });
    player.timeUpdateEventInterval = 0.25;
    player.play();
    return () => {
      player.pause();
      playingSubscription.remove();
      timeSubscription.remove();
      sourceSubscription.remove();
      statusSubscription.remove();
    };
  }, [isVideo, player]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        onClose();
        return true;
      },
    );

    return () => subscription.remove();
  }, [onClose]);

  const seekTo = (locationX) => {
    if (progressWidth && duration) {
      const progress = Math.max(0, Math.min(1, locationX / progressWidth));
      player.currentTime = progress * duration;
      setCurrentTime(progress * duration);
    }
  };

  const togglePlayback = () => {
    if (player.playing) player.pause();
    else player.play();
  };

  return (
    <SafeAreaView style={styles.screen} edges={[]}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      <View style={styles.viewer}>
        <View style={styles.mediaFrame}>
          {post.media_type === "video" ? (
            isVideo ? (
              <>
                <VideoView
                  player={player}
                  style={StyleSheet.absoluteFill}
                  contentFit="cover"
                  surfaceType="textureView"
                  nativeControls={false}
                />
              </>
            ) : (
              <Text style={styles.message}>Video is unavailable.</Text>
            )
          ) : images.length ? (
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={({ nativeEvent }) =>
                setImageIndex(Math.round(nativeEvent.contentOffset.x / width))
              }
            >
              {images.map((uri) => (
                <Image
                  key={uri}
                  source={{ uri }}
                  style={{ width, height }}
                  resizeMode="cover"
                />
              ))}
            </ScrollView>
          ) : (
            <Text style={styles.message}>Image is unavailable.</Text>
          )}
        </View>
        {isVideo ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isPaused ? "Play video" : "Pause video"}
            onPress={togglePlayback}
            style={StyleSheet.absoluteFill}
          />
        ) : null}
        {isPaused && isVideo ? (
          <View style={styles.videoPausedIndicator} pointerEvents="none">
            <Ionicons name="play" size={54} color="#ffffff" />
          </View>
        ) : null}
        {playbackError ? (
          <View style={styles.videoError} pointerEvents="none">
            <Text style={styles.videoErrorText}>
              This video could not be played.
            </Text>
          </View>
        ) : null}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close post"
          onPress={onClose}
          style={[styles.closeButton, { top: insets.top + 8 }]}
        >
          <Ionicons name="arrow-back" size={23} color="#ffffff" />
        </Pressable>
        {isVideo ? (
          <View
            style={[
              styles.videoControls,
              {
                right: Math.max(16, width * 0.04),
                bottom: insets.bottom + Math.max(48, height * 0.075),
                left: Math.max(16, width * 0.04),
              },
            ]}
            pointerEvents="box-none"
          >
            <View style={styles.videoControlLabels}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={isMuted ? "Unmute video" : "Mute video"}
                onPress={() => {
                  player.muted = !isMuted;
                  setIsMuted(!isMuted);
                }}
              >
                <Ionicons
                  name={isMuted ? "volume-mute" : "volume-high"}
                  size={20}
                  color="#ffffff"
                />
              </Pressable>
              <Text style={styles.videoTime}>
                {formatTime(currentTime)} / {formatTime(duration)}
              </Text>
            </View>
            <Pressable
              accessibilityRole="adjustable"
              accessibilityLabel="Video progress"
              onLayout={({ nativeEvent }) =>
                setProgressWidth(nativeEvent.layout.width)
              }
              onPress={({ nativeEvent }) => seekTo(nativeEvent.locationX)}
              style={styles.progressTrack}
            >
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${duration ? (currentTime / duration) * 100 : 0}%`,
                  },
                ]}
              />
            </Pressable>
          </View>
        ) : null}
        {product ? (
          <View style={[styles.productBadge, { top: insets.top + 8 }]}>
            {product.image_url || post.cover_url || post.image_urls?.[0] ? (
              <Image
                source={{
                  uri:
                    product.image_url ||
                    post.cover_url ||
                    post.image_urls[0],
                }}
                style={styles.productImage}
              />
            ) : null}
            <View style={styles.productCopy}>
              <Text numberOfLines={1} style={styles.productTitle}>
                {product.title}
              </Text>
              <Text numberOfLines={1} style={styles.productPrice}>
                K {Number(product.price || 0).toLocaleString()} · Shop
              </Text>
            </View>
          </View>
        ) : null}
        <View
          style={[
            styles.actionRail,
            {
              right: Math.max(14, width * 0.035),
              bottom: insets.bottom + Math.max(110, height * 0.2),
            },
          ]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Send a gift"
            onPress={() =>
              Alert.alert("Gifts", "Gifts are not available for posts yet.")
            }
            style={[styles.actionButton, styles.giftButton]}
          >
            <Ionicons name="gift" size={24} color="#ffffff" />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isLiked ? "Unlike post" : "Like post"}
            accessibilityState={{ selected: isLiked }}
            onPress={() => setIsLiked((current) => !current)}
            style={styles.actionButton}
          >
            <Ionicons
              name={isLiked ? "heart" : "heart-outline"}
              size={27}
              color={isLiked ? "#ef233c" : "#ffffff"}
            />
            <Text style={styles.actionCount}>{likeCount}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="View comments"
            onPress={() =>
              Alert.alert("Comments", "Comments are not available yet.")
            }
            style={styles.actionButton}
          >
            <Ionicons
              name="chatbubble-outline"
              size={26}
              color="#ffffff"
            />
            <Text style={styles.actionCount}>{post.comment_count || 0}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Share post"
            onPress={() =>
              Share.share({
                message: post.caption || `Post by ${creatorName}`,
                url: post.video_url,
              })
            }
            style={styles.actionButton}
          >
            <Ionicons name="share-outline" size={26} color="#ffffff" />
            <Text style={styles.actionCount}>0</Text>
          </Pressable>
        </View>
        <View
          style={[
            styles.postDetails,
            {
              right: Math.max(56, width * 0.16),
              bottom: insets.bottom + 10,
              left: Math.max(12, width * 0.04),
            },
          ]}
        >
          <View style={styles.creatorRow}>
            {post.owner?.avatar_url ? (
              <Image
                source={{ uri: post.owner.avatar_url }}
                style={styles.avatar}
              />
            ) : (
              <View style={styles.avatarFallback}>
                <Text style={styles.avatarInitial}>
                  {creatorName[0]?.toUpperCase() || "V"}
                </Text>
              </View>
            )}
            <View style={styles.captionCopy}>
              {post.caption ? (
                <Text style={styles.caption}>{post.caption}</Text>
              ) : null}
              <Text style={styles.creatorName}>
                @{post.owner?.username || creatorName.replace(/\s+/g, "").toLowerCase()}
              </Text>
            </View>
            {post.ai_generated ? (
              <View style={styles.aiBadge}>
                <Text style={styles.aiBadgeText}>AI</Text>
              </View>
            ) : null}
          </View>
          {images.length > 1 && post.media_type !== "video" ? (
            <View style={styles.imageIndicators}>
              {images.map((uri, index) => (
                <View
                  key={uri}
                  style={[
                    styles.imageIndicator,
                    imageIndex === index && styles.imageIndicatorActive,
                  ]}
                />
              ))}
            </View>
          ) : null}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#000000",
  },
  viewer: {
    flex: 1,
  },
  closeButton: {
    position: "absolute",
    top: 18,
    right: 12,
    zIndex: 2,
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  mediaFrame: {
    ...StyleSheet.absoluteFillObject,
    overflow: "hidden",
    backgroundColor: "#09090b",
  },
  productBadge: {
    position: "absolute",
    top: 18,
    left: 12,
    zIndex: 2,
    maxWidth: "72%",
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    padding: 8,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.92)",
  },
  productImage: {
    width: 40,
    height: 40,
    borderRadius: 8,
  },
  productCopy: {
    flex: 1,
  },
  productTitle: {
    color: "#27272a",
    fontSize: 13,
    fontWeight: "600",
  },
  productPrice: {
    marginTop: 2,
    color: "#3f3f46",
    fontSize: 12,
  },
  actionRail: {
    position: "absolute",
    right: 14,
    bottom: 154,
    alignItems: "center",
    gap: 4,
  },
  actionButton: {
    minWidth: 42,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  giftButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#000000",
  },
  actionCount: {
    marginTop: 0,
    color: "#ffffff",
    fontSize: 10,
    fontWeight: "600",
  },
  postDetails: {
    position: "absolute",
    right: 68,
    bottom: 10,
    left: 16,
  },
  creatorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
  },
  avatarFallback: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 19,
    backgroundColor: "#3f3f46",
  },
  avatarInitial: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "700",
  },
  captionCopy: {
    flex: 1,
  },
  aiBadge: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 10,
    backgroundColor: "#eab308",
  },
  aiBadgeText: {
    color: "#18181b",
    fontSize: 10,
    fontWeight: "700",
  },
  creatorName: {
    color: "#ffffff",
    fontSize: 13,
  },
  caption: {
    marginBottom: 3,
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "600",
  },
  message: {
    padding: 24,
    color: "#a1a1aa",
    textAlign: "center",
  },
  imageIndicators: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 5,
    marginTop: 10,
  },
  imageIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.4)",
  },
  imageIndicatorActive: {
    backgroundColor: "#ffffff",
  },
  videoPausedIndicator: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  videoError: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  videoErrorText: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    overflow: "hidden",
    color: "#ffffff",
    backgroundColor: "rgba(0,0,0,0.75)",
    textAlign: "center",
  },
  videoControls: {
    position: "absolute",
    gap: 12,
    zIndex: 5,
  },
  videoControlLabels: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  videoTime: {
    color: "#ffffff",
    fontSize: 12,
    textShadowColor: "#000000",
    textShadowRadius: 3,
  },
  progressTrack: {
    height: 5,
    overflow: "hidden",
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.55)",
  },
  progressFill: {
    height: "100%",
    borderRadius: 2,
    backgroundColor: "#ffffff",
  },
});
