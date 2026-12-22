import { useEffect, useMemo, useRef, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useVideoPlayer, VideoView } from "expo-video";
import { creatorSubscriptionTiers } from "../data";
import CreatorSubscriptionModal from "./CreatorSubscriptionModal";
import {
  Animated,
  BackHandler,
  Image,
  PanResponder,
  Pressable,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function LiveTradeScreen({
  trade,
  product,
  onClose,
  onPurchase,
  onNavigateTrade,
  insets,
  styles,
}) {
  const [comments, setComments] = useState([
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
  ]);
  const [commentText, setCommentText] = useState("");
  const [reactionBursts, setReactionBursts] = useState([]);
  const [isPaused, setIsPaused] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isSubscriptionModalVisible, setIsSubscriptionModalVisible] =
    useState(false);
  const [selectedSubscriptionTier, setSelectedSubscriptionTier] = useState(
    creatorSubscriptionTiers[0].id,
  );
  const commentsScrollRef = useRef(null);
  const nextReactionId = useRef(0);
  const player = useVideoPlayer(trade.video, (videoPlayer) => {
    videoPlayer.loop = true;
    videoPlayer.muted = false;
  });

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
    player.play();
    return () => player.pause();
  }, [player]);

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

  const submitComment = () => {
    const message = commentText.trim();
    if (!message) return;

    setComments((current) => [
      ...current,
      {
        id: String(Date.now()),
        author: "You",
        message,
      },
    ]);
    setCommentText("");
  };

  const sendReaction = (emoji) => {
    const reactions = Array.from({ length: 3 }, (_, index) => ({
      id: nextReactionId.current++,
      animation: new Animated.Value(0),
      offset: index * 12,
      emoji,
    }));

    setReactionBursts((current) => [...current, ...reactions]);
    reactions.forEach(({ id, animation }, index) => {
      Animated.sequence([
        Animated.delay(index * 90),
        Animated.timing(animation, {
          toValue: 1,
          duration: 1050,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setReactionBursts((current) =>
          current.filter((reaction) => reaction.id !== id),
        );
      });
    });
  };

  return (
    <View style={styles.watchScreen} {...streamSwipeResponder.panHandlers}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent
      />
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
      {isPaused ? (
        <View pointerEvents="none" style={styles.watchPausedIndicator}>
          <Ionicons name="play" size={28} color="#ffffff" />
        </View>
      ) : null}
      <View style={styles.watchShadeBottom} pointerEvents="none">
        {[0.02, 0.05, 0.09, 0.15, 0.23, 0.32, 0.42, 0.52].map(
          (opacity, index) => (
            <View
              key={`bottom-fade-${index}`}
              style={[
                styles.watchShadeBand,
                { backgroundColor: `rgba(0,0,0,${opacity})` },
              ]}
            />
          ),
        )}
      </View>
      <SafeAreaView
        style={styles.watchSafeArea}
        edges={["top", "bottom"]}
        pointerEvents="box-none"
      >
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
                <View style={styles.watchLiveBadge}>
                  <View style={styles.watchLiveDot} />
                  <Text style={styles.watchLiveText}>LIVE</Text>
                  <Ionicons name="eye-outline" size={12} color="#ffffff" />
                  <Text style={styles.watchLiveAudience}>
                    {trade.viewers.toLocaleString()}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.watchSideActions} pointerEvents="box-none">

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open creator subscription options"
            onPress={() => setIsSubscriptionModalVisible(true)}
            style={styles.watchSideAction}
          >
            <View style={[styles.watchSideIcon, styles.watchGiftIcon]}>
              <Ionicons name="gift-outline" size={23} color="#ffffff" />
            </View>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isLiked ? "Unlike live video" : "Like live video"}
            accessibilityState={{ selected: isLiked }}
            onPress={() => {
              setIsLiked((current) => !current);
              sendReaction("❤️");
            }}
            style={styles.watchSideAction}
          >
            <View style={styles.watchSideIcon}>
              <Ionicons
                name={isLiked ? "heart" : "heart-outline"}
                size={23}
                color={isLiked ? "#ffffff" : "#ffffff"}
              />
            </View>
            <Text style={styles.watchSideActionCount}>1.2k</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isSaved ? "Remove saved item" : "Save item"}
            accessibilityState={{ selected: isSaved }}
            onPress={() => setIsSaved((current) => !current)}
            style={styles.watchSideAction}
          >
            <View style={styles.watchSideIcon}>
              <Ionicons
                name={isSaved ? "bookmark" : "bookmark-outline"}
                size={21}
                color="#ffffff"
              />
            </View>
            <Text style={styles.watchSideActionCount}>320</Text>
          </Pressable>

          
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Share live video"
            onPress={() =>
              Share.share({
                message: `Watch ${trade.host}'s live trade on Vibes.`,
              })
            }
            style={styles.watchTopShareAction}
          >
            <Ionicons name="share-outline" size={17} color="#ffffff" />
          </Pressable>
        </View>

        

        <View style={styles.watchContent} pointerEvents="box-none">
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
                <Ionicons name="paper-plane" size={18} color="#fff" />
              </Pressable>
            </View>
          </View>

          <View style={styles.watchProductCard}>
            <View style={styles.watchProductDetails}>
              <Image
                source={product.image}
                resizeMode="cover"
                style={styles.watchProductImage}
              />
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
          <View
            pointerEvents="none"
            style={[
              styles.watchReactionLayer,
              { bottom: Math.max(insets.bottom, 4) + 54 },
            ]}
          >
            {reactionBursts.map(({ id, animation, offset, emoji }) => (
              <Animated.View
                key={id}
                style={[
                  styles.watchFloatingReaction,
                  {
                    right: offset,
                    opacity: animation.interpolate({
                      inputRange: [0, 0.12, 0.8, 1],
                      outputRange: [0, 1, 0.75, 0],
                    }),
                    transform: [
                      {
                        translateY: animation.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0, -135],
                        }),
                      },
                      {
                        scale: animation.interpolate({
                          inputRange: [0, 0.2, 1],
                          outputRange: [0.65, 1, 1.15],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <Text style={styles.watchFloatingEmoji}>{emoji}</Text>
              </Animated.View>
            ))}
          </View>
        </View>
      </SafeAreaView>
      <CreatorSubscriptionModal
        visible={isSubscriptionModalVisible}
        hostName={trade.host}
        isSubscribed={isSubscribed}
        selectedTierId={selectedSubscriptionTier}
        onClose={() => setIsSubscriptionModalVisible(false)}
        onSelectTier={setSelectedSubscriptionTier}
        onConfirm={() => {
          setIsSubscribed(true);
          setIsSubscriptionModalVisible(false);
        }}
        styles={styles}
      />
    </View>
  );
}
