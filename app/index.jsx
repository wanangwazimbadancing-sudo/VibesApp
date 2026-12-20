import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useVideoPlayer, VideoView } from "expo-video";
import { Alert,Animated,BackHandler,FlatList,Image,Modal,PanResponder,Pressable,ScrollView,Share,StatusBar,StyleSheet,Text,TextInput,View,useWindowDimensions,} from "react-native";
import {SafeAreaView,useSafeAreaInsets} from "react-native-safe-area-context";

const BRAND_COLOR = "#000000";

const liveVideos = [
  require("../assets/Clothes.mp4"),
  require("../assets/Game.mp4"),
  require("../assets/Studio.mp4"),
];

const liveThumbnails = [
  require("../assets/live-home.jpg"),
  require("../assets/store-desktop.jpg"),
  require("../assets/store-electronics.jpg"),
];

const liveTrades = [
  {
    id: 1,
    host: "Wanangwa zimba",
    viewers: 248,
    language: "English",
    productId: 1,
  },
  {
    id: 2,
    host: "Wanangwa omega zimba",
    viewers: 132,
    language: "English",
    productId: 2,
  },
  {
    id: 3,
    host: "Happy zimba",
    viewers: 876,
    language: "English",
    productId: 3,
  },
  {
    id: 4,
    host: "J cole",
    viewers: 94,
    language: "English",
    productId: 4,
  },
  {
    id: 5,
    host: "Morgan Reed",
    viewers: 521,
    language: "English",
    productId: 5,
  },
  {
    id: 6,
    host: "Casey Rivera",
    viewers: 307,
    language: "English",
    productId: 6,
  },
  {
    id: 7,
    host: "Riley Chen",
    viewers: 116,
    language: "English",
    productId: 1,
  },
  {
    id: 8,
    host: "Avery Brooks",
    viewers: 403,
    language: "English",
    productId: 2,
  },
].map((trade, index) => ({
  ...trade,
  video: liveVideos[index % liveVideos.length],
  thumbnail: liveThumbnails[index % liveThumbnails.length],
}));

const stores = [
  {
    id: 1,
    name: "Everyday Tech",
    location: "Featured electronics",
    image: require("../assets/store-electronics.jpg"),
  },
  {
    id: 2,
    name: "The Work Space",
    location: "Home and office",
    image: require("../assets/store-desktop.jpg"),
  },
  {
    id: 3,
    name: "Born to Win",
    location: "Featured collection",
    image: require("../assets/store-winner.jpg"),
  },
];

const storeProducts = [
  {
    id: 1,
    title: "Modern home",
    category: "Home and lifestyle",
    price: 250,
    image: require("../assets/store-home.jpg"),
  },
  {
    id: 2,
    title: "Workspace setup",
    category: "Technology",
    price: 450,
    image: require("../assets/store-desktop.jpg"),
  },
  {
    id: 3,
    title: "Motivation",
    category: "Lifestyle",
    price: 25,
    image: require("../assets/store-winner.jpg"),
  },
  {
    id: 4,
    title: "Anime artwork",
    category: "Art and design",
    price: 35,
    image: require("../assets/store-anime.jpg"),
  },
  {
    id: 5,
    title: "Tech collection",
    category: "Technology",
    price: 120,
    image: require("../assets/store-electronics.jpg"),
  },
  {
    id: 6,
    title: "City view",
    category: "Photography",
    price: 75,
    image: require("../assets/store-city.jpg"),
  },
];

const storePriceRanges = [
  { value: "all", label: "All items", min: 0, max: 500 },
  { value: "under-50", label: "Under $50", min: 0, max: 49 },
  { value: "50-99", label: "$50 - $99", min: 50, max: 99 },
  { value: "100-249", label: "$100 - $249", min: 100, max: 249 },
  { value: "250-plus", label: "$250+", min: 250, max: 500 },
];

const initialSearchHistory = [
  "Hoodies",
  "Trousers for men",
  "Blue jeans",
  "Watches for women",
];

const storeCategories = [
  { value: "all", label: "All" },
  { value: "Home and lifestyle", label: "Home" },
  { value: "Technology", label: "Tech" },
  { value: "Lifestyle", label: "Lifestyle" },
  { value: "Art and design", label: "Art" },
  { value: "Photography", label: "Photo" },
];

const tabs = [
  { label: "Home", icon: "home-outline", activeIcon: "home" },
  { label: "Search", icon: "search" },
  { label: "Store", icon: "albums-outline" },
  { label: "Profile", icon: "person-circle-outline" },
];

function SectionTitle({ children, action }) {
  return (
    <View style={styles.sectionHeading}>
      <Text style={styles.sectionTitle}>{children}</Text>
      {action}
    </View>
  );
}

function LoopingVideo({ source, style }) {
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

function LiveCard({ trade, isActive, onPress }) {
  const [isFollowing, setIsFollowing] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [subscriptionAmount, setSubscriptionAmount] = useState(null);
  const [selectedSubscriptionPlan, setSelectedSubscriptionPlan] =
    useState(subscriptionPlans[1].id);
  const [billingCycle, setBillingCycle] = useState("Annual");
  const [isSubscriptionDialogVisible, setIsSubscriptionDialogVisible] =
    useState(false);
  const subscriptionSheetTranslateY = useRef(new Animated.Value(420)).current;
  const initials = trade.host
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const openSubscriptionDialog = () => {
    if (subscriptionAmount) {
      const subscribedPlan = subscriptionPlans.find(
        (plan) => plan.monthlyPrice === subscriptionAmount,
      );
      if (subscribedPlan) setSelectedSubscriptionPlan(subscribedPlan.id);
    }
    subscriptionSheetTranslateY.setValue(420);
    setIsSubscriptionDialogVisible(true);
  };

  const closeSubscriptionDialog = useCallback(() => {
    Animated.timing(subscriptionSheetTranslateY, {
      toValue: 420,
      duration: 180,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) setIsSubscriptionDialogVisible(false);
    });
  }, [subscriptionSheetTranslateY]);

  const confirmSubscription = () => {
    const plan = subscriptionPlans.find(
      (item) => item.id === selectedSubscriptionPlan,
    );
    setSubscriptionAmount(plan.monthlyPrice);
    setIsSubscribed(true);
    closeSubscriptionDialog();
  };

  useEffect(() => {
    if (!isSubscriptionDialogVisible) return undefined;

    const animation = Animated.spring(subscriptionSheetTranslateY, {
      toValue: 0,
      damping: 24,
      stiffness: 180,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [isSubscriptionDialogVisible, subscriptionSheetTranslateY]);

  const subscriptionPanResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponderCapture: (_event, gestureState) =>
          gestureState.dy > 6 &&
          Math.abs(gestureState.dy) > Math.abs(gestureState.dx),
        onMoveShouldSetPanResponder: (_event, gestureState) =>
          gestureState.dy > 6 &&
          Math.abs(gestureState.dy) > Math.abs(gestureState.dx),
        onPanResponderMove: (_event, gestureState) => {
          subscriptionSheetTranslateY.setValue(Math.max(0, gestureState.dy));
        },
        onPanResponderRelease: (_event, gestureState) => {
          if (gestureState.dy > 120 || gestureState.vy > 1.1) {
            closeSubscriptionDialog();
            return;
          }

          Animated.spring(subscriptionSheetTranslateY, {
            toValue: 0,
            damping: 24,
            stiffness: 180,
            useNativeDriver: true,
          }).start();
        },
        onPanResponderTerminationRequest: () => false,
        onPanResponderTerminate: () => {
          Animated.spring(subscriptionSheetTranslateY, {
            toValue: 0,
            damping: 24,
            stiffness: 180,
            useNativeDriver: true,
          }).start();
        },
      }),
    [closeSubscriptionDialog, subscriptionSheetTranslateY],
  );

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
          <Text style={styles.viewerText}>{trade.viewers.toLocaleString()} viewers</Text>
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
                <Ionicons name="person-add-outline" size={12} color="#18181b" />
                <Text style={styles.liveActionText}>
                  {isFollowing ? "Following" : "Follow"}
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: isSubscribed }}
                onPress={openSubscriptionDialog}
                style={[styles.liveActionButton, styles.subscribeButton]}
              >
                <Ionicons
                  name="notifications-outline"
                  size={12}
                  color="#ffffff"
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
      <Modal
        visible={isSubscriptionDialogVisible}
        transparent
        animationType="fade"
        onRequestClose={closeSubscriptionDialog}
      >
        <View style={styles.subscriptionModalOverlay}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close subscription dialog"
            onPress={closeSubscriptionDialog}
            style={StyleSheet.absoluteFill}
          />
          <Animated.View
            style={[
              styles.subscriptionDialog,
              {
                transform: [{ translateY: subscriptionSheetTranslateY }],
              },
            ]}
            {...subscriptionPanResponder.panHandlers}
          >
            <View style={styles.subscriptionDialogHeader}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close subscription plans"
                onPress={closeSubscriptionDialog}
                style={styles.subscriptionBackButton}
              >
                <Ionicons name="arrow-back" size={20} color="#18181b" />
              </Pressable>
              <View style={styles.subscriptionBillingToggle}>
                {["Annual", "Monthly"].map((cycle) => (
                  <Pressable
                    key={cycle}
                    accessibilityRole="button"
                    accessibilityState={{ selected: billingCycle === cycle }}
                    onPress={() => setBillingCycle(cycle)}
                    style={[
                      styles.subscriptionBillingOption,
                      billingCycle === cycle &&
                        styles.subscriptionBillingOptionSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.subscriptionBillingText,
                        billingCycle === cycle &&
                          styles.subscriptionBillingTextSelected,
                      ]}
                    >
                      {cycle}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
            <Text style={styles.subscriptionDialogTitle}>Pricing</Text>

            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.subscriptionPlanList}
            >
              {subscriptionPlans.map((plan) => {
                const isSelected = selectedSubscriptionPlan === plan.id;
                const price =
                  billingCycle === "Annual"
                    ? plan.annualPrice
                    : plan.monthlyPrice;
                return (
                  <Pressable
                    key={plan.id}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: isSelected }}
                    onPress={() => setSelectedSubscriptionPlan(plan.id)}
                    style={[
                      styles.subscriptionPlanCard,
                      isSelected && styles.subscriptionPlanCardSelected,
                      isSelected &&
                        plan.id === "talent" &&
                        styles.subscriptionPlanCardDark,
                    ]}
                  >
                    {plan.badge ? (
                      <View style={styles.subscriptionPlanBadge}>
                        <Text style={styles.subscriptionPlanBadgeText}>
                          {plan.badge}
                        </Text>
                      </View>
                    ) : null}
                    {plan.popular ? (
                      <View style={styles.subscriptionPopularBadge}>
                        <Text style={styles.subscriptionPopularText}>Popular</Text>
                      </View>
                    ) : null}
                    <Text
                      style={[
                        styles.subscriptionPlanName,
                        isSelected &&
                          plan.id === "talent" &&
                          styles.subscriptionTextLight,
                      ]}
                    >
                      {plan.name}
                    </Text>
                    <View style={styles.subscriptionPriceRow}>
                      <Text
                        style={[
                          styles.subscriptionPrice,
                          isSelected &&
                            plan.id === "talent" &&
                            styles.subscriptionTextLight,
                        ]}
                      >
                        ${price}
                      </Text>
                      <Text
                        style={[
                          styles.subscriptionPriceMeta,
                          isSelected &&
                            plan.id === "talent" &&
                            styles.subscriptionTextLight,
                        ]}
                      >
                        / month (USD){"\n"}
                        {billingCycle === "Annual"
                          ? `$${plan.monthlyPrice * 12} billed yearly`
                          : "$0 billed monthly"}
                      </Text>
                    </View>
                    {plan.description ? (
                      <Text
                        style={[
                          styles.subscriptionPlanDescription,
                          isSelected &&
                            plan.id === "talent" &&
                            styles.subscriptionTextLight,
                        ]}
                      >
                        {plan.description}
                      </Text>
                    ) : null}
                    <View style={styles.subscriptionFeatureList}>
                      {plan.features.map((feature) => (
                        <View key={feature} style={styles.subscriptionFeature}>
                          <Ionicons
                            name="checkmark-circle"
                            size={18}
                            color="#b5d52a"
                          />
                          <Text
                            style={[
                              styles.subscriptionFeatureText,
                              isSelected &&
                                plan.id === "talent" &&
                                styles.subscriptionTextLight,
                            ]}
                          >
                            {feature}
                          </Text>
                        </View>
                      ))}
                    </View>
                    <Pressable
                      accessibilityRole="button"
                      onPress={confirmSubscription}
                      style={styles.subscriptionConfirmButton}
                    >
                      <Text style={styles.subscriptionConfirmButtonText}>
                        {isSubscribed ? "Update plan" : "Start 7-days Free Trial"}
                      </Text>
                    </Pressable>
                  </Pressable>
                );
              })}
            </ScrollView>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

