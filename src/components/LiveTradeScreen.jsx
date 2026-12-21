import { useEffect, useMemo, useRef, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useVideoPlayer, VideoView } from "expo-video";
import {
  Animated,
  BackHandler,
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
          <View accessible style={styles.watchAudienceCount}>
            <Text style={styles.watchAudienceText}>
              Live{trade.viewers > 0 ? ` • ${trade.viewers.toLocaleString()}` : ""}
            </Text>
          </View>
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
            <Ionicons name="share-outline" size={17} color="#000000" />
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
                  <Text style={styles.watchCommentAuthor}>
                    @{comment.author.replace(/\s+/g, "")}
                  </Text>
                  <Text style={styles.watchCommentMessage}>
                    {comment.message}
                  </Text>
                </View>
              ))}
            </ScrollView>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Buy ${product.title} for $${product.price.toFixed(2)}`}
            onPress={() => onPurchase(product)}
            style={styles.watchPurchaseButton}
          >
            <Text style={styles.watchPurchaseButtonText}>
              Buy ${product.price.toFixed(2)}
            </Text>
            <Ionicons name="arrow-forward" size={16} color="#18181b" />
          </Pressable>
          <View
            style={[
              styles.watchComposerRow,
              { marginBottom: Math.max(insets.bottom, 4) },
            ]}
          >
            <View style={styles.commentComposer}>
              <TextInput
                accessibilityLabel="Add a comment"
                value={commentText}
                onChangeText={setCommentText}
                onSubmitEditing={submitComment}
                placeholder="Comment..."
                placeholderTextColor="rgba(255,255,255,0.72)"
                returnKeyType="send"
                style={styles.commentInput}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Send comment"
                onPress={submitComment}
                style={styles.watchSendButton}
              >
                <Ionicons name="paper-plane" size={18} color="#000000" />
              </Pressable>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Like live video"
              onPress={() => sendReaction("❤️")}
              style={styles.watchFooterAction}
            >
              <Ionicons name="heart" size={22} color="#e60000" />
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
    </View>
  );
}
