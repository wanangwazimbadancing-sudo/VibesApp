import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useVideoPlayer, VideoView } from "expo-video";
import CreatorSubscriptionModal from "./CreatorSubscriptionModal";
import CreatorCardActions from "./CreatorCardActions";
import { supabase } from "../lib/supabase";
import {ActivityIndicator,Alert,Animated,BackHandler,Image,Keyboard,KeyboardAvoidingView,Modal,PanResponder,Pressable,Platform,ScrollView,Share,StatusBar,StyleSheet,Text,TextInput,View,useWindowDimensions,} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const commentEmojis = [
  "😀", "😃", "😄", "😁", "😆", "😅", "😂", "🤣",
  "🥹", "😊", "😍", "🥰", "😘", "😎", "🤔", "😢",
  "😭", "😡", "🙌", "👏", "🙏", "👍", "👎", "👌",
  "✌️", "🤝", "💪", "👋", "❤️", "🧡", "💛", "💚",
  "💙", "💜", "🖤", "💔", "🔥", "🎉", "✨", "💯",
];

export default function LiveTradeScreen({
  trade,
  product,
  onClose,
  onPurchase,
  onNavigateTrade,
  insets,
  styles,
  post,
  isAuthenticated = false,
  onRequestLogin,
  currentUserId,
  onMessage,
}) {
  const hasVideo = !post || post.media_type === "video";
  const creatorId =
    post?.owner?.id || post?.owner_id || trade.ownerId || trade.owner_id;
  const [comments, setComments] = useState(() =>
    post
      ? post.comments || []
      : [
          {
            id: "1",
            author: "Vibes Creator",
            message: `Welcome to ${trade.host}'s live trade!`,
          },
          {
            id: "2",
            author: "Mia",
            message: "Love this, can you show us more details?",
          },
          {
            id: "3",
            author: "Jordan",
            message: "Where can I find this in the store?",
          },
        ],
  );
  const [commentText, setCommentText] = useState("");
  const [isCommentModalVisible, setIsCommentModalVisible] = useState(false);
  const [isCommentEmojiPickerVisible, setIsCommentEmojiPickerVisible] =
    useState(false);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoLoading, setIsVideoLoading] = useState(hasVideo);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [timelineWidth, setTimelineWidth] = useState(0);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(post?.likeCount || 0);
  const [commentCount, setCommentCount] = useState(post?.comment_count || 0);
  const [shareCount, setShareCount] = useState(post?.share_count || 0);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isSubscriptionModalVisible, setIsSubscriptionModalVisible] =
    useState(false);
  const commentsScrollRef = useRef(null);
  const likeRequestRef = useRef(false);
  const commentSheetTranslateY = useRef(new Animated.Value(0)).current;
  const videoSource =
    typeof trade.video === "string"
      ? { uri: trade.video, useCaching: true }
      : trade.video;
  const player = useVideoPlayer(videoSource, (videoPlayer) => {
    videoPlayer.loop = true;
    videoPlayer.muted = false;
  });
  const { width, height } = useWindowDimensions();
  const postImages = post?.media_type === "image"
    ? [...new Set([...(post.image_urls || []), post.video_url].filter(Boolean))]
    : [];
  const isPost = Boolean(post);
  const isProductPost = Boolean(post && product);

  const closeCommentSheet = useCallback(() => {
    Animated.timing(commentSheetTranslateY, {
      toValue: height,
      duration: 200,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) setIsCommentModalVisible(false);
    });
  }, [commentSheetTranslateY, height]);

  const toggleCommentEmojiPicker = () => {
    const shouldShow = !isCommentEmojiPickerVisible;
    setIsCommentEmojiPickerVisible(shouldShow);
    if (shouldShow) Keyboard.dismiss();
  };

  const commentSheetPanResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_event, gestureState) =>
          gestureState.dy > 6 &&
          Math.abs(gestureState.dy) > Math.abs(gestureState.dx),
        onPanResponderMove: (_event, gestureState) => {
          commentSheetTranslateY.setValue(Math.max(0, gestureState.dy));
        },
        onPanResponderRelease: (_event, gestureState) => {
          if (gestureState.dy > 120 || gestureState.vy > 1.1) {
            closeCommentSheet();
            return;
          }

          Animated.spring(commentSheetTranslateY, {
            toValue: 0,
            damping: 24,
            stiffness: 180,
            useNativeDriver: true,
          }).start();
        },
        onPanResponderTerminationRequest: () => false,
      }),
    [closeCommentSheet, commentSheetTranslateY],
  );

  useEffect(() => {
    if (isCommentModalVisible) commentSheetTranslateY.setValue(0);
  }, [commentSheetTranslateY, isCommentModalVisible]);

  useEffect(() => {
    const showSubscription = Keyboard.addListener("keyboardDidShow", () =>
      setIsKeyboardVisible(true),
    );
    const hideSubscription = Keyboard.addListener("keyboardDidHide", () =>
      setIsKeyboardVisible(false),
    );

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  useEffect(() => {
    if (!post?.id) return undefined;
    let isActive = true;

    const loadPostCounts = async () => {
      const [likesResult, commentsResult, sharesResult] = await Promise.all([
        supabase
          .from("likes")
          .select("post_id", { count: "exact", head: true })
          .eq("post_id", post.id),
        supabase
          .from("comments")
          .select("id", { count: "exact", head: true })
          .eq("post_id", post.id),
        supabase
          .from("shares")
          .select("post_id", { count: "exact", head: true })
          .eq("post_id", post.id),
      ]);

      [
        ["likes", likesResult],
        ["comments", commentsResult],
        ["shares", sharesResult],
      ].forEach(([table, result]) => {
        if (result.error) {
          console.error(`Failed to load ${table} count:`, result.error);
        }
      });
      if (isActive) {
        if (!likesResult.error) setLikeCount(likesResult.count || 0);
        if (!commentsResult.error) setCommentCount(commentsResult.count || 0);
        if (!sharesResult.error) setShareCount(sharesResult.count || 0);
      }

      if (!currentUserId) {
        if (isActive) setIsLiked(false);
        return;
      }

      const { data: userLike, error: userLikeError } = await supabase
        .from("likes")
        .select("post_id")
        .eq("post_id", post.id)
        .eq("user_id", currentUserId)
        .maybeSingle();
      if (userLikeError) {
        console.error("Failed to load current user's post like:", userLikeError);
        return;
      }
      if (isActive) setIsLiked(Boolean(userLike));
    };

    loadPostCounts().catch((error) => {
      console.error("Failed to load post interaction counts:", error);
    });

    return () => {
      isActive = false;
    };
  }, [currentUserId, post?.id]);

  const toggleLike = async () => {
    if (!post) {
      setIsLiked((current) => !current);
      return;
    }
    if (!isAuthenticated) {
      onRequestLogin?.();
      return;
    }
    if (likeRequestRef.current) return;

    likeRequestRef.current = true;
    let previousLiked;
    try {
      const { data, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
      if (!data.user) {
        onRequestLogin?.();
        return;
      }

      previousLiked = isLiked;
      setIsLiked(!previousLiked);
      setLikeCount((current) =>
        Math.max(0, current + (previousLiked ? -1 : 1)),
      );

      const { error } = previousLiked
        ? await supabase
            .from("likes")
            .delete()
            .eq("post_id", post.id)
            .eq("user_id", data.user.id)
        : await supabase
            .from("likes")
            .insert({ post_id: post.id, user_id: data.user.id });
      if (error?.code === "23505" && !previousLiked) {
        const [
          { data: existingLike, error: existingLikeError },
          { count, error: countError },
        ] = await Promise.all([
          supabase
            .from("likes")
            .select("post_id")
            .eq("post_id", post.id)
            .eq("user_id", data.user.id)
            .maybeSingle(),
          supabase
            .from("likes")
            .select("post_id", { count: "exact", head: true })
            .eq("post_id", post.id),
        ]);
        if (existingLikeError) throw existingLikeError;
        if (countError) throw countError;
        if (existingLike) {
          setIsLiked(true);
          setLikeCount(count || 0);
          return;
        }
      }
      if (error) throw error;
    } catch (error) {
      if (previousLiked !== undefined) {
        setIsLiked(previousLiked);
        setLikeCount((current) =>
          Math.max(0, current + (previousLiked ? 1 : -1)),
        );
      }
      console.error("Failed to update post like:", error);
      Alert.alert("Like", error.message || "Could not update your like.");
    } finally {
      likeRequestRef.current = false;
    }
  };

  const sharePost = async () => {
    try {
      const result = await Share.share({
        message: `Watch ${trade.host}'s ${post ? "post" : "live trade"} on Vibes.`,
      });
      if (
        !post ||
        result.action !== Share.sharedAction ||
        !isAuthenticated
      ) {
        return;
      }

      const { data, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
      if (!data.user) return;

      const { error } = await supabase
        .from("shares")
        .insert({ post_id: post.id, user_id: data.user.id });
      if (error?.code === "23505") return;
      if (error) throw error;

      setShareCount((current) => current + 1);
    } catch (error) {
      console.error("Failed to share post:", error);
      Alert.alert("Share", error.message || "Could not share this post.");
    }
  };

  const togglePlayback = () => {
    if (isPaused) {
      player.play();
      setIsPaused(false);
    } else {
      player.pause();
      setIsPaused(true);
    }
  };

  useEffect(() => {
    if (!hasVideo) return undefined;
    setIsVideoLoading(player.status !== "readyToPlay");
    const statusSubscription = player.addListener("statusChange", (event) => {
      if (event.status === "error") {
        console.error("Video failed to load:", event.error);
      }
      setIsVideoLoading(
        event.status === "loading" || event.status === "idle",
      );
    });
    player.timeUpdateEventInterval = 0.25;
    const timeSubscription = player.addListener("timeUpdate", (event) => {
      setCurrentTime(event.currentTime);
      setDuration(player.duration || 0);
    });
    const sourceSubscription = player.addListener("sourceLoad", (event) => {
      setDuration(event.duration);
    });
    player.play();
    return () => {
      player.pause();
      statusSubscription.remove();
      timeSubscription.remove();
      sourceSubscription.remove();
    };
  }, [hasVideo, player]);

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

  const streamSwipeResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponderCapture: (_event, gestureState) =>
          Math.abs(gestureState.dy) > 18 &&
          Math.abs(gestureState.dy) > Math.abs(gestureState.dx),
        onPanResponderRelease: (_event, gestureState) => {
          if (gestureState.dy < -60 || gestureState.vy < -0.5) {
            onNavigateTrade(1);
          } else if (gestureState.dy > 60 || gestureState.vy > 0.5) {
            onNavigateTrade(-1);
          }
        },
      }),
    [onNavigateTrade],
  );

  const submitComment = async () => {
    const message = commentText.trim();
    if (!message) return;
    if (!isAuthenticated) {
      onRequestLogin?.();
      return;
    }

    if (post) {
      try {
        const { data, error: userError } = await supabase.auth.getUser();
        if (userError) throw userError;
        if (!data.user) {
          onRequestLogin?.();
          return;
        }

        const { error } = await supabase
          .from("comments")
          .insert({ post_id: post.id, user_id: data.user.id, body: message });
        if (error) throw error;
        setCommentCount((current) => current + 1);
      } catch (error) {
        console.error("Failed to add post comment:", error);
        Alert.alert("Comment", error.message || "Could not add your comment.");
        return;
      }
    }

    setComments((current) => [
      ...current,
      {
        id: String(Date.now()),
        author: "You",
        message,
      },
    ]);
    setCommentText("");
    setIsCommentEmojiPickerVisible(false);
  };

  const commentComposer = (
    <View style={commentModalStyles.composer}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Add emoji"
        accessibilityState={{
          expanded: isCommentEmojiPickerVisible,
          disabled: !isAuthenticated,
        }}
        disabled={!isAuthenticated}
        onPress={toggleCommentEmojiPicker}
        style={commentModalStyles.emojiButton}
      >
        <Ionicons name="happy-outline" size={21} color="#71717a" />
      </Pressable>
      {isAuthenticated ? (
        <TextInput
          accessibilityLabel="Add a comment"
          value={commentText}
          onChangeText={setCommentText}
          onFocus={() => setIsCommentEmojiPickerVisible(false)}
          onSubmitEditing={submitComment}
          placeholder="Say something..."
          placeholderTextColor="#71717a"
          returnKeyType="send"
          style={commentModalStyles.input}
        />
      ) : (
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            setIsCommentModalVisible(false);
            onRequestLogin?.();
          }}
          style={commentModalStyles.loginPrompt}
        >
          <Text style={commentModalStyles.loginPromptText}>
            Log in to comment
          </Text>
        </Pressable>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Send comment"
        onPress={submitComment}
        style={commentModalStyles.modalLikeButton}
      >
        <Ionicons name="paper-plane" size={21} color="#a1a1aa" />
      </Pressable>
    </View>
  );

  const seekTo = (locationX) => {
    if (!timelineWidth || !duration) return;
    const progress = Math.max(0, Math.min(1, locationX / timelineWidth));
    player.currentTime = progress * duration;
    setCurrentTime(progress * duration);
  };

  const formatTime = (seconds) => {
    const safeSeconds = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
    const minutes = Math.floor(safeSeconds / 60);
    const remainingSeconds = Math.floor(safeSeconds % 60);
    return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
  };

  return (
    <View style={styles.watchScreen} {...streamSwipeResponder.panHandlers}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent
      />
      {post?.media_type === "image" ? (
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          style={StyleSheet.absoluteFill}
          onMomentumScrollEnd={({ nativeEvent }) => {
            setCurrentImageIndex(
              Math.round(nativeEvent.contentOffset.x / width),
            );
          }}
        >
          {postImages.map((uri) => (
            <Image
              key={uri}
              source={{ uri }}
              style={{ width, height }}
              resizeMode="contain"
            />
          ))}
        </ScrollView>
      ) : (
        <>
          <VideoView
            player={player}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            nativeControls={false}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isPaused ? "Play live video" : "Pause live video"}
            onPress={togglePlayback}
            style={StyleSheet.absoluteFill}
          />
          {isVideoLoading ? (
            <View
              pointerEvents="none"
              style={styles.watchVideoLoading}
            >
              <ActivityIndicator size="large" color="#ffffff" />
            </View>
          ) : null}
          {isPaused ? (
            <View pointerEvents="none" style={styles.watchPausedIndicator}>
              <Ionicons name="play" size={28} color="#ffffff" />
            </View>
          ) : null}
        </>
      )}
      <SafeAreaView
        style={styles.watchSafeArea}
        edges={["top", "bottom"]}
        pointerEvents="box-none"
      >
        {isProductPost ? (
          <>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`View ${product.title}, K ${Number(product.price || 0).toLocaleString()}`}
              onPress={() => onPurchase(product)}
              style={styles.watchPostProductBadge}
            >
              {product.image ? (
                <Image
                  source={product.image}
                  style={styles.watchPostProductImage}
                  resizeMode="cover"
                />
              ) : null}
              <View style={styles.watchPostProductCopy}>
                <Text numberOfLines={1} style={styles.watchPostProductTitle}>
                  {product.title}
                </Text>
                <Text style={styles.watchPostProductPrice}>
                  K {Number(product.price || 0).toLocaleString()} · Shop
                </Text>
              </View>
            </Pressable>
          </>
        ) : null}
        {postImages.length > 1 ? (
          <View
            accessibilityLabel={`Image ${currentImageIndex + 1} of ${postImages.length}`}
            style={styles.watchPostImagePagination}
            pointerEvents="none"
          >
            {postImages.map((uri, index) => (
              <View
                key={`${uri}-${index}`}
                style={[
                  styles.watchPostImageDot,
                  index === currentImageIndex &&
                    styles.watchPostImageDotActive,
                ]}
              />
            ))}
          </View>
        ) : null}
        {!post ? (
          <View style={styles.watchTopBar} pointerEvents="box-none">
            <View style={styles.watchHostInfo}>
              <View
                accessibilityLabel={`${trade.host}'s profile`}
                style={styles.watchAvatar}
              >
                <Text style={styles.watchAvatarText}>
                  {trade.host
                    .split(" ")
                    .map((part) => part[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </Text>
              </View>
              <View style={styles.watchHostCopy}>
                <Text numberOfLines={1} style={styles.watchHostName}>
                  {trade.host}
                </Text>
                <View style={styles.watchHostMetaRow}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: isFollowing }}
                    onPress={() => setIsFollowing((current) => !current)}
                    style={styles.watchFollowButton}
                  >
                    <Ionicons
                      name={isFollowing ? "checkmark" : "person-add-outline"}
                      size={11}
                      color="#18181b"
                    />
                    <Text style={styles.watchFollowText}>
                      {isFollowing ? "Following" : "Follow"}
                    </Text>
                  </Pressable>
                  {post ? (
                    <Text style={styles.watchLiveBadge}>
                      {post.category ||
                        (post.media_type === "video" ? "VIDEO" : "POST")}
                    </Text>
                  ) : (
                    <View style={styles.watchLiveBadge}>
                      <View style={styles.watchLiveDot} />
                      <Text style={styles.watchLiveText}>LIVE</Text>
                      <Ionicons name="eye-outline" size={12} color="#ffffff" />
                      <Text style={styles.watchLiveAudience}>
                        {trade.viewers.toLocaleString()}
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            </View>
          </View>
        ) : null}

        <View style={styles.watchSideActions} pointerEvents="box-none">

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open creator subscription options"
            onPress={() => setIsSubscriptionModalVisible(true)}
            style={styles.watchSideAction}
          >
            <View style={[styles.watchSideIcon, styles.watchGiftIcon]}>
              <Ionicons name="gift-outline" size={27} color="#ffffff" />
            </View>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              isLiked
                ? post
                  ? "Unlike post"
                  : "Unlike live video"
                : post
                  ? "Like post"
                  : "Like live video"
            }
            accessibilityState={{ selected: isLiked }}
            onPress={toggleLike}
            style={styles.watchSideAction}
          >
            <View style={styles.watchSideIcon}>
              <Ionicons
                name={isLiked ? "heart" : "heart-outline"}
                size={28}
                color={isLiked ? "#ffffff" : "#ffffff"}
              />
            </View>
            <Text style={styles.watchSideActionCount}>
              {post ? likeCount : "1.2k"}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="View comments"
            onPress={() => {
              setIsCommentEmojiPickerVisible(false);
              setIsCommentModalVisible(true);
            }}
            style={styles.watchSideAction}
          >
            <View style={styles.watchSideIcon}>
              <Ionicons name="chatbubble-outline" size={27} color="#ffffff" />
            </View>
            <Text style={styles.watchSideActionCount}>
              {post ? commentCount : 320}
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={post ? "Share post" : "Share live video"}
            onPress={sharePost}
            style={styles.watchSideAction}
          >
            <Ionicons name="share-outline" size={25} color="#ffffff" />
            <Text style={styles.watchSideActionCount}>
              {post ? shareCount : 0}
            </Text>
          </Pressable>
        </View>

        

        <KeyboardAvoidingView
          style={styles.watchContent}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          pointerEvents="box-none"
        >
          {!post ? (
            <>
              <View style={styles.watchCommentsArea} pointerEvents="none">
                <ScrollView
                  ref={commentsScrollRef}
                  style={styles.watchComments}
                  contentContainerStyle={styles.watchCommentsContent}
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                  onContentSizeChange={() => {
                    if (commentsScrollRef.current) {
                      commentsScrollRef.current.scrollToEnd({ animated: true });
                    }
                  }}
                >
                  {comments.map((comment) => (
                    <View key={comment.id} style={styles.watchCommentItem}>
                      <View style={styles.watchCommentAvatar}>
                        <Text style={styles.watchCommentAvatarText}>
                          {comment.author.slice(0, 1).toUpperCase()}
                        </Text>
                      </View>
                      <View style={styles.watchCommentCopy}>
                        <Text style={styles.watchCommentAuthor}>
                          @{comment.author.replace(/\s+/g, "")}
                        </Text>
                        <Text style={styles.watchCommentMessage}>
                          {comment.message}
                        </Text>
                      </View>
                    </View>
                  ))}
                </ScrollView>
              </View>
              <View
                style={[
                  styles.watchComposerRow,
                  { marginBottom: 10 },
                ]}
              >
                <View style={styles.commentComposer}>
                  <TextInput
                    accessibilityLabel="Add a comment"
                    value={commentText}
                    onChangeText={setCommentText}
                    onSubmitEditing={submitComment}
                    placeholder="Say something..."
                    placeholderTextColor="rgba(255,255,255,0.76)"
                    returnKeyType="send"
                    style={styles.commentInput}
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Send comment"
                    onPress={submitComment}
                    style={styles.watchSendButton}
                  >
                    <Ionicons name="send" size={18} color="#fff" />
                  </Pressable>
                </View>
              </View>
            </>
          ) : null}

          {product && !post ? (
            <View style={styles.watchProductCard}>
              <View style={styles.watchProductDetails}>
                {product.image ? (
                  <Image
                    source={product.image}
                    resizeMode="cover"
                    style={styles.watchProductImage}
                  />
                ) : null}
                <View style={styles.watchProductCopy}>
                  <Text numberOfLines={1} style={styles.watchProductTitle}>
                    {product.title}
                  </Text>
                  <Text numberOfLines={1} style={styles.watchProductMeta}>
                    {product.category}
                  </Text>
                  <Text style={styles.watchProductPrice}>
                    ${product.price.toFixed(2)}
                  </Text>
                </View>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Place a bid on ${product.title} at $${product.price.toFixed(2)}`}
                onPress={() => onPurchase(product)}
                style={styles.watchBidButton}
              >
                <Text style={styles.watchBidButtonText}>
                  Place Bid ${product.price.toFixed(2)}
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Buy ${product.title} for $${product.price.toFixed(2)}`}
                onPress={() => onPurchase(product)}
                style={styles.watchBuyNowButton}
              >
                <Text style={styles.watchBuyNowButtonText}>
                  Buy Now ${product.price.toFixed(2)}
                </Text>
              </Pressable>
            </View>
          ) : null}
        </KeyboardAvoidingView>
        {post?.media_type === "video" ? (
          <View
            style={[
              styles.watchVideoTimeline,
              isPost && styles.watchVideoTimelineAboveFooter,
            ]}
            pointerEvents="box-none"
          >
            <View style={styles.watchVideoTimelineLabels}>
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
              <Text style={styles.watchVideoTimelineText}>
                {formatTime(currentTime)} / {formatTime(duration)}
              </Text>
            </View>
            <Pressable
              accessibilityRole="adjustable"
              accessibilityLabel="Video progress"
              onLayout={({ nativeEvent }) =>
                setTimelineWidth(nativeEvent.layout.width)
              }
              onPress={({ nativeEvent }) => seekTo(nativeEvent.locationX)}
              style={styles.watchVideoTimelineTrack}
            >
              <View
                style={[
                  styles.watchVideoTimelineFill,
                  {
                    width: `${duration ? (currentTime / duration) * 100 : 0}%`,
                  },
                ]}
              />
            </Pressable>
          </View>
        ) : null}
        {post ? (
          <View
            style={[
              styles.watchPostFooter,
              isProductPost && styles.watchProductPostFooter,
            ]}
            pointerEvents="box-none"
          >
            {post.owner?.avatar_url ? (
              <Image
                source={{ uri: post.owner.avatar_url }}
                style={styles.watchPostAvatar}
              />
            ) : (
              <View style={[styles.watchPostAvatar, styles.watchPostAvatarFallback]}>
                <Text style={styles.watchAvatarText}>
                  {trade.host
                    .split(" ")
                    .map((part) => part[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </Text>
              </View>
            )}
            <View style={styles.watchPostCopy}>
              <Text
                numberOfLines={1}
                style={[
                  styles.watchPostTitle,
                  isProductPost && styles.watchProductPostTitle,
                ]}
              >
                {post.caption || trade.title}
              </Text>
              <Text
                numberOfLines={1}
                style={[
                  styles.watchPostUsername,
                  isProductPost && styles.watchProductPostUsername,
                ]}
              >
                @{post.owner?.username ||
                  trade.host.replace(/\s+/g, "").toLowerCase()}
              </Text>
            </View>
            {creatorId && creatorId !== currentUserId && onMessage ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Message ${trade.host}`}
                onPress={() => onMessage(creatorId)}
                style={styles.watchMessageButton}
              >
                <Ionicons name="chatbubble-outline" size={14} color="#ffffff" />
                <Text style={styles.watchMessageButtonText}>Message</Text>
              </Pressable>
            ) : null}
            <CreatorCardActions
              creatorName={trade.host}
              isFollowing={isFollowing}
              isSubscribed={isSubscribed}
              onToggleFollow={() => setIsFollowing((current) => !current)}
              onSubscribe={() => setIsSubscribed(true)}
              styles={styles}
              iconColor="#ffffff"
              compact
            />
          </View>
        ) : null}
      </SafeAreaView>
      <Modal
        visible={isCommentModalVisible}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={() => {
          if (isCommentEmojiPickerVisible) {
            setIsCommentEmojiPickerVisible(false);
          } else {
            setIsCommentModalVisible(false);
          }
        }}
      >
        <KeyboardAvoidingView
          style={commentModalStyles.overlay}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close comments"
            onPress={() => setIsCommentModalVisible(false)}
            style={StyleSheet.absoluteFill}
          />
          <Animated.View
            style={[
              commentModalStyles.sheet,
              {
                height: isCommentEmojiPickerVisible
                  ? 126
                  : isKeyboardVisible
                    ? Math.min(height * 0.75, product ? 260 : 210)
                    : Math.min(height * 0.68, 560),
                transform: [{ translateY: commentSheetTranslateY }],
              },
            ]}
          >
            <View
              style={commentModalStyles.dragArea}
              hitSlop={{ top: 8, bottom: 8, left: 80, right: 80 }}
              {...commentSheetPanResponder.panHandlers}
            >
              <View style={commentModalStyles.handle} />
            </View>
            {isCommentEmojiPickerVisible && isAuthenticated ? (
              <View style={commentModalStyles.compactComposer}>
                {commentComposer}
              </View>
            ) : (
              <>
                {product ? (
                  <View style={commentModalStyles.product}>
                    {product.image ? (
                      <Image
                        source={product.image}
                        style={commentModalStyles.productImage}
                        resizeMode="cover"
                      />
                    ) : null}
                    <View style={commentModalStyles.productCopy}>
                      <Text
                        numberOfLines={1}
                        style={commentModalStyles.productTitle}
                      >
                        {product.title}
                      </Text>
                      <Text style={commentModalStyles.productPrice}>
                        ${product.price.toFixed(2)}
                      </Text>
                    </View>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Shop ${product.title}`}
                      onPress={() => {
                        setIsCommentModalVisible(false);
                        onPurchase(product);
                      }}
                      style={commentModalStyles.shopButton}
                    >
                      <Text style={commentModalStyles.shopButtonText}>
                        Shop
                      </Text>
                    </Pressable>
                  </View>
                ) : null}
                <ScrollView
                  style={commentModalStyles.commentList}
                  contentContainerStyle={[
                    commentModalStyles.commentListContent,
                    !comments.length && commentModalStyles.emptyComments,
                  ]}
                  showsVerticalScrollIndicator={false}
                >
                  {comments.length ? (
                    comments.map((comment) => (
                      <View
                        key={comment.id}
                        style={commentModalStyles.comment}
                      >
                        <View style={commentModalStyles.commentAvatar}>
                          <Text style={commentModalStyles.commentAvatarText}>
                            {comment.author.slice(0, 1).toUpperCase()}
                          </Text>
                        </View>
                        <View style={commentModalStyles.commentCopy}>
                          <Text style={commentModalStyles.commentAuthor}>
                            @{comment.author.replace(/\s+/g, "")}
                          </Text>
                          <Text style={commentModalStyles.commentMessage}>
                            {comment.message}
                          </Text>
                        </View>
                      </View>
                    ))
                  ) : (
                    <Text style={commentModalStyles.emptyText}>
                      No comments yet
                    </Text>
                  )}
                </ScrollView>
                <View style={commentModalStyles.giftRow}>
                  {[
                    { value: "120", color: "#ec4899" },
                    { value: "100", color: "#0f766e" },
                    { value: "80", color: "#ca8a04" },
                    { value: "50", color: "#475569" },
                  ].map(({ value, color }) => (
                    <Pressable
                      key={value}
                      accessibilityRole="button"
                      accessibilityLabel={`Send a ${value} point gift`}
                      onPress={() =>
                        Alert.alert(
                          "Gifts",
                          "Gift sending is not available yet.",
                        )
                      }
                      style={commentModalStyles.gift}
                    >
                      <Ionicons name="gift" size={18} color={color} />
                      <Text style={commentModalStyles.giftValue}>
                        {value}
                      </Text>
                    </Pressable>
                  ))}
                </View>
                {commentComposer}
              </>
            )}
          </Animated.View>
          {isCommentEmojiPickerVisible && isAuthenticated ? (
            <View
              style={[
                commentModalStyles.emojiPanel,
                {
                  height: Math.min(height * 0.58, 480),
                  paddingBottom: Math.max(insets?.bottom || 0, 12),
                },
              ]}
            >
              <View style={commentModalStyles.emojiHeader}>
                <Text style={commentModalStyles.emojiTitle}>Emoji</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Close emoji picker"
                  onPress={() => setIsCommentEmojiPickerVisible(false)}
                  style={commentModalStyles.emojiCloseButton}
                >
                  <Ionicons name="close" size={22} color="#d4d4d8" />
                </Pressable>
              </View>
              <ScrollView
                contentContainerStyle={commentModalStyles.emojiGrid}
                showsVerticalScrollIndicator={false}
              >
                {commentEmojis.map((emoji) => (
                  <Pressable
                    key={emoji}
                    accessibilityRole="button"
                    accessibilityLabel={`Insert ${emoji} emoji`}
                    onPress={() => {
                      setCommentText((current) => `${current}${emoji}`);
                    }}
                    style={commentModalStyles.emojiOption}
                  >
                    <Text style={commentModalStyles.emojiOptionText}>
                      {emoji}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          ) : null}
        </KeyboardAvoidingView>
      </Modal>
      <CreatorSubscriptionModal
        visible={isSubscriptionModalVisible}
        onClose={() => setIsSubscriptionModalVisible(false)}
      />
    </View>
  );
}

const commentModalStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.55)",
  },
  sheet: {
    width: "100%",
    paddingTop: 8,
    paddingHorizontal: 14,
    paddingBottom: 10,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    backgroundColor: "#111111",
  },
  dragArea: {
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  compactComposer: {
    flex: 1,
    justifyContent: "flex-end",
  },
  handle: {
    width: 36,
    height: 4,
    alignSelf: "center",
    borderRadius: 2,
    backgroundColor: "#52525b",
  },
  product: {
    minHeight: 72,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 8,
    borderRadius: 14,
    backgroundColor: "#27272a",
  },
  productImage: {
    width: 48,
    height: 48,
    borderRadius: 8,
  },
  productCopy: {
    flex: 1,
    minWidth: 0,
  },
  productTitle: {
    color: "#f4f4f5",
    fontSize: 13,
    fontWeight: "600",
  },
  productPrice: {
    marginTop: 3,
    color: "#a1a1aa",
    fontSize: 12,
  },
  shopButton: {
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  shopButtonText: {
    color: "#e4e4e7",
    fontSize: 12,
    fontWeight: "600",
  },
  commentList: {
    flex: 1,
    marginTop: 12,
  },
  commentListContent: {
    paddingVertical: 8,
  },
  emptyComments: {
    flexGrow: 1,
    justifyContent: "center",
  },
  emptyText: {
    color: "#a1a1aa",
    fontSize: 14,
    textAlign: "center",
  },
  comment: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 9,
    marginBottom: 14,
  },
  commentAvatar: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 17,
    backgroundColor: "#3f3f46",
  },
  commentAvatarText: {
    color: "#f4f4f5",
    fontSize: 13,
    fontWeight: "700",
  },
  commentCopy: {
    flex: 1,
  },
  commentAuthor: {
    color: "#f4f4f5",
    fontSize: 13,
    fontWeight: "600",
  },
  commentMessage: {
    marginTop: 2,
    color: "#d4d4d8",
    fontSize: 13,
  },
  giftRow: {
    flexDirection: "row",
    gap: 18,
    marginBottom: 8,
    paddingHorizontal: 10,
  },
  gift: {
    alignItems: "center",
    gap: 2,
  },
  giftValue: {
    color: "#a1a1aa",
    fontSize: 10,
  },
  emojiPanel: {
    width: "100%",
    paddingTop: 8,
    backgroundColor: "#1f1f1f",
  },
  emojiHeader: {
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
  },
  emojiTitle: {
    color: "#f4f4f5",
    fontSize: 15,
    fontWeight: "600",
  },
  emojiCloseButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  emojiGrid: {
    width: "100%",
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 0,
    paddingTop: 8,
    paddingBottom: 12,
  },
  emojiOption: {
    width: "12.5%",
    flexShrink: 0,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
  },
  emojiOptionText: {
    fontSize: 23,
  },
  composer: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 12,
    borderRadius: 24,
    backgroundColor: "#27272a",
  },
  emojiButton: {
    width: 28,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  input: {
    flex: 1,
    color: "#f4f4f5",
    fontSize: 14,
  },
  loginPrompt: {
    flex: 1,
    justifyContent: "center",
  },
  loginPromptText: {
    color: "#a1a1aa",
    fontSize: 14,
  },
  modalLikeButton: {
    width: 34,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
});