function LiveTradeScreen({
  trade,
  product,
  onClose,
  onPurchase,
  onNavigateTrade,
  insets,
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
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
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
          <View
            accessible
            style={styles.watchAudienceCount}
          >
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

function AuthScreen({
  mode,
  initialEmail,
  onModeChange,
  onContinueAsGuest,
  onForgotPassword,
}) {
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const isSignUp = mode === "signup";

  const changeMode = (nextMode) => {
    setStatusMessage("");
    onModeChange(nextMode);
  };

  const submitAuth = () => {
    if (!email.trim() || !password) {
      setStatusMessage("Enter your email and password to continue.");
      return;
    }

    if (isSignUp && password !== confirmPassword) {
      setStatusMessage("Your passwords do not match.");
      return;
    }

    setStatusMessage("Authentication is not connected yet.");
  };

  const renderPasswordField = (
    label,
    value,
    onChangeText,
    isVisible,
    onToggleVisibility,
  ) => (
    <View style={styles.authField}>
      <Text style={styles.authFieldLabel}>{label}</Text>
      <View style={styles.authInputWrap}>
        <Ionicons
          name="lock-closed-outline"
          size={17}
          color="#666666"
          style={styles.authInputIcon}
        />
        <TextInput
          accessibilityLabel={label}
          value={value}
          onChangeText={onChangeText}
          placeholder="Enter your password"
          placeholderTextColor="#8a8a8a"
          secureTextEntry={!isVisible}
          autoCapitalize="none"
          style={styles.authInput}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isVisible ? "Hide password" : "Show password"}
          onPress={onToggleVisibility}
          style={styles.authVisibilityButton}
        >
          <Ionicons
            name={isVisible ? "eye-outline" : "eye-off-outline"}
            size={18}
            color="#666666"
          />
        </Pressable>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.authSafeArea} edges={["top", "bottom"]}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <ScrollView
        style={styles.authScroll}
        contentContainerStyle={styles.authContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isSignUp ? "Back to log in" : "Continue as guest"}
          onPress={() =>
            isSignUp ? changeMode("login") : onContinueAsGuest()
          }
          style={styles.authBackButton}
        >
          <Ionicons name="arrow-back" size={20} color="#444444" />
        </Pressable>

        <Text style={styles.authTitle}>
          {isSignUp ? "Create Account" : "Welcome Back"}
        </Text>
        <Text style={styles.authSubtitle}>
          {isSignUp
            ? "Create your account for daily updates"
            : "Sign in to continue to Vibes marketplace"}
        </Text>

        <View style={styles.authForm}>
          <View style={styles.authField}>
            <Text style={styles.authFieldLabel}>Email</Text>
            <View style={styles.authInputWrap}>
              <Ionicons
                name="mail-outline"
                size={17}
                color="#666666"
                style={styles.authInputIcon}
              />
              <TextInput
                accessibilityLabel="Email"
                value={email}
                onChangeText={setEmail}
                placeholder="Enter your email"
                placeholderTextColor="#8a8a8a"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                style={styles.authInput}
              />
            </View>
          </View>

          {renderPasswordField(
            "Password",
            password,
            setPassword,
            showPassword,
            () => setShowPassword((current) => !current),
          )}

          {isSignUp
            ? renderPasswordField(
                "Confirm Password",
                confirmPassword,
                setConfirmPassword,
                showConfirmPassword,
                () => setShowConfirmPassword((current) => !current),
              )
            : null}
        </View>

        {!isSignUp ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => onForgotPassword(email)}
            style={styles.authForgotButton}
          >
            <Text style={styles.authForgotText}>Forgot Password?</Text>
          </Pressable>
        ) : null}

        <Pressable
          accessibilityRole="button"
          onPress={submitAuth}
          style={styles.authPrimaryButton}
        >
          <Text style={styles.authPrimaryButtonText}>
            {isSignUp ? "Create Account" : "Log In"}
          </Text>
        </Pressable>

        {statusMessage ? (
          <Text accessibilityRole="alert" style={styles.authStatusMessage}>
            {statusMessage}
          </Text>
        ) : null}

        <View style={styles.authDivider}>
          <View style={styles.authDividerLine} />
          <Text style={styles.authDividerText}>Or</Text>
          <View style={styles.authDividerLine} />
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => setStatusMessage("Google sign-in is not connected yet.")}
          style={styles.authSocialButton}
        >
          <Text style={styles.authGoogleMark}>G</Text>
          <Text style={styles.authSocialButtonText}>Sign in with Google</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => setStatusMessage("Apple sign-in is not connected yet.")}
          style={styles.authSocialButton}
        >
          <Ionicons name="logo-apple" size={18} color="#111111" />
          <Text style={styles.authSocialButtonText}>Sign in with Apple</Text>
        </Pressable>

        <View style={styles.authFooter}>
          <Text style={styles.authFooterText}>
            {isSignUp
              ? "Already have an account? "
              : "Don't have an account? "}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => changeMode(isSignUp ? "login" : "signup")}
          >
            <Text style={styles.authFooterLink}>
              {isSignUp ? "Log in" : "Sign up"}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function PasswordResetScreen({ initialEmail, onBackToLogin }) {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState(initialEmail);
  const [verificationCode, setVerificationCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  const continueReset = () => {
    if (step === 1) {
      if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
        setStatusMessage("Enter a valid email address.");
        return;
      }

      setStep(2);
      setStatusMessage(
        "Preview only: email delivery is not connected, so no code was sent.",
      );
      return;
    }

    if (step === 2) {
      if (!/^\d{6}$/.test(verificationCode)) {
        setStatusMessage("Enter the 6-digit verification code.");
        return;
      }

      setStep(3);
      setStatusMessage(
        "Preview only: code verification is not connected.",
      );
      return;
    }

    if (!newPassword) {
      setStatusMessage("Enter a new password.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setStatusMessage("Your passwords do not match.");
      return;
    }

    setStatusMessage("Password reset is not connected yet.");
  };

  const renderPasswordField = (
    label,
    value,
    onChangeText,
    isVisible,
    onToggleVisibility,
  ) => (
    <View style={styles.authField}>
      <Text style={styles.authFieldLabel}>{label}</Text>
      <View style={styles.authInputWrap}>
        <Ionicons
          name="lock-closed-outline"
          size={17}
          color="#666666"
          style={styles.authInputIcon}
        />
        <TextInput
          accessibilityLabel={label}
          value={value}
          onChangeText={onChangeText}
          placeholder={label}
          placeholderTextColor="#8a8a8a"
          secureTextEntry={!isVisible}
          autoCapitalize="none"
          style={styles.authInput}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isVisible ? "Hide password" : "Show password"}
          onPress={onToggleVisibility}
          style={styles.authVisibilityButton}
        >
          <Ionicons
            name={isVisible ? "eye-outline" : "eye-off-outline"}
            size={18}
            color="#666666"
          />
        </Pressable>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.authSafeArea} edges={["top", "bottom"]}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <ScrollView
        style={styles.authScroll}
        contentContainerStyle={styles.authContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            step === 1 ? "Back to log in" : "Go to previous reset step"
          }
          onPress={() => {
            if (step === 1) onBackToLogin();
            else {
              setStep((current) => current - 1);
              setStatusMessage("");
            }
          }}
          style={styles.authBackButton}
        >
          <Ionicons name="arrow-back" size={20} color="#444444" />
        </Pressable>
        <Text style={styles.authStepIndicator}>STEP {step} OF 3</Text>
        <Text style={styles.authTitle}>
          {step === 1
            ? "Forgot Password?"
            : step === 2
              ? "Check your email"
              : "Create new password"}
        </Text>
        <Text style={styles.authSubtitle}>
          {step === 1
            ? "Enter the email address linked to your account."
            : step === 2
              ? `Enter the 6-digit code for ${email}.`
              : "Choose a new password for your account."}
        </Text>

        <View style={styles.authForm}>
          {step === 1 ? (
            <View style={styles.authField}>
              <Text style={styles.authFieldLabel}>Email</Text>
              <View style={styles.authInputWrap}>
                <Ionicons
                  name="mail-outline"
                  size={17}
                  color="#666666"
                  style={styles.authInputIcon}
                />
                <TextInput
                  accessibilityLabel="Email"
                  value={email}
                  onChangeText={setEmail}
                  placeholder="Enter your email"
                  placeholderTextColor="#8a8a8a"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={styles.authInput}
                />
              </View>
            </View>
          ) : null}
          {step === 2 ? (
            <View style={styles.authField}>
              <Text style={styles.authFieldLabel}>Verification code</Text>
              <View style={styles.authInputWrap}>
                <TextInput
                  accessibilityLabel="6-digit verification code"
                  value={verificationCode}
                  onChangeText={setVerificationCode}
                  placeholder="Enter 6-digit code"
                  placeholderTextColor="#8a8a8a"
                  keyboardType="number-pad"
                  maxLength={6}
                  style={[styles.authInput, styles.authCodeInput]}
                />
              </View>
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  setStatusMessage("Code delivery is not connected yet.")
                }
                style={styles.authResendButton}
              >
                <Text style={styles.authForgotText}>Resend code</Text>
              </Pressable>
            </View>
          ) : null}
          {step === 3 ? (
            <>
              {renderPasswordField(
                "New password",
                newPassword,
                setNewPassword,
                showNewPassword,
                () => setShowNewPassword((current) => !current),
              )}
              {renderPasswordField(
                "Confirm new password",
                confirmPassword,
                setConfirmPassword,
                showConfirmPassword,
                () => setShowConfirmPassword((current) => !current),
              )}
            </>
          ) : null}
        </View>

        {statusMessage ? (
          <Text accessibilityRole="alert" style={styles.authStatusMessage}>
            {statusMessage}
          </Text>
        ) : null}

        <Pressable
          accessibilityRole="button"
          onPress={continueReset}
          style={styles.authPrimaryButton}
        >
          <Text style={styles.authPrimaryButtonText}>
            {step === 1
              ? "Send code"
              : step === 2
                ? "Verify code"
                : "Reset password"}
          </Text>
        </Pressable>

        <View style={styles.authFooter}>
          <Text style={styles.authFooterText}>Remembered your password? </Text>
          <Pressable
            accessibilityRole="button"
            onPress={onBackToLogin}
          >
            <Text style={styles.authFooterLink}>Log in</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function StoreCard({ store }) {
  return (
    <Pressable accessibilityRole="button" style={styles.storeCard}>
      <Image source={store.image} style={styles.storeImage} />
      <View style={styles.storeCopy}>
        <Text style={styles.storeTitle}>{store.name}</Text>
        <Text style={styles.mutedText}>{store.location}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color="#a1a1aa" />
    </Pressable>
  );
}

function StoreProductDetailScreen({
  product,
  isFavorite,
  onClose,
  onToggleFavorite,
}) {
  const [isAddedToBag, setIsAddedToBag] = useState(false);
  const [isDetailsVisible, setIsDetailsVisible] = useState(true);
  const sheetTranslateY = useRef(new Animated.Value(320)).current;

  useEffect(() => {
    if (!isDetailsVisible) return undefined;

    const animation = Animated.spring(sheetTranslateY, {
      toValue: 0,
      damping: 24,
      stiffness: 180,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [isDetailsVisible, sheetTranslateY]);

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

  const hideDetails = () => {
    Animated.timing(sheetTranslateY, {
      toValue: 400,
      duration: 180,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) setIsDetailsVisible(false);
    });
  };

  const showDetails = () => {
    sheetTranslateY.setValue(320);
    setIsDetailsVisible(true);
  };

  const sheetPanResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_event, gestureState) =>
          gestureState.dy > 6 &&
          Math.abs(gestureState.dy) > Math.abs(gestureState.dx),
        onPanResponderMove: (_event, gestureState) => {
          sheetTranslateY.setValue(Math.max(0, gestureState.dy));
        },
        onPanResponderRelease: (_event, gestureState) => {
          if (gestureState.dy > 120 || gestureState.vy > 1.1) {
            hideDetails();
            return;
          }

          Animated.spring(sheetTranslateY, {
            toValue: 0,
            damping: 24,
            stiffness: 180,
            useNativeDriver: true,
          }).start();
        },
      }),
    [hideDetails, sheetTranslateY],
  );

  return (
    <SafeAreaView style={styles.productDetailScreen} edges={["top", "bottom"]}>
      <StatusBar barStyle="dark-content" backgroundColor="#fcebed" />
      <View style={styles.productDetailHero}>
        <View style={styles.productDetailImageFrame} pointerEvents="none">
          <Image
            source={product.image}
            style={StyleSheet.absoluteFill}
            resizeMode="contain"
          />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to store"
          onPress={onClose}
          style={styles.productDetailBackButton}
        >
          <Ionicons name="close" size={22} color="#ffffff" />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            isDetailsVisible ? "Hide product details" : "Show product details"
          }
          accessibilityState={{ expanded: isDetailsVisible }}
          onPress={isDetailsVisible ? hideDetails : showDetails}
          style={styles.productDetailToggleButton}
        >
          <Ionicons
            name={isDetailsVisible ? "chevron-down" : "chevron-up"}
            size={21}
            color="#ffffff"
          />
        </Pressable>
      </View>
      {isDetailsVisible ? (
        <Animated.View
          style={[
            styles.productDetailPanel,
            { transform: [{ translateY: sheetTranslateY }] },
          ]}
          {...sheetPanResponder.panHandlers}
        >
          <View style={styles.productDetailHandle} />
          <View style={styles.productDetailCopy}>
            <View style={styles.productDetailCategoryRow}>
              <Text style={styles.productDetailCategory}>
                {product.category}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  isFavorite
                    ? `Remove ${product.title} from favorites`
                    : `Add ${product.title} to favorites`
                }
                accessibilityState={{ selected: isFavorite }}
                onPress={onToggleFavorite}
                style={styles.productDetailFavoriteButton}
              >
                <Ionicons
                  name={isFavorite ? "heart" : "heart-outline"}
                  size={21}
                  color={isFavorite ? "#e11d48" : "#18181b"}
                />
              </Pressable>
            </View>
            <Text style={styles.productDetailTitle}>{product.title}</Text>
            <Text style={styles.productDetailDescription}>
              A curated pick from our {product.category.toLowerCase()}{" "}
              collection, selected to elevate your everyday style.
            </Text>
            <View style={styles.productDetailPriceRow}>
              <Text style={styles.productDetailPriceLabel}>Price</Text>
              <Text style={styles.productDetailPrice}>
                ${product.price.toFixed(2)}
              </Text>
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: isAddedToBag }}
            onPress={() => setIsAddedToBag(true)}
            style={styles.productDetailAddButton}
          >
            <Text style={styles.productDetailAddButtonText}>
              {isAddedToBag ? "Added to Cart" : "Add to Cart"}
            </Text>
          </Pressable>
        </Animated.View>
      ) : null}
    </SafeAreaView>
  );
}

const createActions = [
  {
    id: "product",
    title: "Upload a product",
    description: "Add product details, pricing, and delivery options.",
    icon: "cube-outline",
  },
  {
    id: "live",
    title: "Go live",
    description: "Set up a live session and choose what to sell.",
    icon: "radio-outline",
  },
  {
    id: "advertise",
    title: "Advertise",
    description: "Plan an ad campaign for one of your products.",
    icon: "megaphone-outline",
  },
];

const liveCategories = ["Fashion", "Beauty", "Home", "Technology", "Lifestyle"];
const liveAgeLimits = ["No age restriction", "13+", "16+", "18+"];
const deliveryOptions = ["Home delivery", "Pickup", "Courier"];
const subscriptionPlans = [
  {
    id: "basic",
    name: "Recruit Basic",
    monthlyPrice: 16,
    annualPrice: 16,
    description:
      "Get started with essential tools to manage your team efficiently.",
    features: [
      "Access to core HR features",
      "Employee record management",
      "Basic reporting tools",
      "Manage up to 10 team members",
    ],
  },
  {
    id: "talent",
    name: "Talent Pro",
    monthlyPrice: 29,
    annualPrice: 19,
    badge: "Save 15%",
    description:
      "A comprehensive solution for growing teams, offering enhanced features.",
    features: [
      "Access to core HR features",
      "Employee record management",
      "Basic reporting tools",
      "Manage up to 10 team members",
      "Track employee attendance",
      "Assign and monitor tasks",
    ],
  },
  {
    id: "master",
    name: "HR Master",
    monthlyPrice: 35,
    annualPrice: 35,
    popular: true,
    description:
      "Maximize team performance with premium tools and full customization.",
    features: [
      "Access to core HR features",
      "Employee record management",
      "Basic reporting tools",
      "Manage up to 10 team members",
      "Track employee attendance",
      "Assign and monitor tasks",
      "Email support",
    ],
  },
];

function CreateActionSheet({ onClose, insets }) {
  const { height: windowHeight } = useWindowDimensions();
  const [activeAction, setActiveAction] = useState(null);
  const [form, setForm] = useState({
    productName: "",
    price: "",
    affiliateLink: "",
    liveName: "",
    liveProduct: "",
    liveRules: "",
    ageLimit: "",
    views: "",
    totalCost: "",
  });
  const [liveCategory, setLiveCategory] = useState("");
  const [deliveryMethods, setDeliveryMethods] = useState([]);
  const [acceptedLiveRules, setAcceptedLiveRules] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const sheetTranslateY = useRef(new Animated.Value(520)).current;

  const closeSheet = useCallback(() => {
    Animated.timing(sheetTranslateY, {
      toValue: 520,
      duration: 200,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) onClose();
    });
  }, [onClose, sheetTranslateY]);

  useEffect(() => {
    const animation = Animated.spring(sheetTranslateY, {
      toValue: 0,
      damping: 24,
      stiffness: 180,
      useNativeDriver: true,
    });
    animation.start();

    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        if (isCameraOpen) {
          setIsCameraOpen(false);
          return true;
        }
        closeSheet();
        return true;
      },
    );

    return () => {
      animation.stop();
      subscription.remove();
    };
  }, [closeSheet, isCameraOpen, sheetTranslateY]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_event, gestureState) =>
          gestureState.dy > 6 &&
          Math.abs(gestureState.dy) > Math.abs(gestureState.dx),
        onPanResponderMove: (_event, gestureState) => {
          sheetTranslateY.setValue(Math.max(0, gestureState.dy));
        },
        onPanResponderRelease: (_event, gestureState) => {
          if (gestureState.dy > 120 || gestureState.vy > 1.1) {
            closeSheet();
            return;
          }

          Animated.spring(sheetTranslateY, {
            toValue: 0,
            damping: 24,
            stiffness: 180,
            useNativeDriver: true,
          }).start();
        },
      }),
    [closeSheet, sheetTranslateY],
  );

  const updateForm = (field, value) =>
    setForm((current) => ({ ...current, [field]: value }));

  const toggleDeliveryMethod = (method) => {
    setDeliveryMethods((current) =>
      current.includes(method)
        ? current.filter((item) => item !== method)
        : [...current, method],
    );
  };

  const openLiveCamera = async () => {
    const permission = cameraPermission?.granted
      ? cameraPermission
      : await requestCameraPermission();

    if (permission.granted) {
      setIsCameraOpen(true);
      return;
    }

    Alert.alert(
      "Camera access needed",
      "Allow camera access to open the live camera.",
    );
  };

  const canGoLive =
    form.liveName.trim().length > 0 &&
    liveCategory.length > 0 &&
    form.liveRules.trim().length > 0 &&
    form.ageLimit.length > 0 &&
    acceptedLiveRules;

  const renderField = (label, field, placeholder, options = {}) => (
    <View style={styles.createField}>
      <Text style={styles.createFieldLabel}>
        {label}
        {options.optional ? (
          <Text style={styles.createOptionalLabel}> (optional)</Text>
        ) : null}
      </Text>
      <TextInput
        accessibilityLabel={label}
        value={form[field]}
        onChangeText={(value) => updateForm(field, value)}
        placeholder={placeholder}
        placeholderTextColor="#a1a1aa"
        style={[
          styles.createInput,
          options.multiline && styles.createMultilineInput,
        ]}
        keyboardType={options.keyboardType}
        autoCapitalize={options.autoCapitalize || "sentences"}
        multiline={options.multiline}
      />
    </View>
  );

  const renderActionForm = () => {
    if (activeAction === "product") {
      return (
        <>
          {renderField("Product name", "productName", "Name your product")}
          {renderField("Product price", "price", "0.00", {
            keyboardType: "decimal-pad",
          })}
          <View style={styles.createField}>
            <Text style={styles.createFieldLabel}>Delivery methods</Text>
            <View style={styles.createChipList}>
              {deliveryOptions.map((method) => {
                const isSelected = deliveryMethods.includes(method);
                return (
                  <Pressable
                    key={method}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => toggleDeliveryMethod(method)}
                    style={[
                      styles.createChip,
                      isSelected && styles.createChipSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.createChipText,
                        isSelected && styles.createChipTextSelected,
                      ]}
                    >
                      {method}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
          {renderField(
            "Affiliate link",
            "affiliateLink",
            "Paste an affiliate URL",
            { optional: true, autoCapitalize: "none" },
          )}
        </>
      );
    }

    if (activeAction === "live") {
      return (
        <>
          {renderField("Live name", "liveName", "Give your live a title")}
          <View style={styles.createField}>
            <Text style={styles.createFieldLabel}>Live category</Text>
            <View style={styles.createChipList}>
              {liveCategories.map((category) => {
                const isSelected = liveCategory === category;
                return (
                  <Pressable
                    key={category}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => setLiveCategory(category)}
                    style={[
                      styles.createChip,
                      isSelected && styles.createChipSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.createChipText,
                        isSelected && styles.createChipTextSelected,
                      ]}
                    >
                      {category}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
          {renderField(
            "Product to sell",
            "liveProduct",
            "Choose or name a product",
            { optional: true },
          )}
          <View style={styles.createField}>
            <Text style={styles.createFieldLabel}>Age limit</Text>
            <View style={styles.createChipList}>
              {liveAgeLimits.map((ageLimit) => {
                const isSelected = form.ageLimit === ageLimit;
                return (
                  <Pressable
                    key={ageLimit}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => updateForm("ageLimit", ageLimit)}
                    style={[
                      styles.createChip,
                      isSelected && styles.createChipSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.createChipText,
                        isSelected && styles.createChipTextSelected,
                      ]}
                    >
                      {ageLimit}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
          {renderField(
            "Custom live rules",
            "liveRules",
            "Add rules viewers should follow",
            { multiline: true },
          )}
          <View style={styles.createField}>
            <Text style={styles.createFieldLabel}>Live-selling rules</Text>
            <Text style={styles.createRulesText}>
              • Describe products accurately{"\n"}
              • Keep interactions respectful{"\n"}
              • Follow Vibes' community guidelines
            </Text>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: acceptedLiveRules }}
              onPress={() => setAcceptedLiveRules((current) => !current)}
              style={styles.createRulesAgreement}
            >
              <Ionicons
                name={
                  acceptedLiveRules
                    ? "checkbox"
                    : "square-outline"
                }
                size={20}
                color={acceptedLiveRules ? BRAND_COLOR : "#71717a"}
              />
              <Text style={styles.createRulesAgreementText}>
                I agree to the live-selling rules
              </Text>
            </Pressable>
          </View>
          {canGoLive ? (
            <Pressable
              accessibilityRole="button"
              onPress={openLiveCamera}
              style={styles.createSubmitButton}
            >
              <Text style={styles.createSubmitButtonText}>Go Live</Text>
            </Pressable>
          ) : null}
        </>
      );
    }

    return (
      <>
        {renderField("Product name", "productName", "Product to advertise")}
        {renderField("Number of views", "views", "e.g. 5,000", {
          keyboardType: "number-pad",
        })}
        {renderField("Total cost", "totalCost", "0.00", {
          keyboardType: "decimal-pad",
        })}
      </>
    );
  };

  const currentAction = createActions.find(
    (action) => action.id === activeAction,
  );
  const sheetHeight = activeAction
    ? Math.min(windowHeight * 0.82, 660)
    : 360;

  return (
    <View style={styles.createSheetOverlay}>
      {isCameraOpen ? (
        <View style={styles.liveCameraScreen}>
          <CameraView style={StyleSheet.absoluteFill} facing="back" />
          <View
            style={[
              styles.liveCameraHeader,
              { paddingTop: insets.top + 12 },
            ]}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Return to Go Live form"
              onPress={() => setIsCameraOpen(false)}
              style={styles.liveCameraCloseButton}
            >
              <Ionicons name="chevron-back" size={22} color="#ffffff" />
            </Pressable>
            <Text style={styles.liveCameraTitle}>Live camera</Text>
            <View style={styles.liveCameraHeaderSpacer} />
          </View>
        </View>
      ) : (
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close create menu"
            onPress={closeSheet}
            style={[StyleSheet.absoluteFill, styles.createSheetBackdrop]}
          />
          <Animated.View
            style={[
              styles.createSheet,
              {
                height: sheetHeight,
                paddingBottom: Math.max(insets.bottom, 18),
                transform: [{ translateY: sheetTranslateY }],
              },
            ]}
            {...panResponder.panHandlers}
          >
            <View style={styles.createSheetDragArea}>
              <View style={styles.createSheetHandle} />
            </View>
            <View style={styles.createSheetHeader}>
              {currentAction ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Back to create options"
                  onPress={() => setActiveAction(null)}
                  style={styles.createSheetHeaderButton}
                >
                  <Ionicons name="chevron-back" size={21} color="#18181b" />
                </Pressable>
              ) : (
                <View style={styles.createSheetHeaderButton} />
              )}
              <View style={styles.createSheetHeaderCopy}>
                <Text style={styles.createSheetTitle}>
                  {currentAction ? currentAction.title : "Create"}
                </Text>
                <Text style={styles.createSheetSubtitle}>
                  {currentAction
                    ? currentAction.description
                    : "What would you like to do?"}
                </Text>
              </View>
            </View>
            <ScrollView
              style={styles.createSheetScroll}
              contentContainerStyle={styles.createSheetContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {currentAction ? (
                renderActionForm()
              ) : (
                <View style={styles.createActionList}>
                  {createActions.map((action) => (
                    <Pressable
                      key={action.id}
                      accessibilityRole="button"
                      onPress={() => setActiveAction(action.id)}
                      style={styles.createActionRow}
                    >
                      <View style={styles.createActionIcon}>
                        <Ionicons
                          name={action.icon}
                          size={22}
                          color={BRAND_COLOR}
                        />
                      </View>
                      <View style={styles.createActionCopy}>
                        <Text style={styles.createActionTitle}>
                          {action.title}
                        </Text>
                        <Text style={styles.createActionDescription}>
                          {action.description}
                        </Text>
                      </View>
                      <Ionicons
                        name="chevron-forward"
                        size={18}
                        color="#a1a1aa"
                      />
                    </Pressable>
                  ))}
                </View>
              )}
            </ScrollView>
          </Animated.View>
        </>
      )}
    </View>
  );
}

function BottomNavigationTab({ tab, isActive, onPress }) {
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
        color={isActive ? BRAND_COLOR : "#71717a"}
      />
      <Text style={[styles.tabLabel, isActive && styles.activeTabLabel]}>
        {tab.label}
      </Text>
    </Pressable>
  );
}

function ProfileRow({ icon, label }) {
  return (
    <Pressable accessibilityRole="button" style={styles.profileRow}>
      <View style={styles.profileRowIcon}>
        <Ionicons name={icon} size={18} color="#3f3a35" />
      </View>
      <Text style={styles.profileRowLabel}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color="#57534e" />
    </Pressable>
  );
}

export default function Home() {
  const { width: viewportWidth } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState("Home");
  const [authMode, setAuthMode] = useState("login");
  const [showAuth, setShowAuth] = useState(true);
  const [authEmail, setAuthEmail] = useState("");
  const [showProfileSettings, setShowProfileSettings] = useState(false);
  const [firstName, setFirstName] = useState("Vibes");
  const [lastName, setLastName] = useState("User");
  const [profileEmail, setProfileEmail] = useState("user@vibes.app");
  const [gender, setGender] = useState("Male");
  const [showGenderOptions, setShowGenderOptions] = useState(false);
  const [showStoreFilters, setShowStoreFilters] = useState(false);
  const [storePriceFilter, setStorePriceFilter] = useState("all");
  const [storeSearch, setStoreSearch] = useState("");
  const [storeCategory, setStoreCategory] = useState("all");
  const [favoriteProducts, setFavoriteProducts] = useState(() => new Set());
  const [showSplash, setShowSplash] = useState(true);
  const [recommendationType, setRecommendationType] = useState("Lives");
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeVideo, setActiveVideo] = useState(null);
  const [selectedTrade, setSelectedTrade] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isCreateSheetVisible, setIsCreateSheetVisible] = useState(false);
  const [search, setSearch] = useState("");
  const [searchHistory, setSearchHistory] = useState(initialSearchHistory);
  const carouselRef = useRef(null);
  const splashOpacity = useRef(new Animated.Value(0)).current;
  const splashScale = useRef(new Animated.Value(0.82)).current;
  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 100,
  }).current;
  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    const visibleTrade = viewableItems.find(({ isViewable }) => isViewable)?.item;

    setActiveVideo((current) => {
      if (!visibleTrade) {
        return current?.type === "feed" ? null : current;
      }

      return { type: "feed", id: visibleTrade.id };
    });
  }).current;

  useEffect(() => {
    setActiveVideo(null);
  }, [activeTab]);

  useEffect(() => {
    const animation = Animated.sequence([
      Animated.parallel([
        Animated.timing(splashOpacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(splashScale, {
          toValue: 1,
          damping: 14,
          stiffness: 150,
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(600),
      Animated.parallel([
        Animated.timing(splashOpacity, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(splashScale, {
          toValue: 1.06,
          duration: 250,
          useNativeDriver: true,
        }),
      ]),
    ]);

    animation.start(({ finished }) => {
      if (finished) setShowSplash(false);
    });
    return () => animation.stop();
  }, [splashOpacity, splashScale]);

  const recommendations = recommendationType === "Lives" ? liveTrades : stores;
  const filteredSearchProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return storeProducts.filter((product) =>
      `${product.title} ${product.category}`.toLowerCase().includes(query),
    );
  }, [search]);
  const recordSearch = (query) => {
    const value = query.trim();
    if (!value) return;
    setSearchHistory((current) => [
      value,
      ...current.filter(
        (item) => item.toLowerCase() !== value.toLowerCase(),
      ),
    ].slice(0, 4));
  };
  const selectedStorePriceRange =
    storePriceRanges.find((range) => range.value === storePriceFilter) ??
    storePriceRanges[0];
  const filteredStoreProducts = storeProducts.filter(
    (product) =>
      product.price >= selectedStorePriceRange.min &&
      product.price <= selectedStorePriceRange.max &&
      (storeCategory === "all" || product.category === storeCategory) &&
      product.title.toLowerCase().includes(storeSearch.trim().toLowerCase()),
  );

  const selectRecommendationType = (type) => {
    setRecommendationType(type);
    setActiveIndex(0);
  };

  const selectRecommendation = (index) => {
    setActiveIndex(index);
    carouselRef.current?.scrollTo({
      x: index * viewportWidth,
      animated: true,
    });
  };

  const renderHomeHeader = () => (
    <>
      <View style={styles.section}>
        <SectionTitle
          action={
            <View style={styles.segmentedControl}>
              {["Lives", "Stores"].map((type) => (
                <Pressable
                  key={type}
                  accessibilityRole="button"
                  accessibilityState={{ selected: recommendationType === type }}
                  onPress={() => selectRecommendationType(type)}
                  style={[
                    styles.segment,
                    recommendationType === type && styles.activeSegment,
                  ]}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      recommendationType === type && styles.activeSegmentText,
                    ]}
                  >
                    {type}
                  </Text>
                </Pressable>
              ))}
            </View>
          }
        >
          Recommended for you
        </SectionTitle>

        <ScrollView
          key={recommendationType}
          ref={carouselRef}
          horizontal
          pagingEnabled
          nestedScrollEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={({ nativeEvent }) => {
            const index = Math.round(
              nativeEvent.contentOffset.x / viewportWidth,
            );
            setActiveIndex(Math.min(index, recommendations.length - 1));
          }}
        >
          {recommendations.map((item) => (
            <View
              key={item.id}
              style={[styles.carouselPage, { width: viewportWidth }]}
            >
              <View style={styles.featuredFrame}>
                <View style={[styles.featuredBack, styles.featuredBackOne]} />
                <View style={[styles.featuredBack, styles.featuredBackTwo]} />
                <Pressable
                  accessibilityRole={
                    recommendationType === "Lives" ? "button" : undefined
                  }
                  accessibilityLabel={
                    recommendationType === "Lives"
                      ? `Watch ${item.host}'s live video and comments`
                      : undefined
                  }
                  onPress={
                    recommendationType === "Lives"
                      ? () => {
                          setActiveVideo(null);
                          setSelectedTrade(item);
                        }
                      : undefined
                  }
                  style={styles.featuredImage}
                >
                  {recommendationType === "Lives" ? (
                    <Image
                      source={item.thumbnail}
                      style={StyleSheet.absoluteFill}
                      resizeMode="cover"
                    />
                  ) : (
                    <Image
                      source={item.image}
                      style={StyleSheet.absoluteFill}
                      resizeMode="cover"
                    />
                  )}
                  <View style={styles.featuredShade} />
                  {recommendationType === "Lives" ? (
                    <>
                      <Text style={styles.liveBadge}>LIVE</Text>
                      <View style={styles.featuredViewerBadge}>
                        <Ionicons
                          name="eye-outline"
                          size={14}
                          color="#ffffff"
                        />
                        <Text style={styles.viewerText}>
                          {item.viewers.toLocaleString()} watching
                        </Text>
                      </View>
                    </>
                  ) : null}
                </Pressable>
              </View>
            </View>
          ))}
        </ScrollView>

        <View style={styles.pagination}>
          {recommendations.map((item, index) => (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              accessibilityLabel={`Show recommendation ${index + 1}`}
              onPress={() => selectRecommendation(index)}
              style={[
                styles.paginationDot,
                index === activeIndex && styles.activePaginationDot,
              ]}
            />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <SectionTitle>Live now</SectionTitle>
      </View>
    </>
  );

  const renderHome = () => (
    <FlatList
      data={liveTrades}
      extraData={activeVideo}
      keyExtractor={(item) => String(item.id)}
      renderItem={({ item }) => (
        <LiveCard
          trade={item}
          isActive={
            activeVideo?.type === "feed" && activeVideo.id === item.id
          }
          onPress={() => {
            setActiveVideo(null);
            setSelectedTrade(item);
          }}
        />
      )}
      ListHeaderComponent={renderHomeHeader()}
      onViewableItemsChanged={onViewableItemsChanged}
      viewabilityConfig={viewabilityConfig}
      initialNumToRender={2}
      maxToRenderPerBatch={2}
      windowSize={3}
      removeClippedSubviews
      style={styles.scrollView}
      contentContainerStyle={[
        styles.scrollContent,
        {
          paddingBottom: showProfileSettings
            ? 24 + insets.bottom
            : 92 + insets.bottom,
        },
      ]}
      showsVerticalScrollIndicator={false}
    />
  );

  const renderContent = () => {
    if (activeTab === "Profile" && showProfileSettings) {
      return (
        <View style={styles.profileSettingsContent}>
          <View style={styles.profileSettingsAvatarWrap}>
            <View style={styles.profileSettingsAvatar}>
              <Text style={styles.profileAvatarInitials}>
                {`${firstName[0] || ""}${lastName[0] || ""}`.toUpperCase()}
              </Text>
            </View>
            <View style={styles.profileCameraBadge}>
              <Ionicons name="camera-outline" size={16} color="#18181b" />
            </View>
          </View>

          <View style={styles.profileForm}>
            <View style={styles.nameFields}>
              <View style={styles.profileFieldHalf}>
                <Text style={styles.profileFieldLabel}>First Name</Text>
                <TextInput
                  accessibilityLabel="First name"
                  value={firstName}
                  onChangeText={setFirstName}
                  style={styles.profileFieldInput}
                  placeholder="First Name"
                  placeholderTextColor="#a1a1aa"
                />
              </View>
              <View style={styles.profileFieldHalf}>
                <Text style={styles.profileFieldLabel}>Last Name</Text>
                <TextInput
                  accessibilityLabel="Last name"
                  value={lastName}
                  onChangeText={setLastName}
                  style={styles.profileFieldInput}
                  placeholder="Last Name"
                  placeholderTextColor="#a1a1aa"
                />
              </View>
            </View>

            <Text style={styles.profileFieldLabel}>Gender</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Gender: ${gender}`}
              onPress={() => setShowGenderOptions((current) => !current)}
              style={styles.profileFieldInput}
            >
              <Text style={styles.profileFieldValue}>{gender}</Text>
              <Ionicons
                name={showGenderOptions ? "chevron-up" : "chevron-down"}
                size={18}
                color="#3f3f46"
              />
            </Pressable>
            {showGenderOptions ? (
              <View style={styles.genderOptions}>
                {["Male", "Female", "Nonbinary"].map((option) => (
                  <Pressable
                    key={option}
                    accessibilityRole="button"
                    accessibilityState={{ selected: gender === option }}
                    onPress={() => {
                      setGender(option);
                      setShowGenderOptions(false);
                    }}
                    style={styles.genderOption}
                  >
                    <Text style={styles.profileFieldValue}>{option}</Text>
                    <Ionicons
                      name={
                        gender === option
                          ? "radio-button-on"
                          : "radio-button-off"
                      }
                      size={19}
                      color={gender === option ? BRAND_COLOR : "#52525b"}
                    />
                  </Pressable>
                ))}
              </View>
            ) : null}

            <Text style={styles.profileFieldLabel}>Email</Text>
            <TextInput
              accessibilityLabel="Email address"
              value={profileEmail}
              onChangeText={setProfileEmail}
              style={styles.profileFieldInput}
              placeholder="Email Address"
              placeholderTextColor="#a1a1aa"
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={() => setShowProfileSettings(false)}
            style={styles.profileUpdateButton}
          >
            <Text style={styles.profileUpdateButtonText}>Update</Text>
          </Pressable>
        </View>
      );
    }

    if (activeTab === "Search") {
      const searchQuery = search.trim();
      const searchProducts = filteredSearchProducts;
      const productCardWidth = (viewportWidth - 26) / 2;

      return (
        <View style={styles.searchScreen}>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={19} color="#71717a" />
            <TextInput
              accessibilityLabel="Search products"
              placeholder="Black hoodies"
              placeholderTextColor="#a1a1aa"
              value={search}
              onChangeText={setSearch}
              onSubmitEditing={() => recordSearch(search)}
              style={styles.searchBarInput}
              returnKeyType="search"
              autoCorrect={false}
            />
          </View>

          {!searchQuery ? (
            <View style={styles.recentSearchSection}>
              <Text style={styles.recentSearchHeading}>Recent search</Text>
              {searchHistory.map((item) => (
                <Pressable
                  key={item}
                  accessibilityRole="button"
                  accessibilityLabel={`Search for ${item}`}
                  onPress={() => {
                    setSearch(item);
                    recordSearch(item);
                  }}
                  style={styles.recentSearchRow}
                >
                  <Text style={styles.recentSearchText}>{item}</Text>
                  <Ionicons
                    name="chevron-forward"
                    size={16}
                    color="#727272"
                  />
                </Pressable>
              ))}
            </View>
          ) : null}

          <Text style={styles.searchSectionHeading}>
            {searchQuery ? "Search results" : "Recently viewed"}
          </Text>
          {searchProducts.length ? (
            <View style={styles.searchProductGrid}>
              {searchProducts.map((product) => (
                <View
                  key={product.id}
                  style={[
                    styles.searchProductCard,
                    { width: productCardWidth },
                  ]}
                >
                  <View
                    style={[
                      styles.searchProductImageFrame,
                      { height: productCardWidth },
                    ]}
                  >
                    <Image
                      source={product.image}
                      style={styles.searchProductImage}
                      resizeMode="cover"
                    />
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`${
                        favoriteProducts.has(product.id)
                          ? "Remove from"
                          : "Add to"
                      } favorites: ${product.title}`}
                      accessibilityState={{
                        selected: favoriteProducts.has(product.id),
                      }}
                      onPress={() =>
                        setFavoriteProducts((current) => {
                          const next = new Set(current);
                          if (next.has(product.id)) next.delete(product.id);
                          else next.add(product.id);
                          return next;
                        })
                      }
                      style={styles.searchFavoriteButton}
                    >
                      <Ionicons
                        name={
                          favoriteProducts.has(product.id)
                            ? "heart"
                            : "heart-outline"
                        }
                        size={18}
                        color={
                          favoriteProducts.has(product.id)
                            ? "#e11d48"
                            : "#71717a"
                        }
                      />
                    </Pressable>
                  </View>
                  <Text style={styles.searchMerchantName}>Vibes Marketplace</Text>
                  <Text numberOfLines={1} style={styles.searchProductTitle}>
                    {product.title}
                  </Text>
                  <View style={styles.searchRatingRow}>
                    {[0, 1, 2, 3].map((star) => (
                      <Ionicons
                        key={star}
                        name="star"
                        size={12}
                        color="#18181b"
                      />
                    ))}
                    <Ionicons
                      name="star-half"
                      size={12}
                      color="#18181b"
                    />
                    <Text style={styles.searchRatingText}>4.2 (12)</Text>
                  </View>
                  <Text style={styles.searchProductPrice}>
                    ${product.price}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.emptyText}>
              No products match your search.
            </Text>
          )}
        </View>
      );
    }

    if (activeTab === "Store") {
      return (
        <View style={styles.storeScreen}>
          <View style={styles.storeSearchBar}>
            <Ionicons name="search" size={19} color="#52525b" />
            <TextInput
              accessibilityLabel="Search store products"
              value={storeSearch}
              onChangeText={setStoreSearch}
              placeholder="Search for products..."
              placeholderTextColor="#8a8988"
              style={styles.storeSearchInput}
              returnKeyType="search"
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Toggle store filters"
              accessibilityState={{ expanded: showStoreFilters }}
              onPress={() => setShowStoreFilters((current) => !current)}
              style={styles.storeFilterButton}
            >
              <Ionicons
                name={showStoreFilters ? "close" : "options-outline"}
                size={20}
                color="#ffffff"
              />
            </Pressable>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.storeCategories}
          >
            {storeCategories.map((category) => {
              const isSelected = storeCategory === category.value;
              return (
                <Pressable
                  key={category.value}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => setStoreCategory(category.value)}
                  style={[
                    styles.storeCategoryChip,
                    isSelected && styles.storeCategoryChipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.storeCategoryText,
                      isSelected && styles.storeCategoryTextActive,
                    ]}
                  >
                    {category.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
          {showStoreFilters ? (
            <View style={styles.storeFilterPanel}>
              <Text style={styles.storeFilterTitle}>Price</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.storeFilterOptions}
              >
                {storePriceRanges.map((range) => {
                  const isSelected = storePriceFilter === range.value;
                  return (
                    <Pressable
                      key={range.value}
                      accessibilityRole="button"
                      accessibilityState={{ selected: isSelected }}
                      onPress={() => setStorePriceFilter(range.value)}
                      style={[
                        styles.storeFilterChip,
                        isSelected && styles.storeFilterChipActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.storeFilterChipText,
                          isSelected && styles.storeFilterChipTextActive,
                        ]}
                      >
                        {range.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          ) : null}

          {filteredStoreProducts.length ? (
            <View style={styles.storeProductGrid}>
              {filteredStoreProducts.map((product) => (
                <View
                  key={product.id}
                  style={[
                    styles.storeProductCard,
                    {
                      width: (viewportWidth - 44) / 2,
                      height: ((viewportWidth - 44) / 2) * 1.2,
                    },
                  ]}
                >
                  <Image
                    source={product.image}
                    style={styles.storeProductImage}
                    resizeMode="cover"
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`View ${product.title}`}
                    onPress={() => setSelectedProduct(product)}
                    style={StyleSheet.absoluteFill}
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${
                      favoriteProducts.has(product.id)
                        ? "Remove from"
                        : "Add to"
                    } favorites: ${product.title}`}
                    accessibilityState={{
                      selected: favoriteProducts.has(product.id),
                    }}
                    onPress={() =>
                      setFavoriteProducts((current) => {
                        const next = new Set(current);
                        if (next.has(product.id)) next.delete(product.id);
                        else next.add(product.id);
                        return next;
                      })
                    }
                    style={styles.storeFavoriteButton}
                  >
                    <Ionicons
                      name={
                        favoriteProducts.has(product.id)
                          ? "heart"
                          : "heart-outline"
                      }
                      size={19}
                      color={
                        favoriteProducts.has(product.id) ? "#e11d48" : "#52525b"
                      }
                    />
                  </Pressable>
                  <View style={styles.storeProductOverlay}>
                    <Text style={styles.storeProductTitle} numberOfLines={1}>
                      {product.title}
                    </Text>
                    <Text style={styles.storeProductPrice}>
                      ${product.price.toFixed(2)}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.storeEmptyText}>
              No store items match this price range.
            </Text>
          )}
        </View>
      );
    }

    return (
      <View style={styles.profileScreen}>
        <View style={styles.profileHero}>
          <View style={styles.profileAvatar}>
            <Text style={styles.profileAvatarInitials}>
              {`${firstName[0] || ""}${lastName[0] || ""}`.toUpperCase()}
            </Text>
          </View>
          <Text style={styles.profileName}>
            {firstName} {lastName}
          </Text>
          <Text style={styles.profileEmail}>{profileEmail}</Text>
          <View style={styles.profileStats}>
            <View style={styles.profileStat}>
              <Text style={styles.profileStatValue}>0</Text>
              <Text style={styles.profileStatLabel}>Followers</Text>
            </View>
            <View style={styles.profileStat}>
              <Text style={styles.profileStatValue}>$0.00</Text>
              <Text style={styles.profileStatLabel}>Balance</Text>
            </View>
            <View style={styles.profileStat}>
              <Text style={styles.profileStatValue}>0</Text>
              <Text style={styles.profileStatLabel}>Subscribers</Text>
            </View>
          </View>
        </View>
        <View style={styles.profileGroups}>
          <View style={styles.profileGroup}>
            <Text style={styles.profileGroupTitle}>Account</Text>
            <ProfileRow icon="card-outline" label="Subscription" />
            <ProfileRow icon="analytics-outline" label="Analytics" />
            <ProfileRow icon="chatbubble-outline" label="Messages" />
            <ProfileRow icon="shield-checkmark-outline" label="Privacy" />
          </View>
          <View style={styles.profileGroup}>
            <Text style={styles.profileGroupTitle}>Preferences</Text>
            <ProfileRow icon="color-palette-outline" label="Themes" />
            <ProfileRow icon="link-outline" label="Connections" />
            <ProfileRow icon="people-outline" label="Affiliates" />
          </View>
        </View>
      </View>
    );
  };

  if (selectedProduct) {
    return (
      <StoreProductDetailScreen
        key={selectedProduct.id}
        product={selectedProduct}
        isFavorite={favoriteProducts.has(selectedProduct.id)}
        onClose={() => setSelectedProduct(null)}
        onToggleFavorite={() =>
          setFavoriteProducts((current) => {
            const next = new Set(current);
            if (next.has(selectedProduct.id)) next.delete(selectedProduct.id);
            else next.add(selectedProduct.id);
            return next;
          })
        }
      />
    );
  }

  if (selectedTrade) {
    const product = storeProducts.find(
      (item) => item.id === selectedTrade.productId,
    );
    return (
      <LiveTradeScreen
        key={selectedTrade.id}
        trade={selectedTrade}
        product={product}
        onClose={() => setSelectedTrade(null)}
        onPurchase={(item) => {
          setSelectedTrade(null);
          setSelectedProduct(item);
        }}
        onNavigateTrade={(direction) => {
          const currentIndex = liveTrades.findIndex(
            (item) => item.id === selectedTrade.id,
          );
          const nextTrade = liveTrades[currentIndex + direction];
          if (nextTrade) {
            setActiveVideo(null);
            setSelectedTrade(nextTrade);
          }
        }}
        insets={insets}
      />
    );
  }

  if (showSplash) {
    return (
      <View style={styles.splashScreen}>
        <StatusBar barStyle="light-content" backgroundColor={BRAND_COLOR} />
        <Animated.Text
          style={[
            styles.splashWordmark,
            {
              opacity: splashOpacity,
              transform: [{ scale: splashScale }],
            },
          ]}
        >
          Vibes
        </Animated.Text>
      </View>
    );
  }

  if (showAuth) {
    if (authMode === "reset") {
      return (
        <PasswordResetScreen
          initialEmail={authEmail}
          onBackToLogin={() => setAuthMode("login")}
        />
      );
    }

    return (
      <AuthScreen
        mode={authMode}
        initialEmail={authEmail}
        onModeChange={setAuthMode}
        onContinueAsGuest={() => setShowAuth(false)}
        onForgotPassword={(email) => {
          setAuthEmail(email);
          setAuthMode("reset");
        }}
      />
    );
  }

  return (
    <View style={styles.appRoot}>
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <StatusBar
          barStyle="dark-content"
          backgroundColor="#ffffff"
        />
        {activeTab !== "Home" &&
        activeTab !== "Store" &&
        activeTab !== "Search" ? (
          <View
            style={[
              styles.topBar,
              activeTab === "Profile" && styles.profileTopBar,
              showProfileSettings && styles.profileSettingsTopBar,
            ]}
          >
            {showProfileSettings ? (
              <>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Back to profile"
                  onPress={() => setShowProfileSettings(false)}
                  style={styles.profileBackButton}
                >
                  <Ionicons name="chevron-back" size={21} color="#18181b" />
                </Pressable>
                <Text style={styles.profileSettingsTitle}>Profile Settings</Text>
                <View style={styles.profileBackButton} />
              </>
            ) : (
              <>
                <Text style={styles.topBarTitle}>{activeTab}</Text>
                {activeTab === "Profile" ? (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => setShowProfileSettings(true)}
                    style={styles.profileEditButton}
                  >
                    <Text style={styles.profileEditText}>Edit</Text>
                  </Pressable>
                ) : null}
              </>
            )}
          </View>
        ) : null}

        {activeTab === "Home" ? (
          renderHome()
        ) : (
          <ScrollView
            key={activeTab}
            style={styles.scrollView}
            contentContainerStyle={[
              styles.scrollContent,
              { paddingBottom: 92 + insets.bottom },
            ]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {renderContent()}
          </ScrollView>
        )}

        {!showProfileSettings ? (
          <View
            style={[
              styles.bottomBar,
              {
                height: 80 + insets.bottom,
                paddingBottom: 8 + insets.bottom,
              },
            ]}
          >
            {tabs.slice(0, 2).map((tab) => (
              <BottomNavigationTab
                key={tab.label}
                tab={tab}
                isActive={activeTab === tab.label}
                onPress={() => {
                  setActiveTab(tab.label);
                  setShowProfileSettings(false);
                }}
              />
            ))}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Create"
              onPress={() => setIsCreateSheetVisible(true)}
              style={styles.createTabSlot}
            >
              <View style={styles.createTabButton}>
                <Ionicons name="add" size={31} color="#ffffff" />
              </View>
            </Pressable>
            {tabs.slice(2).map((tab) => (
              <BottomNavigationTab
                key={tab.label}
                tab={tab}
                isActive={activeTab === tab.label}
                onPress={() => {
                  setActiveTab(tab.label);
                  setShowProfileSettings(false);
                }}
              />
            ))}
          </View>
        ) : null}
        {isCreateSheetVisible ? (
          <CreateActionSheet
            onClose={() => setIsCreateSheetVisible(false)}
            insets={insets}
          />
        ) : null}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  appRoot: {
    flex: 1,
    width: "100%",
    backgroundColor: "#ffffff",
  },
  authSafeArea: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  authScroll: {
    flex: 1,
  },
  authContent: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 22,
    backgroundColor: "#ffffff",
  },
  authBackButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#e5e5e5",
    borderRadius: 22,
    backgroundColor: "#f8f8f8",
  },
  authStepIndicator: {
    marginTop: 18,
    color: "#777777",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  authTitle: {
    marginTop: 22,
    color: "#222222",
    fontSize: 22,
    fontWeight: "800",
  },
  authSubtitle: {
    marginTop: 5,
    color: "#777777",
    fontSize: 12,
  },
  authForm: {
    gap: 13,
    marginTop: 24,
  },
  authField: {
    gap: 7,
  },
  authFieldLabel: {
    color: "#353535",
    fontSize: 12,
    fontWeight: "600",
  },
  authInputWrap: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e3e3e3",
    borderRadius: 25,
    backgroundColor: "#ffffff",
    shadowColor: "#000000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  authInputIcon: {
    marginLeft: 14,
  },
  authInput: {
    flex: 1,
    minHeight: 46,
    paddingHorizontal: 11,
    color: "#222222",
    fontSize: 12,
  },
  authCodeInput: {
    textAlign: "center",
    letterSpacing: 6,
    fontSize: 16,
  },
  authVisibilityButton: {
    width: 42,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  authForgotButton: {
    alignSelf: "flex-end",
    paddingVertical: 9,
  },
  authForgotText: {
    color: "#444444",
    fontSize: 11,
    fontWeight: "600",
  },
  authResendButton: {
    alignSelf: "flex-end",
    paddingVertical: 5,
  },
  authPrimaryButton: {
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 16,
    borderRadius: 27,
    backgroundColor: "#252525",
  },
  authPrimaryButtonText: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "700",
  },
  authStatusMessage: {
    marginTop: 9,
    color: "#b42318",
    fontSize: 12,
    textAlign: "center",
  },
  authDivider: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 22,
    marginBottom: 17,
  },
  authDividerLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: "#a1a1a1",
  },
  authDividerText: {
    color: "#333333",
    fontSize: 13,
  },
  authSocialButton: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#e5e5e5",
    borderRadius: 25,
    backgroundColor: "#ffffff",
  },
  authGoogleMark: {
    color: "#4285f4",
    fontSize: 17,
    fontWeight: "800",
  },
  authSocialButtonText: {
    color: "#333333",
    fontSize: 12,
    fontWeight: "600",
  },
  authFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 19,
  },
  authFooterText: {
    color: "#777777",
    fontSize: 11,
  },
  authFooterLink: {
    color: "#222222",
    fontSize: 11,
    fontWeight: "700",
  },
  splashScreen: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: BRAND_COLOR,
  },
  safeArea: {
    flex: 1,
    width: "100%",
    backgroundColor: "#ffffff",
  },
  splashWordmark: {
    color: "#ffffff",
    fontSize: 88,
    fontStyle: "italic",
    fontWeight: "700",
    letterSpacing: -4,
  },
  topBar: {
    height: 54,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#e4e4e7",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  topBarTitle: {
    color: "#18181b",
    fontSize: 19,
    fontWeight: "400",
  },
  profileTopBar: {
    borderBottomWidth: 0,
    backgroundColor: "#f0ede7",
  },
  profileSettingsTopBar: {
    backgroundColor: "#f7f5f1",
  },
  profileEditButton: {
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  profileEditText: {
    color: BRAND_COLOR,
    fontSize: 14,
    fontWeight: "500",
  },
  profileBackButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  profileSettingsTitle: {
    color: "#18181b",
    fontFamily: "serif",
    fontSize: 16,
    fontWeight: "600",
  },
  scrollView: {
    flex: 1,
    width: "100%",
  },
  scrollContent: {
    width: "100%",
    alignItems: "stretch",
    paddingBottom: 22,
  },
  section: {
    width: "100%",
    alignSelf: "stretch",
    paddingTop: 24,
  },
  sectionHeading: {
    minHeight: 38,
    paddingHorizontal: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  sectionTitle: {
    flexShrink: 1,
    color: "#18181b",
    fontSize: 19,
    fontWeight: "700",
  },
  segmentedControl: {
    flexDirection: "row",
    padding: 3,
    borderRadius: 9,
    backgroundColor: "#f4f4f5",
  },
  segment: {
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 7,
  },
  activeSegment: {
    backgroundColor: "#ffffff",
    shadowColor: "#000000",
    shadowOpacity: 0.08,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  segmentText: {
    color: "#71717a",
    fontSize: 13,
    fontWeight: "600",
  },
  activeSegmentText: {
    color: "#18181b",
  },
  featuredFrame: {
    height: 214,
    marginHorizontal: 18,
    marginTop: 18,
    justifyContent: "flex-end",
  },
  carouselPage: {
    alignItems: "stretch",
  },
  featuredBack: {
    position: "absolute",
    top: 0,
    bottom: 0,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#e4e4e7",
    backgroundColor: "#f4f4f5",
  },
  featuredBackOne: {
    left: "12%",
    right: "12%",
    transform: [{ translateY: -16 }],
  },
  featuredBackTwo: {
    left: "6%",
    right: "6%",
    transform: [{ translateY: -8 }],
  },
  featuredImage: {
    height: 198,
    overflow: "hidden",
    borderRadius: 17,
    justifyContent: "space-between",
    padding: 13,
  },
  featuredShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.16)",
  },
  liveBadge: {
    alignSelf: "flex-start",
    overflow: "hidden",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: "#ffffffa0",
    color: "#645c48",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  featuredViewerBadge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: "#786b4aad",
  },
  viewerBadge: {
    position: "absolute",
    left: 10,
    bottom: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: "#786b4aad",
  },
  viewerText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "600",
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 7,
    marginTop: 14,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#d4d4d8",
  },
  activePaginationDot: {
    width: 19,
    backgroundColor: BRAND_COLOR,
  },
  liveCard: {
    width: "100%",
    alignSelf: "stretch",
    marginBottom: 22,
  },
  liveImage: {
    width: "100%",
    aspectRatio: 16 / 9,
    overflow: "hidden",
    backgroundColor: "#e4e4e7",
  },
  liveCardBadge: {
    position: "absolute",
    top: 12,
    right: 12,
    zIndex: 1,
  },
  livePlayIndicator: {
    position: "absolute",
    top: "50%",
    left: "50%",
    width: 48,
    height: 48,
    marginTop: -24,
    marginLeft: -24,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },
  livePlayCircle: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    paddingLeft: 2,
    borderRadius: 24,
    backgroundColor: "rgba(0, 0, 0, 0.42)",
  },
  imageShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.1)",
  },
  liveDetails: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 11,
    paddingHorizontal: 14,
    paddingTop: 12,
  },
  watchPurchaseButton: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 12,
    marginBottom: 10,
    borderRadius: 22,
    backgroundColor: "#ffffff",
  },
  watchPurchaseButtonText: {
    color: "#18181b",
    fontSize: 12,
    fontWeight: "700",
  },
  liveActions: {
    flexDirection: "row",
    flexShrink: 0,
    gap: 4,
  },
  liveHostRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  liveActionButton: {
    minHeight: 28,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    paddingHorizontal: 4,
    borderWidth: 1,
    borderColor: "#d4d4d8",
    borderRadius: 8,
    backgroundColor: "#ffffff",
  },
  liveActionText: {
    color: "#18181b",
    fontSize: 10,
    fontWeight: "600",
  },
  subscribeButton: {
    borderColor: BRAND_COLOR,
    backgroundColor: BRAND_COLOR,
  },
  subscribeButtonText: {
    color: "#ffffff",
  },
  subscriptionModalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  subscriptionDialog: {
    width: "100%",
    height: 620,
    paddingTop: 16,
    paddingBottom: 20,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: "#f1f3f5",
  },
  subscriptionDialogHeader: {
    height: 48,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  subscriptionBackButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 20,
    backgroundColor: "#ffffff",
  },
  subscriptionBillingToggle: {
    height: 40,
    padding: 3,
    flexDirection: "row",
    borderRadius: 20,
    backgroundColor: "#ffffff",
  },
  subscriptionBillingOption: {
    minWidth: 76,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 17,
  },
  subscriptionBillingOptionSelected: {
    backgroundColor: "#626f7f",
  },
  subscriptionBillingText: {
    color: "#71717a",
    fontSize: 12,
    fontWeight: "700",
  },
  subscriptionBillingTextSelected: {
    color: "#ffffff",
  },
  subscriptionDialogTitle: {
    marginTop: 8,
    marginBottom: 14,
    paddingHorizontal: 16,
    color: "#18181b",
    fontSize: 28,
    fontWeight: "700",
  },
  subscriptionPlanList: {
    paddingHorizontal: 16,
    gap: 12,
  },
  subscriptionPlanCard: {
    width: 292,
    minHeight: 480,
    paddingHorizontal: 18,
    paddingTop: 22,
    paddingBottom: 18,
    borderWidth: 2,
    borderColor: "#dfe5ea",
    borderRadius: 30,
    backgroundColor: "#dfe7ec",
  },
  subscriptionPlanCardSelected: {
    borderColor: "#d6ea27",
    backgroundColor: "#dfe7ec",
  },
  subscriptionPlanCardDark: {
    backgroundColor: "#626f7f",
  },
  subscriptionTextLight: {
    color: "#ffffff",
  },
  subscriptionPlanBadge: {
    position: "absolute",
    top: 18,
    right: 12,
    zIndex: 2,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: "#d6ea27",
  },
  subscriptionPlanBadgeText: {
    color: "#2d3218",
    fontSize: 10,
    fontWeight: "700",
  },
  subscriptionPopularBadge: {
    position: "absolute",
    top: 18,
    right: 12,
    zIndex: 2,
  },
  subscriptionPopularText: {
    color: "#71717a",
    fontSize: 10,
  },
  subscriptionPlanName: {
    color: "#18181b",
    fontSize: 17,
    fontWeight: "700",
  },
  subscriptionPriceRow: {
    marginTop: 18,
    flexDirection: "row",
    alignItems: "flex-end",
  },
  subscriptionPrice: {
    color: "#18181b",
    fontSize: 40,
    fontWeight: "500",
    letterSpacing: -2,
  },
  subscriptionPriceMeta: {
    marginLeft: 8,
    marginBottom: 6,
    color: "#71717a",
    fontSize: 11,
    lineHeight: 16,
  },
  subscriptionPlanDescription: {
    minHeight: 54,
    marginTop: 12,
    color: "#71717a",
    fontSize: 11,
    lineHeight: 17,
  },
  subscriptionFeatureList: {
    gap: 10,
    marginTop: 14,
  },
  subscriptionFeature: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  subscriptionFeatureText: {
    flex: 1,
    color: "#52525b",
    fontSize: 11,
  },
  subscriptionConfirmButton: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    marginTop: "auto",
    borderRadius: 24,
    backgroundColor: "#ffffff",
  },
  subscriptionConfirmButtonText: {
    color: "#18181b",
    fontSize: 14,
    fontWeight: "700",
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#e4e4e7",
  },
  avatarText: {
    color: "#27272a",
    fontSize: 13,
    fontWeight: "700",
  },
  liveCopy: {
    flex: 1,
    paddingTop: 1,
  },
  liveTitle: {
    minWidth: 0,
    color: "#18181b",
    fontSize: 14,
    fontWeight: "700",
  },
  liveHostButton: {
    flex: 1,
    minWidth: 0,
  },
  mutedText: {
    marginTop: 4,
    color: "#71717a",
    fontSize: 13,
  },
  chipRow: {
    flexDirection: "row",
    gap: 7,
    marginTop: 9,
  },
  chip: {
    overflow: "hidden",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: "#f4f4f5",
    color: "#52525b",
    fontSize: 11,
    fontWeight: "600",
  },
  searchScreen: {
    width: "100%",
    paddingHorizontal: 6,
    paddingTop: 8,
  },
  searchBar: {
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 14,
    marginBottom: 20,
    borderRadius: 14,
    backgroundColor: "#f0f0f0",
  },
  searchBarInput: {
    flex: 1,
    minHeight: 40,
    paddingVertical: 0,
    color: "#18181b",
    fontSize: 14,
  },
  recentSearchSection: {
    marginBottom: 28,
  },
  recentSearchHeading: {
    marginBottom: 8,
    color: "#8a8a8a",
    fontSize: 12,
  },
  recentSearchRow: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  recentSearchText: {
    color: "#18181b",
    fontSize: 13,
  },
  searchSectionHeading: {
    marginBottom: 12,
    color: "#18181b",
    fontSize: 16,
    fontWeight: "700",
  },
  searchProductGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 14,
  },
  searchProductCard: {
    marginBottom: 2,
  },
  searchProductImageFrame: {
    position: "relative",
    overflow: "hidden",
    borderRadius: 14,
    backgroundColor: "#f0f0f0",
  },
  searchProductImage: {
    width: "100%",
    height: "100%",
  },
  searchFavoriteButton: {
    position: "absolute",
    right: 8,
    bottom: 8,
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 17,
    backgroundColor: "rgba(255,255,255,0.9)",
  },
  searchMerchantName: {
    marginTop: 7,
    color: "#52525b",
    fontSize: 11,
  },
  searchProductTitle: {
    marginTop: 1,
    color: "#18181b",
    fontSize: 12,
  },
  searchRatingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 1,
    marginTop: 2,
  },
  searchRatingText: {
    marginLeft: 3,
    color: "#52525b",
    fontSize: 10,
  },
  searchProductPrice: {
    marginTop: 1,
    color: "#18181b",
    fontSize: 12,
  },
  emptyText: {
    paddingVertical: 24,
    textAlign: "center",
    color: "#71717a",
    fontSize: 14,
  },
  storeScreen: {
    width: "100%",
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  storeSearchBar: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingLeft: 14,
    paddingRight: 5,
    marginBottom: 14,
    borderRadius: 16,
    backgroundColor: "#f1f1f1",
  },
  storeSearchInput: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 0,
    color: "#18181b",
    fontSize: 13,
  },
  storeFilterButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
    backgroundColor: BRAND_COLOR,
  },
  storeCategories: {
    flexDirection: "row",
    gap: 8,
    paddingBottom: 14,
  },
  storeCategoryChip: {
    minWidth: 64,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 24,
    backgroundColor: "#e7e7e7",
  },
  storeCategoryChipActive: {
    backgroundColor: BRAND_COLOR,
  },
  storeCategoryText: {
    color: "#292929",
    fontSize: 13,
    fontWeight: "500",
  },
  storeCategoryTextActive: {
    color: "#ffffff",
  },
  storeFilterPanel: {
    paddingHorizontal: 2,
    paddingTop: 2,
    paddingBottom: 10,
  },
  storeFilterTitle: {
    marginBottom: 8,
    color: "#52525b",
    fontSize: 12,
    fontWeight: "600",
  },
  storeFilterOptions: {
    flexDirection: "row",
    gap: 7,
    paddingRight: 6,
  },
  storeFilterChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#e4e4e7",
    borderRadius: 18,
    backgroundColor: "#ffffff",
  },
  storeFilterChipActive: {
    borderColor: BRAND_COLOR,
    backgroundColor: BRAND_COLOR,
  },
  storeFilterChipText: {
    color: "#52525b",
    fontSize: 12,
    fontWeight: "500",
  },
  storeFilterChipTextActive: {
    color: "#ffffff",
  },
  storeProductGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-start",
    gap: 12,
  },
  storeProductCard: {
    position: "relative",
    overflow: "hidden",
    borderRadius: 20,
    backgroundColor: "#ffffff",
  },
  storeProductImage: {
    width: "100%",
    height: "80%",
    borderRadius: 20,
    backgroundColor: "#ffffff",
  },
  storeFavoriteButton: {
    position: "absolute",
    top: 9,
    right: 9,
    zIndex: 2,
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 100,
    backgroundColor: "#ffffffd7",
  },
  storeProductOverlay: {
    position: "absolute",
    right: 0,
    bottom: 0,
    left: 0,
    minHeight: 30,
    justifyContent: "flex-end",
    paddingHorizontal: 9,
    paddingVertical: 2,
    backgroundColor: "rgba(255, 255, 255, 0.82)",
  },
  storeProductBadge: {
    alignSelf: "flex-start",
    overflow: "hidden",
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginBottom: 6,
    borderRadius: 10,
    backgroundColor: "#ffffff",
    color: "#292929",
    fontSize: 9,
    fontWeight: "600",
  },
  storeProductTitle: {
    color: "#71717a",
    fontSize: 11,
    fontWeight: "500",
  },
  storeProductPrice: {
    marginTop: 2,
    color: "#18181b",
    fontSize: 13,
    fontWeight: "700",
  },
  storeEmptyText: {
    paddingVertical: 38,
    textAlign: "center",
    color: "#71717a",
    fontSize: 14,
  },
  productDetailScreen: {
    flex: 1,
    backgroundColor: "#fcebed",
  },
  productDetailHero: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#666465",
  },
  productDetailImageFrame: {
    position: "absolute",
    top: "18%",
    right: 0,
    bottom: "18%",
    left: 0,
  },
  productDetailBackButton: {
    position: "absolute",
    top: 14,
    left: 18,
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: "rgba(0, 0, 0, 0.45)",
  },
  productDetailToggleButton: {
    position: "absolute",
    top: 14,
    right: 18,
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: "rgba(0, 0, 0, 0.54)",
  },
  productDetailPanel: {
    position: "absolute",
    right: 0,
    bottom: 0,
    left: 0,
    paddingHorizontal: 22,
    paddingTop: 10,
    paddingBottom: 18,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    backgroundColor: "#fffaf9",
  },
  productDetailHandle: {
    alignSelf: "center",
    width: 38,
    height: 4,
    marginBottom: 10,
    borderRadius: 2,
    backgroundColor: "#ded3d4",
  },
  productDetailCopy: {
    flexShrink: 1,
  },
  productDetailCategoryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  productDetailCategory: {
    color: "#8a6f70",
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.7,
  },
  productDetailFavoriteButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 20,
    backgroundColor: "#ffffff",
  },
  productDetailTitle: {
    marginTop: 10,
    color: "#18181b",
    fontSize: 25,
    fontWeight: "700",
  },
  productDetailDescription: {
    marginTop: 8,
    color: "#57534e",
    fontSize: 13,
    lineHeight: 20,
  },
  productDetailPriceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 15,
    marginTop: 18,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#eadfe0",
  },
  productDetailPriceLabel: {
    color: "#78716c",
    fontSize: 13,
  },
  productDetailPrice: {
    color: "#18181b",
    fontSize: 20,
    fontWeight: "700",
  },
  productDetailAddButton: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    marginTop: 14,
    borderRadius: 27,
    backgroundColor: "#000000",
  },
  productDetailAddButtonText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "600",
  },
  storeCard: {
    minHeight: 92,
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    padding: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e4e4e7",
    borderRadius: 14,
    backgroundColor: "#ffffff",
  },
  storeImage: {
    width: 72,
    height: 72,
    borderRadius: 10,
    backgroundColor: "#f4f4f5",
  },
  storeCopy: {
    flex: 1,
  },
  storeTitle: {
    color: "#18181b",
    fontSize: 15,
    fontWeight: "700",
  },
  profileScreen: {
    flex: 1,
    backgroundColor: "#f5f3ef",
  },
  profileHero: {
    minHeight: 214,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 16,
    paddingBottom: 24,
    backgroundColor: "#f0ede7",
  },
  profileAvatar: {
    width: 82,
    height: 82,
    borderRadius: 41,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
    backgroundColor: "#d8d1c6",
  },
  profileAvatarInitials: {
    color: "#4b443d",
    fontSize: 24,
    fontWeight: "600",
  },
  profileName: {
    color: "#18181b",
    fontSize: 18,
    fontWeight: "700",
  },
  profileEmail: {
    marginTop: 4,
    color: "#78716c",
    fontSize: 12,
  },
  profileStats: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    marginTop: 14,
  },
  profileStat: {
    minWidth: 72,
    alignItems: "center",
  },
  profileStatValue: {
    color: "#18181b",
    fontSize: 16,
    fontWeight: "700",
  },
  profileStatLabel: {
    marginTop: 2,
    color: "#78716c",
    fontSize: 11,
  },
  profileGroups: {
    paddingHorizontal: 12,
    paddingTop: 14,
    paddingBottom: 16,
    gap: 12,
  },
  profileGroup: {
    paddingHorizontal: 13,
    borderRadius: 18,
    backgroundColor: "#ffffff",
  },
  profileGroupTitle: {
    paddingTop: 15,
    paddingBottom: 5,
    color: "#292524",
    fontSize: 14,
    fontWeight: "700",
  },
  profileRow: {
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#e7e5e4",
  },
  profileRowIcon: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: "#f5f3ef",
  },
  profileRowLabel: {
    flex: 1,
    color: "#292524",
    fontSize: 13,
    fontWeight: "500",
  },
  profileSettingsContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 38,
    paddingBottom: 20,
    backgroundColor: "#f7f5f1",
  },
  profileSettingsAvatarWrap: {
    alignSelf: "center",
    marginBottom: 34,
  },
  profileSettingsAvatar: {
    width: 82,
    height: 82,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 41,
    backgroundColor: "#d8d1c6",
  },
  profileCameraBadge: {
    position: "absolute",
    right: -2,
    bottom: 1,
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    backgroundColor: "#ffffff",
  },
  profileForm: {
    gap: 9,
  },
  nameFields: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 3,
  },
  profileFieldHalf: {
    flex: 1,
  },
  profileFieldLabel: {
    marginBottom: 7,
    color: "#78716c",
    fontSize: 12,
  },
  profileFieldInput: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: "#e7e5e4",
    borderRadius: 23,
    backgroundColor: "#ffffff",
    color: "#292524",
    fontSize: 14,
  },
  profileFieldValue: {
    color: "#292524",
    fontSize: 14,
  },
  genderOptions: {
    marginTop: -3,
    marginBottom: 7,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: "#e7e5e4",
    borderRadius: 18,
    backgroundColor: "#ffffff",
  },
  genderOption: {
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#e7e5e4",
  },
  profileUpdateButton: {
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    marginTop: "auto",
    borderRadius: 24,
    backgroundColor: BRAND_COLOR,
  },
  profileUpdateButtonText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "600",
  },
  watchScreen: {
    flex: 1,
    backgroundColor: "#000000",
  },
  watchSafeArea: {
    flex: 1,
    backgroundColor: "transparent",
  },
  watchTopBar: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    backgroundColor: "transparent",
  },
  watchAudienceCount: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: "rgba(0,0,0,0.28)",
  },
  watchAudienceText: {
    color: "#ffffff",
    fontSize: 11,
    fontWeight: "600",
  },
  watchAvatar: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 19,
    backgroundColor: "#4b443d",
  },
  watchAvatarText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "700",
  },
  watchShadeBottom: {
    position: "absolute",
    right: 0,
    bottom: 0,
    left: 0,
    height: "32%",
    flexDirection: "column",
  },
  watchShadeBand: {
    flex: 1,
  },
  watchPausedIndicator: {
    position: "absolute",
    top: "50%",
    left: "50%",
    width: 60,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
    paddingLeft: 3,
    marginTop: -30,
    marginLeft: -30,
    borderRadius: 30,
    backgroundColor: "rgba(0,0,0,0.48)",
    zIndex: 2,
  },
  watchContent: {
    flex: 1,
    justifyContent: "flex-end",
    paddingHorizontal: 12,
    paddingBottom: 4,
  },
  watchCommentsArea: {
    flex: 1,
    maxHeight: "52%",
  },
  watchComments: {
    flex: 1,
  },
  watchCommentsContent: {
    flexGrow: 1,
    justifyContent: "flex-end",
    paddingBottom: 4,
  },
  watchCommentItem: {
    marginBottom: 8,
  },
  watchCommentAuthor: {
    color: "rgba(255,255,255,0.76)",
    fontSize: 11,
    fontWeight: "600",
  },
  watchCommentMessage: {
    marginTop: 2,
    color: "#ffffff",
    fontSize: 12,
    lineHeight: 16,
    textShadowColor: "rgba(0,0,0,0.55)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  watchComposerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 8,
  },
  commentComposer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    minHeight: 54,
    gap: 8,
    paddingLeft: 15,
    paddingRight: 6,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    borderRadius: 28,
    backgroundColor: "rgba(24,24,27,0.68)",
  },
  commentInput: {
    flex: 1,
    minHeight: 48,
    paddingVertical: 8,
    color: "#ffffff",
    fontSize: 13,
  },
  watchSendButton: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 21,
    backgroundColor: "#ffffff",
  },
  watchFooterAction: {
    width: 50,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 25,
    backgroundColor: "rgba(24,24,27,0.68)",
  },
  watchTopShareAction: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.68)",
  },
  watchReactionLayer: {
    position: "absolute",
    right: 24,
    width: 64,
    height: 150,
  },
  watchFloatingReaction: {
    position: "absolute",
    bottom: 0,
  },
  watchFloatingEmoji: {
    fontSize: 25,
  },
  createSheetOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    justifyContent: "flex-end",
    zIndex: 20,
    elevation: 20,
  },
  liveCameraScreen: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#000000",
    zIndex: 2,
    elevation: 22,
  },
  liveCameraHeader: {
    position: "absolute",
    top: 0,
    right: 0,
    left: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    zIndex: 1,
  },
  liveCameraCloseButton: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 21,
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  liveCameraTitle: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
  },
  liveCameraHeaderSpacer: {
    width: 42,
    height: 42,
  },
  createSheetBackdrop: {
    backgroundColor: "rgba(0,0,0,0.42)",
  },
  createSheet: {
    width: "100%",
    paddingHorizontal: 18,
    paddingTop: 10,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: "#ffffff",
    zIndex: 1,
    elevation: 12,
  },
  createSheetDragArea: {
    height: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  createSheetHandle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#dedede",
  },
  createSheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 11,
  },
  createSheetHeaderButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  createSheetHeaderCopy: {
    flex: 1,
  },
  createSheetTitle: {
    color: "#18181b",
    fontSize: 18,
    fontWeight: "700",
  },
  createSheetSubtitle: {
    marginTop: 3,
    color: "#71717a",
    fontSize: 12,
  },
  createSheetScroll: {
    flex: 1,
  },
  createSheetContent: {
    paddingTop: 6,
    paddingBottom: 20,
  },
  createActionList: {
    gap: 8,
  },
  createActionRow: {
    minHeight: 72,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 10,
    borderRadius: 16,
    backgroundColor: "#f7f5f2",
  },
  createActionIcon: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 21,
    backgroundColor: "#ffffff",
  },
  createActionCopy: {
    flex: 1,
  },
  createActionTitle: {
    color: "#18181b",
    fontSize: 14,
    fontWeight: "600",
  },
  createActionDescription: {
    marginTop: 3,
    color: "#71717a",
    fontSize: 11,
    lineHeight: 15,
  },
  createField: {
    marginBottom: 15,
  },
  createFieldLabel: {
    marginBottom: 7,
    color: "#3f3f46",
    fontSize: 13,
    fontWeight: "600",
  },
  createOptionalLabel: {
    color: "#71717a",
    fontSize: 12,
    fontWeight: "400",
  },
  createInput: {
    minHeight: 46,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#e4e4e7",
    borderRadius: 13,
    backgroundColor: "#ffffff",
    color: "#18181b",
    fontSize: 14,
  },
  createMultilineInput: {
    minHeight: 82,
    paddingTop: 12,
    textAlignVertical: "top",
  },
  createChipList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  createChip: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: "#e4e4e7",
    borderRadius: 20,
    backgroundColor: "#ffffff",
  },
  createChipSelected: {
    borderColor: BRAND_COLOR,
    backgroundColor: BRAND_COLOR,
  },
  createChipText: {
    color: "#52525b",
    fontSize: 12,
    fontWeight: "500",
  },
  createChipTextSelected: {
    color: "#ffffff",
  },
  createRulesText: {
    color: "#57534e",
    fontSize: 12,
    lineHeight: 21,
  },
  createRulesAgreement: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 10,
  },
  createRulesAgreementText: {
    color: "#3f3f46",
    fontSize: 12,
  },
  createSubmitButton: {
    minHeight: 50,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
    borderRadius: 14,
    backgroundColor: BRAND_COLOR,
  },
  createSubmitButtonText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "700",
  },
  createTabSlot: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  createTabButton: {
    width: 52,
    height: 46,
    alignItems: "center",
    justifyContent: "center",
    marginTop: -14,
    borderRadius: 18,
    backgroundColor: "#000000",
    elevation: 4,
  },
  bottomBar: {
    position: "absolute",
    right: 0,
    bottom: 0,
    left: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#e4e4e7",
    backgroundColor: "#ffffff",
    zIndex: 10,
  },
  tabButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    paddingHorizontal: 4,
  },
  tabLabel: {
    color: "#71717a",
    fontSize: 11,
  },
  activeTabLabel: {
    color: BRAND_COLOR,
    fontWeight: "700",
  },
});
