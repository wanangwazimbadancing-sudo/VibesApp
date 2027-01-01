import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import {ActivityIndicator,Alert,Animated,BackHandler,FlatList,Image,Modal,PanResponder,Pressable,ScrollView,StatusBar,StyleSheet,Text,TextInput,View,useWindowDimensions,} from "react-native";
import { clearVideoCacheAsync } from "expo-video";
import {SafeAreaView,useSafeAreaInsets,} from "react-native-safe-area-context";
import { supabase } from "../src/lib/supabase";
import {BRAND_COLOR,liveTrades,storeCategories,storePriceRanges,storeProducts,stores,tabs,} from "../src/data";
import AnalyticsScreen from "../src/components/AnalyticsScreen";
import AccountPreferencesScreen from "../src/components/AccountPreferencesScreen";
import NotificationsScreen from "../src/components/NotificationsScreen";
import AuthScreen from "../src/components/AuthScreen";
import { useAuth } from "../src/lib/AuthContext";
import { deleteAccount, signOut } from "../src/lib/auth";
import {BottomNavigationTab,SectionTitle,} from "../src/components/CommonComponents";
import CreateActionSheet from "../src/components/CreateActionSheet";
import LiveCard from "../src/components/LiveCard";
import LiveTradeScreen from "../src/components/LiveTradeScreen";
import HomePostCard from "../src/components/HomePostCard";
import MessagesScreen from "../src/components/MessagesScreen";
import PublicProfileScreen from "../src/components/PublicProfileScreen";
import PublicProfileModal from "../src/components/PublicProfileModal";
import PasswordResetScreen from "../src/components/PasswordResetScreen";
import StoreProductDetailScreen from "../src/components/StoreProductDetailScreen";
import SubscriptionPlansModal from "../src/components/SubscriptionPlansModal";
import OnboardingScreen from "../src/components/OnboardingScreen";
import * as ImagePicker from "expo-image-picker";







const adPreferenceOptions = [
  { id: "none", label: "Don't allow adverts on my posts" },
  {
    id: "niche",
    label: "Only adverts in my niche",
    detail: "$4 for up to 1,000 impressions",
  },
  {
    id: "all",
    label: "Allow all",
    detail: "$10 for up to 10,000 impressions",
  },
];

const profileContentTabs = [
  { id: "videos", label: "Videos", icon: "videocam-outline" },
  { id: "store", label: "Store", icon: "storefront-outline" },
  { id: "likes", label: "Liked", icon: "heart-outline" },
];

export default function Home() {
  const { width: viewportWidth, height: viewportHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { session, loading } = useAuth();
  const [activeTab, setActiveTab] = useState("Home");
  const [authMode, setAuthMode] = useState("login");
  const [showAuth, setShowAuth] = useState(false);
  const [authEmail, setAuthEmail] = useState("");
  const [showProfileSettings, setShowProfileSettings] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showAccountPreferences, setShowAccountPreferences] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [profileContentTab, setProfileContentTab] = useState("videos");
  const [postToDelete, setPostToDelete] = useState(null);
  const [isDeletingPost, setIsDeletingPost] = useState(false);
  const [showProfilePhoto, setShowProfilePhoto] = useState(false);
  const [confirmationType, setConfirmationType] = useState(null);
  const [showProfileAnalytics, setShowProfileAnalytics] = useState(false);
  const [isAdPreferencesVisible, setIsAdPreferencesVisible] = useState(false);
  const [adPreference, setAdPreference] = useState("niche");
  const adPreferencesTranslateY = useRef(new Animated.Value(0)).current;
  const profilePhotoTranslateY = useRef(new Animated.Value(viewportHeight)).current;
  const [showMessages, setShowMessages] = useState(false);
  const [selectedMessageConversationId, setSelectedMessageConversationId] =
    useState(null);
  const [hasUnreadMessages, setHasUnreadMessages] = useState(false);
  const [selectedPublicProfileId, setSelectedPublicProfileId] = useState(null);
  const [selectedPublicProfileModalId, setSelectedPublicProfileModalId] =
    useState(null);
  const [firstName, setFirstName] = useState("Vibes");
  const [lastName, setLastName] = useState("User");
  const [profile, setProfile] = useState(null);
  const [profilePosts, setProfilePosts] = useState([]);
  const [profileProducts, setProfileProducts] = useState([]);
  const [profileContentLoading, setProfileContentLoading] = useState(false);
  const [profileContentError, setProfileContentError] = useState("");
  const [homePosts, setHomePosts] = useState([]);
  const [trendingPosts, setTrendingPosts] = useState([]);
  const [homePostsLoading, setHomePostsLoading] = useState(true);
  const [trendingPostsLoading, setTrendingPostsLoading] = useState(true);
  const [homePostsError, setHomePostsError] = useState("");
  const [trendingPostsError, setTrendingPostsError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [profileEmail, setProfileEmail] = useState("user@vibes.app");
  const [bio, setBio] = useState("");
  const [gender, setGender] = useState("Male");
  const [showGenderOptions, setShowGenderOptions] = useState(false);
  const [showStoreFilters, setShowStoreFilters] = useState(false);
  const [storePriceFilter, setStorePriceFilter] = useState("all");
  const [storeSearch, setStoreSearch] = useState("");
  const [storeCategory, setStoreCategory] = useState("all");
  const [favoriteProducts, setFavoriteProducts] = useState(() => new Set());
  const [favoriteTrades, setFavoriteTrades] = useState(() => new Set());
  const [followedLiveTrades, setFollowedLiveTrades] = useState(() => new Set());
  const [subscribedLiveTrades, setSubscribedLiveTrades] = useState(() => new Set());
  const [showSplash, setShowSplash] = useState(true);
  const [subscriptionAmount, setSubscriptionAmount] = useState(null);
  const [isSubscriptionDialogVisible, setIsSubscriptionDialogVisible] =
    useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [recommendationType, setRecommendationType] = useState("lives");
  const [activeVideo, setActiveVideo] = useState(null);
  const [selectedHomePost, setSelectedHomePost] = useState(null);
  const [selectedPostNavigation, setSelectedPostNavigation] = useState([]);
  const [selectedTrade, setSelectedTrade] = useState(null);
  const [isClearingVideoCache, setIsClearingVideoCache] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isCreateSheetVisible, setIsCreateSheetVisible] = useState(false);
  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState({
    people: [],
    videos: [],
    products: [],
  });
  const [searchRelatedQueries, setSearchRelatedQueries] = useState([]);
  const [searchFeed, setSearchFeed] = useState([]);
  const [searchIsFallback, setSearchIsFallback] = useState(false);
  const [searchResultsLoading, setSearchResultsLoading] = useState(false);
  const [searchResultsError, setSearchResultsError] = useState("");
  const [searchHistory, setSearchHistory] = useState([]);
  const carouselRef = useRef(null);
  const videoCacheTargetRef = useRef(null);
  const videoCacheAnchorIndexRef = useRef(0);
  const splashOpacity = useRef(new Animated.Value(0)).current;
  const splashScale = useRef(new Animated.Value(0.82)).current;
  useEffect(() => {
    const userId = session?.user?.id;
    if (!userId) {
      setHasUnreadMessages(false);
      return undefined;
    }

    let cancelled = false;
    const refreshUnread = async () => {
      const { count, error } = await supabase.from("messages")
        .select("id", { count: "exact", head: true })
        .eq("recipient_id", userId)
        .is("read_at", null);
      if (error) {
        console.error("Could not load unread message indicator", error);
        return;
      }
      if (!cancelled) setHasUnreadMessages((count ?? 0) > 0);
    };

    refreshUnread();
    const channel = supabase.channel(`unread-messages-${userId}`)
      .on("postgres_changes", {
        event: "*",
        schema: "public",
        table: "messages",
        filter: `recipient_id=eq.${userId}`,
      }, refreshUnread)
      .subscribe((status) => {
        if (status === "SUBSCRIBED") refreshUnread();
      });

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [session?.user?.id]);
  const openSubscriptionDialog = useCallback(
    () => setIsSubscriptionDialogVisible(true),
    [],
  );
  const closeSubscriptionDialog = useCallback(
    () => setIsSubscriptionDialogVisible(false),
    [],
  );
  const authSheetHeight = viewportHeight * 0.6;
  const authSheetTranslateY = useRef(new Animated.Value(authSheetHeight)).current;
  const closeAuthModal = useCallback(() => {
    Animated.timing(authSheetTranslateY, {
      toValue: authSheetHeight,
      duration: 200,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) setShowAuth(false);
    });
  }, [authSheetHeight, authSheetTranslateY]);
  const authSheetPanResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_event, gestureState) =>
          gestureState.dy > 6 &&
          Math.abs(gestureState.dy) > Math.abs(gestureState.dx),
        onPanResponderMove: (_event, gestureState) => {
          authSheetTranslateY.setValue(Math.max(0, gestureState.dy));
        },
        onPanResponderRelease: (_event, gestureState) => {
          if (gestureState.dy > 120 || gestureState.vy > 1.1) {
            closeAuthModal();
            return;
          }

          Animated.spring(authSheetTranslateY, {
            toValue: 0,
            damping: 24,
            stiffness: 180,
            useNativeDriver: true,
          }).start();
        },
        onPanResponderTerminationRequest: () => false,
      }),
    [authSheetTranslateY, closeAuthModal],
  );
  useEffect(() => {
    if (!showAuth) {
      authSheetTranslateY.setValue(authSheetHeight);
      return undefined;
    }

    const animation = Animated.spring(authSheetTranslateY, {
      toValue: 0,
      damping: 24,
      stiffness: 180,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [authSheetHeight, authSheetTranslateY, showAuth]);
  const handleAccountPreferencesAction = (action) => {
    switch (action) {
      case "subscription":
        openSubscriptionDialog();
        break;
      case "analytics":
        setShowProfileAnalytics(true);
        break;
      case "notifications":
        setShowNotifications(true);
        break;
      case "logout":
        setShowAccountPreferences(false);
        setConfirmationType("logout");
        break;
      case "login":
        setShowAccountPreferences(false);
        setAuthMode("login");
        setShowAuth(true);
        break;
      case "delete":
        setShowAccountPreferences(false);
        setConfirmationType("delete");
        break;
      case "ad-preferences":
        adPreferencesTranslateY.setValue(0);
        setIsAdPreferencesVisible(true);
        break;
      default:
        break;
    }
  };
  const closeProfilePhoto = useCallback(() => {
    Animated.timing(profilePhotoTranslateY, {
      toValue: viewportHeight,
      duration: 200,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (!finished) return;
      setShowProfilePhoto(false);
      profilePhotoTranslateY.setValue(viewportHeight);
    });
  }, [profilePhotoTranslateY, viewportHeight]);
  useEffect(() => {
    if (!showProfilePhoto) return undefined;

    profilePhotoTranslateY.setValue(viewportHeight);
    const animation = Animated.spring(profilePhotoTranslateY, {
      toValue: 0,
      damping: 24,
      stiffness: 180,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [profilePhotoTranslateY, showProfilePhoto, viewportHeight]);
  const adPreferencesPanResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_event, gestureState) =>
          gestureState.dy > 6 &&
          Math.abs(gestureState.dy) > Math.abs(gestureState.dx),
        onPanResponderMove: (_event, gestureState) =>
          adPreferencesTranslateY.setValue(Math.max(0, gestureState.dy)),
        onPanResponderRelease: (_event, gestureState) => {
          if (gestureState.dy > 120 || gestureState.vy > 1.1) {
            Animated.timing(adPreferencesTranslateY, {
              toValue: 400,
              duration: 180,
              useNativeDriver: true,
            }).start(({ finished }) => {
              if (!finished) return;
              setIsAdPreferencesVisible(false);
              adPreferencesTranslateY.setValue(0);
            });
            return;
          }

          Animated.spring(adPreferencesTranslateY, {
            toValue: 0,
            damping: 24,
            stiffness: 180,
            useNativeDriver: true,
          }).start();
        },
      }),
    [adPreferencesTranslateY],
  );
  const profilePhotoPanResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponderCapture: () => true,
        onMoveShouldSetPanResponderCapture: (_event, gestureState) =>
          gestureState.dy > 6 &&
          Math.abs(gestureState.dy) > Math.abs(gestureState.dx),
        onMoveShouldSetPanResponder: (_event, gestureState) =>
          gestureState.dy > 6 &&
          Math.abs(gestureState.dy) > Math.abs(gestureState.dx),
        onPanResponderMove: (_event, gestureState) => {
          profilePhotoTranslateY.setValue(Math.max(0, gestureState.dy));
        },
        onPanResponderRelease: (_event, gestureState) => {
          if (gestureState.dy > 120 || gestureState.vy > 1.1) {
            closeProfilePhoto();
            return;
          }

          Animated.spring(profilePhotoTranslateY, {
            toValue: 0,
            damping: 24,
            stiffness: 180,
            useNativeDriver: true,
          }).start();
        },
        onPanResponderTerminationRequest: () => false,
        onPanResponderTerminate: () => {
          Animated.spring(profilePhotoTranslateY, {
            toValue: 0,
            damping: 24,
            stiffness: 180,
            useNativeDriver: true,
          }).start();
        },
      }),
    [closeProfilePhoto, profilePhotoTranslateY],
  );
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

const refreshProfileContent = useCallback(async () => {
  if (!session) {
    setProfilePosts([]);
    setProfileProducts([]);
    setProfileContentError("");
    setProfileContentLoading(false);
    return;
  }

  setProfileContentLoading(true);
  setProfileContentError("");
  try {
    const { data: posts, error: postsError } = await supabase
      .from("videos")
      .select("id, owner_id, caption, category, media_type, video_url, image_urls, cover_url, created_at")
      .eq("owner_id", session.user.id)
      .order("created_at", { ascending: false });
    if (postsError) throw postsError;
    setProfilePosts(posts || []);

    const { data: store, error: storeError } = await supabase
      .from("stores")
      .select("id")
      .eq("owner_id", session.user.id)
      .maybeSingle();
    if (storeError) throw storeError;
    if (!store) {
      setProfileProducts([]);
      return;
    }

    const { data: products, error: productsError } = await supabase
      .from("products")
      .select("id, post_id, title, category, price, description, image_url")
      .eq("store_id", store.id);
    if (productsError) throw productsError;
    setProfileProducts(products || []);
  } catch (error) {
    console.error("Failed to load profile content:", error);
    setProfileContentError(error.message || "Could not load your profile content.");
  } finally {
    setProfileContentLoading(false);
  }
}, [session]);

useEffect(() => {
  refreshProfileContent();
}, [refreshProfileContent]);

const refreshHomeContent = useCallback(async () => {
  setHomePostsLoading(true);
  setTrendingPostsLoading(true);
  setHomePostsError("");
  setTrendingPostsError("");

  const attachOwners = async (posts) => {
    const ownerIds = [...new Set(posts.map((post) => post.owner_id).filter(Boolean))];
    if (!ownerIds.length) return posts.map((post) => ({ ...post, owner: null }));

    const { data: owners, error } = await supabase
      .from("public_profiles")
      .select("id, username, display_name, avatar_url")
      .in("id", ownerIds);
    if (error) throw error;

    return posts.map((post) => ({
      ...post,
      owner: owners.find((owner) => owner.id === post.owner_id) || null,
    }));
  };

  const loadHomePosts = async () => {
    try {
      const { data: posts, error } = await supabase
        .from("videos")
        .select("*, products(id, title, price, image_url)")
        .order("created_at", { ascending: false })
        .limit(30);
      if (error) throw error;

      setHomePosts(await attachOwners(posts || []));
    } catch (error) {
      console.error("Failed to load homepage posts:", error);
      setHomePostsError(error.message || "Could not load posts.");
    } finally {
      setHomePostsLoading(false);
    }
  };

  const loadTrendingPosts = async () => {
    try {
      const now = new Date();
      const { data: recentPosts, error } = await supabase
        .from("videos")
        .select("*, products(id, title, price, image_url)")
        .gte("created_at", new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString())
        .lte("created_at", now.toISOString())
        .order("created_at", { ascending: false });
      if (error) throw error;

      const postIds = (recentPosts || []).map((post) => post.id);
      if (!postIds.length) {
        setTrendingPosts([]);
        return;
      }

      const likeCounts = new Map();
      let offset = 0;
      while (true) {
        const { data: likes, error: likesError } = await supabase
          .from("likes")
          .select("post_id")
          .in("post_id", postIds)
          .range(offset, offset + 999);
        if (likesError) throw likesError;
        likes.forEach(({ post_id: postId }) => {
          likeCounts.set(postId, (likeCounts.get(postId) || 0) + 1);
        });
        if (likes.length < 1000) break;
        offset += 1000;
      }

      const rankedPosts = (recentPosts || [])
        .map((post) => ({ ...post, likeCount: likeCounts.get(post.id) || 0 }))
        .filter((post) => post.likeCount > 0)
        .sort(
          (first, second) =>
            second.likeCount - first.likeCount ||
            new Date(second.created_at).getTime() -
              new Date(first.created_at).getTime(),
        );
      setTrendingPosts(await attachOwners(rankedPosts));
    } catch (error) {
      console.error("Failed to load trending homepage posts:", error);
      setTrendingPostsError(error.message || "Could not load trending posts.");
    } finally {
      setTrendingPostsLoading(false);
    }
  };

  await Promise.all([loadHomePosts(), loadTrendingPosts()]);
}, []);

useEffect(() => {
  refreshHomeContent();
}, [refreshHomeContent]);

useEffect(() => {
  if (!isClearingVideoCache) return undefined;
  let isActive = true;
  const timeoutId = setTimeout(async () => {
    try {
      await clearVideoCacheAsync();
    } catch (error) {
      console.error("Failed to clear video cache:", error);
    }

    if (!isActive) return;
    const target = videoCacheTargetRef.current;
    videoCacheTargetRef.current = null;
    if (target?.type === "post") {
      setSelectedHomePost(target.item);
    } else if (target?.type === "trade") {
      setSelectedPostNavigation([]);
      setSelectedTrade(target.item);
    } else {
      setSelectedPostNavigation([]);
    }
    setIsClearingVideoCache(false);
  }, 0);

  return () => {
    isActive = false;
    clearTimeout(timeoutId);
  };
}, [isClearingVideoCache]);

const refreshAfterPostCreated = useCallback(async () => {
  await Promise.all([refreshProfileContent(), refreshHomeContent()]);
}, [refreshHomeContent, refreshProfileContent]);

const deleteProfilePost = async () => {
  if (!postToDelete || !session || isDeletingPost) return;

  setIsDeletingPost(true);
  try {
    const { data: deletedPost, error } = await supabase
      .from("videos")
      .delete()
      .eq("id", postToDelete.id)
      .eq("owner_id", session.user.id)
      .select("id")
      .maybeSingle();
    if (error) throw error;
    if (!deletedPost) {
      throw new Error("This post could not be found or you cannot delete it.");
    }

    setProfilePosts((current) =>
      current.filter((post) => post.id !== deletedPost.id),
    );
    setHomePosts((current) =>
      current.filter((post) => post.id !== deletedPost.id),
    );
    setTrendingPosts((current) =>
      current.filter((post) => post.id !== deletedPost.id),
    );
    setFavoriteTrades((current) => {
      const next = new Set(current);
      next.delete(deletedPost.id);
      return next;
    });
    if (selectedHomePost?.id === deletedPost.id) {
      setSelectedHomePost(null);
      setSelectedPostNavigation([]);
    }
    setPostToDelete(null);
    await Promise.all([refreshProfileContent(), refreshHomeContent()]);
  } catch (error) {
    Alert.alert("Unable to delete post", error.message || "Please try again.");
  } finally {
    setIsDeletingPost(false);
  }
};

const postsByCategory = useMemo(
  () =>
    homePosts.reduce((groups, post) => {
      const category = post.category?.trim() || "Other";
      if (!groups[category]) groups[category] = [];
      groups[category].push(post);
      return groups;
    }, {}),
  [homePosts],
);

useEffect(() => {
  if (!session) {
    setProfile(null);
    setFirstName("Vibes");
    setLastName("User");
    setProfileEmail("user@vibes.app");
    setBio("");
    return;
  }
  setShowAuth(false);
  setProfileEmail(session.user.email);

  supabase.from("users").select("*").eq("id", session.user.id).single()
    .then(({ data, error }) => {
      if (error) { console.error(error); return; }
      setProfile(data);
      const [first = "", ...rest] = (data.display_name || "").split(" ");
      setFirstName(first);
      setLastName(rest.join(" "));
      setBio(data.bio || "");
      if (data.gender) {
        setGender(data.gender[0].toUpperCase() + data.gender.slice(1));
      }
    });
}, [session]);

  useEffect(() => {
    if (!showProfileAnalytics) return undefined;

    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        setShowProfileAnalytics(false);
        return true;
      },
    );

    return () => subscription.remove();
  }, [showProfileAnalytics]);

  useEffect(() => {
    if (!showAccountPreferences || showProfileAnalytics || showNotifications) {
      return undefined;
    }

    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        setShowAccountPreferences(false);
        return true;
      },
    );

    return () => subscription.remove();
  }, [showAccountPreferences, showProfileAnalytics, showNotifications]);

  useEffect(() => {
    if (!showNotifications) return undefined;

    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        setShowNotifications(false);
        return true;
      },
    );

    return () => subscription.remove();
  }, [showNotifications]);

  useEffect(() => {
    if (!showMessages) return undefined;

    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        if (selectedMessageConversationId) {
          setSelectedMessageConversationId(null);
        } else if (activeTab === "Chat") {
          setShowMessages(false);
          setActiveTab("Home");
        } else {
          setShowMessages(false);
        }
        return true;
      },
    );

    return () => subscription.remove();
  }, [activeTab, selectedMessageConversationId, showMessages]);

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

  const recommendations = recommendationType === "lives" ? liveTrades : stores;
  const recommendationCardWidth = 150;
  const recommendationCardHeight = 150;
  const recommendationCardPitch = recommendationCardWidth + 12;
  const recommendationMaxOffset = Math.max(
    0,
    recommendations.length * recommendationCardPitch - 12 + 32 - viewportWidth,
  );
  const recommendationPageCount =
    Math.ceil(recommendationMaxOffset / recommendationCardPitch) + 1;
  useEffect(() => {
    if (activeTab !== "Search") return undefined;

    let cancelled = false;
    const rawQuery = search.trim();
    const query = rawQuery
      .replace(/[^\p{L}\p{N}_ -]/gu, "")
      .trim()
      .slice(0, 80);

    const timeoutId = setTimeout(async () => {
      setSearchRelatedQueries([]);
      setSearchFeed([]);
      setSearchIsFallback(false);

      if (!rawQuery || !query) {
        setSearchResults({ people: [], videos: [], products: [] });
        setSearchResultsError("");
        setSearchResultsLoading(false);
        return;
      }

      setSearchResultsLoading(true);
      setSearchResultsError("");
      try {
        const loadResults = async (terms) => {
          let peopleRequest = supabase
            .from("public_profiles")
            .select("id, username, display_name, avatar_url, followers_count");
          let videosRequest = supabase
            .from("videos")
            .select("id, owner_id, caption, category, media_type, video_url, image_urls, cover_url, created_at, products(id, title, price, image_url)")
            .eq("media_type", "video");
          let productsRequest = supabase
            .from("products")
            .select("id, store_id, post_id, title, category, price, description, image_url");

          if (terms.length) {
            const filters = (columns) =>
              columns.flatMap((column) =>
                terms.map((term) => `${column}.ilike.%${term}%`),
              ).join(",");
            peopleRequest = peopleRequest.or(
              filters(["username", "display_name"]),
            );
            videosRequest = videosRequest.or(
              filters(["caption", "category"]),
            );
            productsRequest = productsRequest.or(
              filters(["title", "category", "description"]),
            );
          } else {
            peopleRequest = peopleRequest
              .order("followers_count", { ascending: false });
            videosRequest = videosRequest
              .order("created_at", { ascending: false });
            productsRequest = productsRequest
              .order("title", { ascending: true });
          }

          const [peopleResult, videosResult, productsResult] = await Promise.all([
            peopleRequest.limit(12),
            videosRequest.limit(12),
            productsRequest.limit(12),
          ]);
          if (peopleResult.error) throw peopleResult.error;
          if (videosResult.error) throw videosResult.error;
          if (productsResult.error) throw productsResult.error;

          const ownerIds = [
            ...new Set((videosResult.data ?? []).map((post) => post.owner_id).filter(Boolean)),
          ];
          let owners = [];
          if (ownerIds.length) {
            const { data, error } = await supabase
              .from("public_profiles")
              .select("id, username, display_name, avatar_url")
              .in("id", ownerIds);
            if (error) throw error;
            owners = data ?? [];
          }

          return {
            people: peopleResult.data ?? [],
            videos: (videosResult.data ?? []).map((post) => ({
              ...post,
              owner: owners.find((owner) => owner.id === post.owner_id) || null,
            })),
            products: (productsResult.data ?? []).map((product) => ({
              ...product,
              image: product.image_url ? { uri: product.image_url } : undefined,
            })),
          };
        };

        let results = await loadResults(query ? [query] : []);
        if (cancelled) return;

        const hasMatches = results.people.length
          || results.videos.length
          || results.products.length;
        if (query && !hasMatches) {
          const stopWords = new Set(["and", "for", "the", "with", "from", "your"]);
          const terms = [...new Set(query.toLowerCase().split(/\s+/))]
            .filter((term) => term.length > 1 && !stopWords.has(term))
            .slice(0, 5);
          results = terms.length
            ? await loadResults(terms)
            : { people: [], videos: [], products: [] };
          if (cancelled) return;

          const { data: feedPosts, error: feedError } = await supabase
            .from("videos")
            .select("id, owner_id, caption, category, media_type, video_url, image_urls, cover_url, created_at, products(id, title, price, image_url)")
            .eq("media_type", "video")
            .order("created_at", { ascending: false })
            .limit(12);
          if (feedError) throw feedError;
          const feedOwnerIds = [
            ...new Set((feedPosts ?? []).map((post) => post.owner_id).filter(Boolean)),
          ];
          let feedOwners = [];
          if (feedOwnerIds.length) {
            const { data, error } = await supabase
              .from("public_profiles")
              .select("id, username, display_name, avatar_url")
              .in("id", feedOwnerIds);
            if (error) throw error;
            feedOwners = data ?? [];
          }

          const relatedVideoIds = new Set(results.videos.map((post) => post.id));
          const feed = (feedPosts ?? []).filter(
            (post) => !relatedVideoIds.has(post.id),
          ).map((post) => ({
            ...post,
            owner: feedOwners.find((owner) => owner.id === post.owner_id) || null,
          }));
          const suggestions = [...new Set([
            ...terms,
            ...feed.map((post) => post.category).filter(Boolean),
          ])]
            .filter((suggestion) => suggestion.toLowerCase() !== query.toLowerCase())
            .slice(0, 6);

          setSearchRelatedQueries(suggestions);
          setSearchFeed(feed);
          setSearchIsFallback(true);
        }

        setSearchResults(results);
      } catch (error) {
        if (cancelled) return;
        console.error("Failed to search:", error);
        setSearchResultsError(error.message || "Could not load search results.");
        setSearchResults({ people: [], videos: [], products: [] });
      } finally {
        if (!cancelled) setSearchResultsLoading(false);
      }
    }, rawQuery ? 250 : 0);

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, [activeTab, search]);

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

  const selectRecommendation = (index) => {
    setActiveIndex(index);
    carouselRef.current?.scrollTo({
      x: index * recommendationCardPitch,
      animated: true,
    });
  };

  const selectRecommendationType = (type) => {
    setRecommendationType(type);
    setActiveIndex(0);
    carouselRef.current?.scrollTo({ x: 0, animated: false });
  };

  const renderHomeHeader = () => (
    <>
      <View style={styles.section}>
        <View style={styles.recommendationHeader}>
          <Text style={styles.sectionTitle}>Recommended for you</Text>
          <View style={styles.recommendationTypeSwitch}>
            {[
              { value: "lives", label: "Lives" },
              { value: "stores", label: "Stores" },
            ].map(({ value, label }) => (
              <Pressable
                key={value}
                accessibilityRole="button"
                accessibilityState={{ selected: recommendationType === value }}
                onPress={() => selectRecommendationType(value)}
                style={[
                  styles.recommendationTypeButton,
                  recommendationType === value &&
                    styles.recommendationTypeButtonSelected,
                ]}
              >
                <Text
                  style={[
                    styles.recommendationTypeText,
                    recommendationType === value &&
                      styles.recommendationTypeTextSelected,
                  ]}
                >
                  {label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <ScrollView
          ref={carouselRef}
          horizontal
          nestedScrollEnabled
          snapToInterval={recommendationCardPitch}
          decelerationRate="fast"
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.recommendationCarousel}
          onMomentumScrollEnd={({ nativeEvent }) => {
            const isAtEnd =
              nativeEvent.contentOffset.x >= recommendationMaxOffset - 1;
            const index = isAtEnd
              ? recommendationPageCount - 1
              : Math.round(
                  nativeEvent.contentOffset.x / recommendationCardPitch,
                );
            setActiveIndex(index);
          }}
        >
          {recommendations.map((item) =>
            recommendationType === "lives" ? (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityLabel={`Watch ${item.host}'s live video and comments`}
                onPress={() => {
                  setActiveVideo(null);
                  videoCacheAnchorIndexRef.current = liveTrades.findIndex(
                    (liveTrade) => liveTrade.id === item.id,
                  );
                  setSelectedTrade(item);
                }}
                style={[
                  styles.featuredImage,
                  {
                    width: recommendationCardWidth,
                    height: recommendationCardHeight,
                  },
                ]}
              >
                <Image
                  source={item.thumbnail}
                  style={StyleSheet.absoluteFill}
                  resizeMode="cover"
                />
                <View style={styles.featuredShade} />
                <Text style={styles.recommendationLiveBadge}>LIVE</Text>
                <View style={styles.featuredViewerBadge}>
                  <Ionicons name="eye-outline" size={14} color="#ffffff" />
                  <Text style={styles.viewerText}>{item.viewers} watching</Text>
                </View>
              </Pressable>
            ) : (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityLabel={`Browse ${item.name}`}
                onPress={() => setActiveTab("Store")}
                style={[
                  styles.featuredImage,
                  {
                    width: recommendationCardWidth,
                    height: recommendationCardHeight,
                  },
                ]}
              >
                <Image
                  source={item.image}
                  style={StyleSheet.absoluteFill}
                  resizeMode="cover"
                />
                <View style={styles.featuredShade} />
                <View style={styles.recommendationStoreText}>
                  <Text style={styles.recommendationStoreName}>
                    {item.name}
                  </Text>
                  <Text style={styles.recommendationStoreLocation}>
                    {item.location}
                  </Text>
                </View>
              </Pressable>
            ),
          )}
        </ScrollView>

        <View style={styles.pagination}>
          {Array.from({ length: recommendationPageCount }, (_, index) => (
            <Pressable
              key={index}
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
        <SectionTitle styles={styles}>Live now</SectionTitle>
      </View>
    </>
  );

  const homePostCardWidth = (viewportWidth - 44) / 2;
  const clearViewerVideoCache = (target = null) => {
    videoCacheTargetRef.current = target;
    setSelectedHomePost(null);
    setSelectedTrade(null);
    setIsClearingVideoCache(true);
  };
  const openMessageConversation = (recipientId) => {
    if (!recipientId || recipientId === session?.user?.id) return;
    setSelectedPublicProfileModalId(null);
    if (!session) {
      clearViewerVideoCache();
      setSelectedPublicProfileId(null);
      setAuthMode("login");
      setShowAuth(true);
      return;
    }

    setSelectedHomePost(null);
    setSelectedPostNavigation([]);
    setSelectedTrade(null);
    setSelectedPublicProfileId(null);
    setSelectedMessageConversationId(recipientId);
    setShowMessages(true);
    setActiveTab("Chat");
  };
  const openPublicProfilePage = (profileId) => {
    setSelectedPublicProfileModalId(null);
    setSelectedPublicProfileId(profileId);
  };
  const renderHomePostCard = (post, likeCount, navigationPosts) => (
    <HomePostCard
      key={post.id}
      post={post}
      width={homePostCardWidth}
      likeCount={likeCount}
      onPress={() => {
        setSelectedPostNavigation(navigationPosts);
        videoCacheAnchorIndexRef.current = navigationPosts.findIndex(
          (item) => item.id === post.id,
        );
        setSelectedHomePost(post);
      }}
      onOpenProfile={openPublicProfilePage}
      onOpenProfileModal={setSelectedPublicProfileModalId}
    />
  );

  const renderTrendingPosts = () => (
    <View style={styles.homePostsSection}>
      <Text style={styles.sectionTitle}>Trending</Text>
      {trendingPostsError ? (
        <Text style={styles.emptyText}>{trendingPostsError}</Text>
      ) : trendingPostsLoading && !trendingPosts.length ? (
        null
      ) : trendingPosts.length ? (
        <View style={styles.homePostsGrid}>
          {trendingPosts.map((post) =>
            renderHomePostCard(post, post.likeCount, trendingPosts),
          )}
        </View>
      ) : (
        <Text style={styles.emptyText}>No recent posts yet.</Text>
      )}
    </View>
  );

  const renderPostsByCategory = () => (
    <View style={styles.homePostsSection}>
      <Text style={styles.sectionTitle}>Posts by category</Text>
      {homePostsError ? (
        <Text style={styles.emptyText}>{homePostsError}</Text>
      ) : homePostsLoading && !homePosts.length ? (
        null
      ) : homePosts.length ? (
        Object.entries(postsByCategory).map(([category, posts]) => (
          <View key={category} style={styles.homePostCategory}>
            <Text style={styles.homePostCategoryTitle}>{category}</Text>
            <View style={styles.homePostsGrid}>
              {posts.map((post) =>
                renderHomePostCard(post, undefined, posts),
              )}
            </View>
          </View>
        ))
      ) : (
        <Text style={styles.emptyText}>No posts yet.</Text>
      )}
    </View>
  );

  const renderHomeFooter = () => (
    <>
      {renderTrendingPosts()}
      {renderPostsByCategory()}
    </>
  );

  const renderHome = () => (
    <FlatList
      data={liveTrades}
      extraData={{
        activeVideo,
        homePosts,
        trendingPosts,
        homePostsLoading,
        trendingPostsLoading,
        homePostsError,
        trendingPostsError,
        favoriteTrades,
        followedLiveTrades,
        subscribedLiveTrades,
      }}
      numColumns={2}
      columnWrapperStyle={styles.liveCardRow}
      keyExtractor={(item) => String(item.id)}
      renderItem={({ item }) => (
        <LiveCard
          trade={item}
          cardWidth={(viewportWidth - 44) / 2}
          isLive
          showCreatorActions
          styles={styles}
          isFavorite={favoriteTrades.has(item.id)}
          isFollowing={followedLiveTrades.has(item.id)}
          isSubscribed={subscribedLiveTrades.has(item.id)}
          isActive={
            activeVideo?.type === "feed" && activeVideo.id === item.id
          }
          onToggleFollow={() =>
            setFollowedLiveTrades((current) => {
              const next = new Set(current);
              if (next.has(item.id)) next.delete(item.id);
              else next.add(item.id);
              return next;
            })
          }
          onSubscribe={() =>
            setSubscribedLiveTrades((current) => new Set(current).add(item.id))
          }
          onToggleFavorite={() =>
            setFavoriteTrades((current) => {
              const next = new Set(current);
              if (next.has(item.id)) next.delete(item.id);
              else next.add(item.id);
              return next;
            })
          }
          onPress={() => {
            setActiveVideo(null);
            setSelectedTrade(item);
          }}
        />
      )}
      ListHeaderComponent={renderHomeHeader()}
      ListFooterComponent={renderHomeFooter}
      onViewableItemsChanged={onViewableItemsChanged}
      viewabilityConfig={viewabilityConfig}
      initialNumToRender={2}
      maxToRenderPerBatch={2}
      windowSize={3}
      removeClippedSubviews={false}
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

  const saveProfile = async () => {
  if (!session) {
    setSaveMessage("Log in to save your profile.");
    return;
  }
  setSaving(true);
  setSaveMessage("");
  const { data, error } = await supabase
    .from("users")
    .update({
      display_name: `${firstName.trim()} ${lastName.trim()}`.trim(),
      gender: gender.toLowerCase(),
      bio: bio.trim() || null,
    })
    .eq("id", session.user.id)
    .select()
    .single();
  setSaving(false);
  if (error) {
    setSaveMessage(error.message);
    return;
  }
  setProfile(data);
  setShowProfileSettings(false);
};

const pickAvatar = async () => {
  if (!session) return;
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.5,
  });
  if (result.canceled) return;

  try {
    const asset = result.assets[0];
    const file = await (await fetch(asset.uri)).arrayBuffer();
    if (file.byteLength > 2 * 1024 * 1024) throw new Error("Choose an image under 2 MB.");

    const path = `${session.user.id}/avatar`;
    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(path, file, { upsert: true, contentType: asset.mimeType || "image/jpeg" });
    if (uploadError) throw uploadError;

    const { data: link } = supabase.storage.from("avatars").getPublicUrl(path);
    const { data, error } = await supabase
      .from("users")
      .update({ avatar_url: `${link.publicUrl}?t=${Date.now()}` })
      .eq("id", session.user.id)
      .select()
      .single();
    if (error) throw error;
    setProfile(data);
  } catch (err) {
    Alert.alert("Error", err.message);
  }
};
  const renderContent = () => {
    if (activeTab === "Profile" && showNotifications) {
      return (
        <NotificationsScreen
          userId={session?.user?.id}
        />
      );
    }

    if (activeTab === "Profile" && showProfileAnalytics) {
      return (
        <AnalyticsScreen
          userId={session?.user?.id}
          viewportWidth={viewportWidth}
          styles={styles}
        />
      );
    }

    if (activeTab === "Profile" && showAccountPreferences) {
      return (
        <AccountPreferencesScreen
          session={Boolean(session)}
          styles={styles}
          onAction={handleAccountPreferencesAction}
        />
      );
    }

    if (activeTab === "Profile" && showProfileSettings) {
      return (
        <View style={styles.profileSettingsContent}>
          <Pressable onPress={pickAvatar} style={styles.profileSettingsAvatarWrap}>
            <View style={styles.profileSettingsAvatar}>
              <Text style={styles.profileAvatarInitials}>
               {profile?.avatar_url ? (
  <Image source={{ uri: profile.avatar_url }}
    style={{ width: "100%", height: "100%", borderRadius: 999 }} />
) : (
  <Text style={styles.profileAvatarInitials}>
    {`${firstName[0] || ""}${lastName[0] || ""}`.toUpperCase()}
  </Text>
)}
              </Text>
            </View>
            <View style={styles.profileCameraBadge}>
              <Ionicons name="camera-outline" size={16} color="#18181b" />
            </View>
          </Pressable>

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
                color="#a1a1aa"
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
                      color={gender === option ? BRAND_COLOR : "#a1a1aa"}
                    />
                  </Pressable>
                ))}
              </View>
            ) : null}

            <View>
              <View style={styles.profileBioLabelRow}>
                <Text style={styles.profileFieldLabel}>Bio</Text>
                <Text style={styles.profileBioCounter}>{bio.length}/30</Text>
              </View>
              <TextInput
                accessibilityLabel="Bio"
                value={bio}
                onChangeText={setBio}
                style={styles.profileBioInput}
                placeholder="Add a bio"
                placeholderTextColor="#a1a1aa"
                multiline
                maxLength={30}
                textAlignVertical="top"
              />
            </View>

            <Text style={styles.profileFieldLabel}>Email</Text>
            <TextInput
              accessibilityLabel="Email address"
              value={profileEmail}
              editable={false}
              onChangeText={setProfileEmail}
              style={styles.profileFieldInput}
              placeholder="Email Address"
              placeholderTextColor="#a1a1aa"
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

{saveMessage ? (
  <Text style={styles.authStatusMessage}>{saveMessage}</Text>
) : null}
<Pressable
  accessibilityRole="button"
  onPress={saveProfile}
  disabled={saving}
  style={styles.profileUpdateButton}>
     <Text style={styles.profileUpdateButtonText}>
    {saving ? "Saving..." : "Update"}
  </Text>
</Pressable>
        </View>
      );
    }

    if (activeTab === "Search") {
      const searchQuery = search.trim();
      const productCardWidth = (viewportWidth - 26) / 2;

      return (
        <View style={styles.searchScreen}>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={19} color="#71717a" />
            <TextInput
              accessibilityLabel="Search people, videos, and products"
              placeholder="Search users, videos, and products..."
              placeholderTextColor="#a1a1aa"
              value={search}
              onChangeText={setSearch}
              onSubmitEditing={() => recordSearch(search)}
              style={styles.searchBarInput}
              returnKeyType="search"
              autoCorrect={false}
            />
          </View>

          <ScrollView
            style={styles.searchResultsScroll}
            contentContainerStyle={{
              paddingBottom: 92 + insets.bottom,
            }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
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
              {searchHistory.length === 0 ? (
                <Text style={styles.searchRecentEmpty}>
                  Your searches will appear here.
                </Text>
              ) : null}
            </View>
          ) : null}

          {searchQuery ? (
            <>
          {searchIsFallback && searchQuery ? (
            <View style={styles.searchFallback}>
              <Text style={styles.searchFallbackMessage}>
                {searchRelatedQueries.length
                  ? "No exact matches. Try a related search:"
                  : "No exact matches. Here are some recent videos:"}
              </Text>
              <View style={styles.searchSuggestionRow}>
                {searchRelatedQueries.map((suggestion) => (
                  <Pressable
                    key={suggestion}
                    accessibilityRole="button"
                    accessibilityLabel={`Search for ${suggestion}`}
                    onPress={() => {
                      setSearch(suggestion);
                      recordSearch(suggestion);
                    }}
                    style={styles.searchSuggestion}
                  >
                    <Text style={styles.searchSuggestionText}>{suggestion}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          {searchResultsLoading ? (
            <ActivityIndicator
              accessibilityLabel="Loading search results"
              color="#71717a"
              style={styles.searchLoading}
            />
          ) : searchResultsError ? (
            <Text style={styles.emptyText}>{searchResultsError}</Text>
          ) : searchResults.people.length
            || searchResults.videos.length
            || searchResults.products.length
            || searchFeed.length ? (
            <>
              {searchResults.people.length ? (
                <View style={styles.searchResultSection}>
                  <Text style={styles.searchSectionHeading}>
                    {searchIsFallback ? "Related users" : "Users"}
                  </Text>
                  {searchResults.people.map((person) => {
                    const displayName =
                      person.display_name || person.username || "Vibes member";
                    return (
                      <Pressable
                        key={person.id}
                        accessibilityRole="button"
                        accessibilityLabel={`Open ${displayName}'s profile`}
                        onPress={() => setSelectedPublicProfileModalId(person.id)}
                        style={styles.searchUserRow}
                      >
                        {person.avatar_url ? (
                          <Image
                            source={{ uri: person.avatar_url }}
                            style={styles.searchUserAvatar}
                          />
                        ) : (
                          <View style={styles.searchUserAvatarFallback}>
                            <Text style={styles.searchUserAvatarInitial}>
                              {displayName?.[0]?.toUpperCase() || "V"}
                            </Text>
                          </View>
                        )}
                        <View style={styles.searchUserCopy}>
                          <Text numberOfLines={1} style={styles.searchUserName}>
                            {displayName}
                          </Text>
                          <Text numberOfLines={1} style={styles.searchUserHandle}>
                            {person.username ? `@${person.username}` : "Vibes member"}
                          </Text>
                        </View>
                        <Ionicons name="chevron-forward" size={16} color="#71717a" />
                      </Pressable>
                    );
                  })}
                </View>
              ) : null}

              {searchResults.videos.length ? (
                <View style={styles.searchResultSection}>
                  <Text style={styles.searchSectionHeading}>
                    {searchIsFallback ? "Related videos" : "Videos"}
                  </Text>
                  <View style={styles.searchVideoGrid}>
                    {searchResults.videos.map((post) =>
                      renderHomePostCard(post, undefined, searchResults.videos),
                    )}
                  </View>
                </View>
              ) : null}

              {searchResults.products.length ? (
                <View style={styles.searchResultSection}>
                  <Text style={styles.searchSectionHeading}>
                    {searchIsFallback ? "Related products" : "Products"}
                  </Text>
                  <View style={styles.searchProductGrid}>
                    {searchResults.products.map((product) => (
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
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`View ${product.title}`}
                            onPress={() => setSelectedProduct(product)}
                            style={StyleSheet.absoluteFill}
                          >
                            {product.image ? (
                              <Image
                                source={product.image}
                                style={styles.searchProductImage}
                                resizeMode="cover"
                              />
                            ) : null}
                          </Pressable>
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
                                  ? "#ffffff"
                                  : "#a1a1aa"
                              }
                            />
                          </Pressable>
                        </View>
                        <Text numberOfLines={1} style={styles.searchMerchantName}>
                          {product.category || "Product"}
                        </Text>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`View ${product.title}`}
                          onPress={() => setSelectedProduct(product)}
                        >
                          <Text numberOfLines={1} style={styles.searchProductTitle}>
                            {product.title}
                          </Text>
                        </Pressable>
                        <Text style={styles.searchProductPrice}>
                          ${product.price}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              ) : null}

              {searchFeed.length ? (
                <View style={styles.searchResultSection}>
                  <Text style={styles.searchSectionHeading}>Recommended feed</Text>
                  <View style={styles.searchVideoGrid}>
                    {searchFeed.map((post) =>
                      renderHomePostCard(post, undefined, searchFeed),
                    )}
                  </View>
                </View>
              ) : null}
            </>
          ) : (
            <Text style={styles.emptyText}>
              {searchIsFallback
                ? "No related results are available yet."
                : "No people, videos, or products match your search."}
            </Text>
          )}
            </>
          ) : null}
          </ScrollView>
        </View>
      );
    }

    if (activeTab === "Store") {
      return (
        <View style={styles.storeScreen}>
          <View style={styles.storeSearchBar}>
            <Ionicons name="search" size={19} color="#a1a1aa" />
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
                color="#000000"
              />
            </Pressable>
          </View>
          <ScrollView
            style={styles.storeContentScroll}
            contentContainerStyle={{
              paddingBottom: 92 + insets.bottom,
            }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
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
                        favoriteProducts.has(product.id) ? "#e11d48" : "#f5f5f5"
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
          </ScrollView>
        </View>
      );
    }

    const videoProfileItems = profilePosts
      .filter((post) => post.media_type === "video")
      .map((post) => {
        const linkedProduct = profileProducts.find(
          (product) => product.post_id === post.id,
        );
        const productImageUrl =
          linkedProduct?.image_url ||
          post.cover_url ||
          post.image_urls?.[0] ||
          null;
        const product = linkedProduct
          ? {
              ...linkedProduct,
              price: Number(linkedProduct.price || 0),
              image: productImageUrl ? { uri: productImageUrl } : null,
            }
          : null;

        return {
          type: "video",
          item: {
            id: post.id,
            post: {
              ...post,
              owner: {
                id: session?.user?.id,
                display_name: `${firstName} ${lastName}`.trim(),
                username: profile?.username,
                avatar_url: profile?.avatar_url,
              },
              products: product ? [product] : [],
            },
          },
        };
      });
    const productProfileItems = profileProducts.map((product) => {
      const post = profilePosts.find((item) => item.id === product.post_id);
      const imageUrl =
        product.image_url || post?.cover_url || post?.image_urls?.[0] || null;
      return {
        type: "product",
        item: {
          ...product,
          price: Number(product.price || 0),
          image: imageUrl ? { uri: imageUrl } : null,
        },
      };
    });
    const likedProfileItems = [
      ...videoProfileItems.filter(({ item }) => favoriteTrades.has(item.id)),
      ...productProfileItems.filter(({ item }) => favoriteProducts.has(item.id)),
    ];
    const profileCardItems =
      profileContentTab === "videos"
        ? videoProfileItems
        : profileContentTab === "store"
          ? productProfileItems
          : likedProfileItems;
    const profileVideoNavigation = profileCardItems
      .filter(({ type }) => type === "video")
      .map(({ item }) => item.post);
    const profileCardWidth = (viewportWidth - 18) / 2;

    return (
      <View style={styles.profileScreen}>
        <View style={styles.profileHero}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="View profile photo"
            accessibilityState={{ disabled: !session }}
            onPress={() => setShowProfilePhoto(true)}
            disabled={!session}
            style={styles.profileAvatar}
          >
            {profile?.avatar_url ? (
  <Image
    source={{ uri: profile.avatar_url }}
    style={styles.profileAvatarImage}
  />
            ) : (
  <Text style={styles.profileAvatarInitials}>
    {`${firstName[0] || ""}${lastName[0] || ""}`.toUpperCase()}
  </Text>
            )}
          </Pressable>
          <Text style={styles.profileName}>
            {firstName} {lastName}
          </Text>
          {profile?.bio ? (
            <Text style={styles.profileBio}>{profile.bio}</Text>
          ) : null}

          <View style={styles.profileStats}>
            <View style={styles.profileStat}>
              <Text style={styles.profileStatValue}>{profile?.followers_count ?? 0}</Text>
              <Text style={styles.profileStatLabel}>Followers</Text>
            </View>
            <View style={styles.profileStat}>
              <Text style={styles.profileStatValue}>${Number(profile?.balance ?? 0).toFixed(2)}</Text>
              <Text style={styles.profileStatLabel}>Balance</Text>
            </View>
            <View style={styles.profileStat}>
              <Text style={styles.profileStatValue}>{profile?.subscribers_count ?? 0}</Text>
              <Text style={styles.profileStatLabel}>Subscribers</Text>
            </View>
          </View>
          <View accessibilityRole="tablist" style={styles.profileContentTabs}>
            {profileContentTabs.map((tab) => {
              const isSelected = profileContentTab === tab.id;
              return (
                <Pressable
                  key={tab.id}
                  accessibilityRole="tab"
                  accessibilityLabel={tab.label}
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => setProfileContentTab(tab.id)}
                  style={styles.profileContentTab}
                >
                  <Ionicons
                    name={tab.icon}
                    size={24}
                    color={isSelected ? "#f5f5f5" : "#a1a1aa"}
                  />
                  <View
                    style={[
                      styles.profileContentTabIndicator,
                      isSelected && styles.profileContentTabIndicatorActive,
                    ]}
                  />
                </Pressable>
              );
            })}
          </View>
        </View>
        {session ? (
          <View style={styles.profileContentGrid}>
            {profileContentError ? (
              <Text style={styles.profileContentEmpty}>{profileContentError}</Text>
            ) : profileContentLoading && !profileCardItems.length ? (
              <Text style={styles.profileContentEmpty}>Loading your content...</Text>
            ) : profileCardItems.length ? (
              profileCardItems.map(({ type, item }) =>
                type === "video" ? (
                  <HomePostCard
                    key={`video-${item.id}`}
                    post={item.post}
                    width={profileCardWidth}
                    isFavorite={favoriteTrades.has(item.id)}
                    onToggleFavorite={() =>
                      setFavoriteTrades((current) => {
                        const next = new Set(current);
                        if (next.has(item.id)) next.delete(item.id);
                        else next.add(item.id);
                        return next;
                      })
                    }
                    onDelete={
                      profileContentTab === "videos"
                        ? () => setPostToDelete(item.post)
                        : undefined
                    }
                    onPress={() => {
                      setActiveVideo(null);
                      setSelectedTrade(null);
                      setSelectedProduct(null);
                      setSelectedPostNavigation(profileVideoNavigation);
                      videoCacheAnchorIndexRef.current =
                        profileVideoNavigation.findIndex(
                          (post) => post.id === item.id,
                        );
                      setSelectedHomePost(item.post);
                    }}
                    onOpenProfile={openPublicProfilePage}
                    onOpenProfileModal={setSelectedPublicProfileModalId}
                  />
                ) : (
                  <View
                    key={`product-${item.id}`}
                    style={[
                      styles.homeProductCard,
                      { width: profileCardWidth },
                    ]}
                  >
                    <View style={styles.homeProductImageFrame}>
                      {item.image ? (
                        <Image
                          source={item.image}
                          style={styles.homeProductImage}
                          resizeMode="cover"
                        />
                      ) : null}
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`View ${item.title}`}
                        onPress={() => setSelectedProduct(item)}
                        style={StyleSheet.absoluteFill}
                      />
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`${
                          favoriteProducts.has(item.id)
                            ? "Remove from"
                            : "Add to"
                        } favorites: ${item.title}`}
                        accessibilityState={{
                          selected: favoriteProducts.has(item.id),
                        }}
                        onPress={() =>
                          setFavoriteProducts((current) => {
                            const next = new Set(current);
                            if (next.has(item.id)) next.delete(item.id);
                            else next.add(item.id);
                            return next;
                          })
                        }
                        style={styles.homeProductFavoriteButton}
                      >
                        <Ionicons
                          name={
                            favoriteProducts.has(item.id)
                              ? "heart"
                              : "heart-outline"
                          }
                          size={19}
                          color={
                            favoriteProducts.has(item.id) ? "#e11d48" : "#f5f5f5"
                          }
                        />
                      </Pressable>
                    </View>
                    <Text style={styles.homeProductTitle} numberOfLines={1}>
                      {item.title}
                    </Text>
                    <Text style={styles.homeProductPrice}>
                      ${item.price.toFixed(2)}
                    </Text>
                  </View>
                ),
              )
            ) : (
              <Text style={styles.profileContentEmpty}>
                {profileContentTab === "videos"
                  ? "You haven't uploaded any videos yet."
                  : profileContentTab === "store"
                    ? "You haven't added any products yet."
                    : "No liked content yet."}
              </Text>
            )}
          </View>
        ) : (
          <View style={styles.profileLoginPrompt}>
            <Text style={styles.profileLoginMessage}>To view your{"\n"}profile</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Log in to view your profile"
              onPress={() => {
                setAuthMode("login");
                setShowAuth(true);
              }}
              style={styles.profileLoginButton}
            >
              <Text style={styles.profileLoginButtonText}>login</Text>
            </Pressable>
          </View>
        )}
      </View>
    );
  };

  if (isClearingVideoCache) {
    return (
      <View style={[styles.splashScreen, styles.splashLoadingScreen]}>
        <StatusBar barStyle="light-content" backgroundColor="#000000" />
        <ActivityIndicator size="large" color={BRAND_COLOR} />
      </View>
    );
  }

  if (selectedHomePost) {
    const linkedProduct = Array.isArray(selectedHomePost.products)
      ? selectedHomePost.products[0]
      : selectedHomePost.products;
    const productImage =
      linkedProduct?.image_url ||
      selectedHomePost.cover_url ||
      selectedHomePost.image_urls?.[0];
    const postProduct = linkedProduct
      ? {
          ...linkedProduct,
          price: Number(linkedProduct.price || 0),
          image: productImage ? { uri: productImage } : null,
        }
      : null;
    const creatorName =
      selectedHomePost.owner?.display_name ||
      selectedHomePost.owner?.username ||
      "Vibes member";

    return (
      <LiveTradeScreen
        key={`post-${selectedHomePost.id}`}
        post={selectedHomePost}
        trade={{
          id: selectedHomePost.id,
          host: creatorName,
          title: selectedHomePost.caption || "Post",
          language: selectedHomePost.category || "Post",
          viewers: selectedHomePost.viewers || 0,
          video:
            selectedHomePost.media_type === "video"
              ? selectedHomePost.video_url
              : null,
        }}
        product={postProduct}
        onClose={() => {
          clearViewerVideoCache();
        }}
        onPurchase={(item) => {
          clearViewerVideoCache();
          setSelectedProduct(item);
        }}
        onNavigateTrade={(direction) => {
          const currentIndex = selectedPostNavigation.findIndex(
            (item) => item.id === selectedHomePost.id,
          );
          const nextIndex = currentIndex + direction;
          const nextPost = selectedPostNavigation[nextIndex];
          if (!nextPost) return;

          if (Math.abs(nextIndex - videoCacheAnchorIndexRef.current) >= 5) {
            videoCacheAnchorIndexRef.current = nextIndex;
            clearViewerVideoCache({ type: "post", item: nextPost });
          } else {
            setSelectedHomePost(nextPost);
          }
        }}
        insets={insets}
        styles={styles}
        isAuthenticated={Boolean(session)}
        currentUserId={session?.user?.id}
        onMessage={openMessageConversation}
        onRequestLogin={() => {
          clearViewerVideoCache();
          setAuthMode("login");
          setShowAuth(true);
        }}
      />
    );
  }

  if (selectedProduct) {
    return (
      <StoreProductDetailScreen
        key={selectedProduct.id}
        product={selectedProduct}
        isFavorite={favoriteProducts.has(selectedProduct.id)}
        styles={styles}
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
    const product = selectedTrade.isProfilePost
      ? selectedTrade.product
      : storeProducts.find((item) => item.id === selectedTrade.productId);
    return (
      <LiveTradeScreen
        key={selectedTrade.id}
        trade={selectedTrade}
        product={product}
        onClose={() => clearViewerVideoCache()}
        onPurchase={(item) => {
          clearViewerVideoCache();
          setSelectedProduct(item);
        }}
        onNavigateTrade={(direction) => {
          if (selectedTrade.isProfilePost) return;
          const currentIndex = liveTrades.findIndex(
            (item) => item.id === selectedTrade.id,
          );
          const nextIndex = currentIndex + direction;
          const nextTrade = liveTrades[nextIndex];
          if (nextTrade) {
            setActiveVideo(null);
            if (Math.abs(nextIndex - videoCacheAnchorIndexRef.current) >= 5) {
              videoCacheAnchorIndexRef.current = nextIndex;
              clearViewerVideoCache({ type: "trade", item: nextTrade });
            } else {
              setSelectedTrade(nextTrade);
            }
          }
        }}
        insets={insets}
        styles={styles}
        isAuthenticated={Boolean(session)}
        currentUserId={session?.user?.id}
        onMessage={openMessageConversation}
        onRequestLogin={() => {
          clearViewerVideoCache();
          setAuthMode("login");
          setShowAuth(true);
        }}
      />
    );
  }

  if (showSplash || loading) {
    const splashLogoSize = Math.min(190, viewportWidth * 0.54);

    return (
      <View style={styles.splashScreen}>
        <StatusBar hidden />
        <Animated.View
          style={[
            styles.splashContent,
            {
              paddingTop: Math.max(48, viewportHeight * 0.095),
              opacity: splashOpacity,
              transform: [{ scale: splashScale }],
            },
          ]}
        >
          <Image
            accessibilityLabel="Naa logo"
            source={require("../assets/naa-logo.png")}
            resizeMode="contain"
            style={[
              styles.splashLogo,
              { width: splashLogoSize, height: splashLogoSize },
            ]}
          />
          <Text style={styles.splashTitle}>
            {"Discover\ntrending\nstyles"}
          </Text>
        </Animated.View>
      </View>
    );
  }

  if (
    session &&
    profile?.id === session.user.id &&
    profile.onboarded === false
  ) {
    return (
      <OnboardingScreen
        userId={session.user.id}
        onDone={() => setProfile((p) => ({ ...p, onboarded: true }))}
      />
    );
  }

  if (selectedPublicProfileId) {
    return (
      <>
        <PublicProfileScreen
          profileId={selectedPublicProfileId}
          currentUserId={session?.user?.id}
          onBack={() => setSelectedPublicProfileId(null)}
          onMessage={openMessageConversation}
          onRequestLogin={() => {
            setSelectedPublicProfileId(null);
            setSelectedPublicProfileModalId(null);
            setAuthMode("login");
            setShowAuth(true);
          }}
          onOpenProfile={openPublicProfilePage}
          onOpenProfileModal={setSelectedPublicProfileModalId}
          onOpenPost={(post, navigationPosts) => {
            setSelectedPublicProfileModalId(null);
            setSelectedPostNavigation(navigationPosts);
            videoCacheAnchorIndexRef.current = navigationPosts.findIndex(
              (item) => item.id === post.id,
            );
            setSelectedHomePost(post);
          }}
          onOpenProduct={(product) => {
            setSelectedPublicProfileModalId(null);
            setSelectedProduct(product);
          }}
        />
        <PublicProfileModal
          profileId={selectedPublicProfileModalId}
          currentUserId={session?.user?.id}
          onClose={() => setSelectedPublicProfileModalId(null)}
          onMessage={openMessageConversation}
          onRequestLogin={() => {
            setSelectedPublicProfileModalId(null);
            setAuthMode("login");
            setShowAuth(true);
          }}
          onOpenProfile={openPublicProfilePage}
          onOpenProfileModal={setSelectedPublicProfileModalId}
          onOpenPost={(post, navigationPosts) => {
            setSelectedPublicProfileModalId(null);
            setSelectedPostNavigation(navigationPosts);
            videoCacheAnchorIndexRef.current = navigationPosts.findIndex(
              (item) => item.id === post.id,
            );
            setSelectedHomePost(post);
          }}
          onOpenProduct={(product) => {
            setSelectedPublicProfileModalId(null);
            setSelectedProduct(product);
          }}
        />
      </>
    );
  }

  return (
    <View style={styles.appRoot}>
      <SafeAreaView
        style={[
          styles.safeArea,
          showProfileAnalytics && styles.analyticsSafeArea,
        ]}
        edges={["top"]}
      >
        <StatusBar
          barStyle="light-content"
          backgroundColor="#000000"
        />
        {activeTab !== "Home" &&
        activeTab !== "Store" &&
        activeTab !== "Search" &&
        !showMessages ? (
          <View
            style={[
              styles.topBar,
              activeTab === "Profile" &&
                !showProfileAnalytics &&
                !showAccountPreferences &&
                styles.profileTopBar,
              showProfileSettings && styles.profileSettingsTopBar,
              showAccountPreferences &&
                !showProfileAnalytics &&
                styles.profileSettingsTopBar,
              (showProfileAnalytics || showNotifications) &&
                styles.analyticsTopBar,
            ]}
          >
            {showProfileSettings ||
            showProfileAnalytics ||
            showAccountPreferences ||
            showNotifications ? (
              <>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    showNotifications
                      ? "Back to settings"
                      : "Back to profile"
                  }
                  onPress={() => {
                    if (showNotifications) {
                      setShowNotifications(false);
                    } else if (showProfileAnalytics) {
                      setShowProfileAnalytics(false);
                    } else if (showAccountPreferences) {
                      setShowAccountPreferences(false);
                    } else {
                      setShowProfileSettings(false);
                    }
                  }}
                  style={[
                    styles.profileBackButton,
                    (showProfileAnalytics || showNotifications) &&
                      styles.analyticsBackButton,
                  ]}
                >
                  <Ionicons
                    name="chevron-back"
                    size={21}
                    color="#f5f5f5"
                  />
                </Pressable>
                <Text
                  style={[
                    styles.profileSettingsTitle,
                    (showProfileAnalytics || showNotifications) &&
                      styles.analyticsTopBarTitle,
                  ]}
                >
                  {showNotifications
                    ? "Notifications"
                    : showProfileAnalytics
                    ? "Analytics"
                    : showAccountPreferences
                      ? "Settings"
                      : "Profile Settings"}
                </Text>
                <View style={styles.profileBackButton} />
              </>
            ) : (
              <>
                <Text style={styles.topBarTitle}>{activeTab}</Text>
                {activeTab === "Profile" && session ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Profile options"
                    accessibilityState={{ expanded: showProfileMenu }}
                    onPress={() => setShowProfileMenu(true)}
                    style={styles.profileEditButton}
                  >
                    <Ionicons
                      name="ellipsis-vertical"
                      size={22}
                      color="#f5f5f5"
                    />
                  </Pressable>
                ) : null}
              </>
            )}
          </View>
        ) : null}

        {showMessages ? (
          <MessagesScreen
            selectedConversationId={selectedMessageConversationId}
            onSelectConversation={setSelectedMessageConversationId}
            onBack={() => {
              if (selectedMessageConversationId) {
                setSelectedMessageConversationId(null);
              } else if (activeTab === "Chat") {
                setShowMessages(false);
                setActiveTab("Home");
              } else {
                setShowMessages(false);
              }
            }}
            insets={insets}
          />
        ) : activeTab === "Home" ? (
          renderHome()
        ) : activeTab === "Search" || activeTab === "Store" ? (
          renderContent()
        ) : (
          <ScrollView
            key={
              showAccountPreferences
                ? `${activeTab}-account-preferences`
                : activeTab
            }
            style={styles.scrollView}
            contentContainerStyle={[
              styles.scrollContent,
              {
                paddingBottom:
                  showProfileSettings ||
                  showProfileAnalytics ||
                  showNotifications
                    ? 24 + insets.bottom
                    : 92 + insets.bottom,
              },
            ]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {renderContent()}
          </ScrollView>
        )}

        {!showProfileSettings &&
        !showProfileAnalytics &&
        !showNotifications &&
        !(showMessages && selectedMessageConversationId) ? (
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
                styles={styles}
                brandColor={BRAND_COLOR}
                hasUnreadMessages={hasUnreadMessages}
                onPress={() => {
                  setActiveTab(tab.label);
                  setShowProfileSettings(false);
                  setShowProfileAnalytics(false);
                  setShowAccountPreferences(false);
                  setShowMessages(tab.label === "Chat");
                  setSelectedMessageConversationId(null);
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
                <Ionicons name="add" size={31} color="#000000" />
              </View>
            </Pressable>
            {tabs.slice(2).map((tab) => (
              <BottomNavigationTab
                key={tab.label}
                tab={tab}
                isActive={activeTab === tab.label}
                styles={styles}
                brandColor={BRAND_COLOR}
                hasUnreadMessages={hasUnreadMessages}
                onPress={() => {
                  setActiveTab(tab.label);
                  setShowProfileSettings(false);
                  setShowProfileAnalytics(false);
                  setShowAccountPreferences(false);
                  setShowMessages(tab.label === "Chat");
                  setSelectedMessageConversationId(null);
                }}
              />
            ))}
          </View>
        ) : null}
        {isCreateSheetVisible ? (
          <CreateActionSheet
            onClose={() => setIsCreateSheetVisible(false)}
            onPostCreated={refreshAfterPostCreated}
            insets={insets}
            styles={styles}
          />
        ) : null}
        <SubscriptionPlansModal
          visible={isSubscriptionDialogVisible}
          onClose={closeSubscriptionDialog}
          subscriptionAmount={subscriptionAmount}
          onConfirm={setSubscriptionAmount}
          styles={styles}
        />
        <Modal
          visible={showProfileMenu}
          transparent
          animationType="fade"
          statusBarTranslucent
          onRequestClose={() => setShowProfileMenu(false)}
        >
          <View style={styles.profileMenuOverlay}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close profile options"
              onPress={() => setShowProfileMenu(false)}
              style={StyleSheet.absoluteFill}
            />
            <View
              accessibilityRole="menu"
              style={[
                styles.profileMenu,
                { marginTop: insets.top + 54 },
              ]}
            >
              <Pressable
                accessibilityRole="menuitem"
                onPress={() => {
                  setShowProfileMenu(false);
                  setShowProfileSettings(true);
                }}
                style={styles.profileMenuItem}
              >
                <Text style={styles.profileMenuItemText}>Edit</Text>
              </Pressable>
              <Pressable
                accessibilityRole="menuitem"
                onPress={() => {
                  setShowProfileMenu(false);
                  setShowAccountPreferences(true);
                }}
                style={styles.profileMenuItem}
              >
                <Text style={styles.profileMenuItemText}>
                  Account &amp; Preferences
                </Text>
              </Pressable>
            </View>
          </View>
        </Modal>
        <Modal
          visible={showProfilePhoto}
          transparent
          animationType="fade"
          statusBarTranslucent
          onRequestClose={closeProfilePhoto}
        >
          <View style={styles.profilePhotoModalOverlay}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close profile photo"
              onPress={closeProfilePhoto}
              style={StyleSheet.absoluteFill}
            />
            <Animated.View
              style={[
                styles.profilePhotoModalDialog,
                {
                  paddingBottom: Math.max(insets.bottom, 18),
                  transform: [{ translateY: profilePhotoTranslateY }],
                },
              ]}
              {...profilePhotoPanResponder.panHandlers}
            >
              <View style={styles.profilePhotoModalDragHandle} />
              {profile?.avatar_url ? (
                <Image
                  source={{ uri: profile.avatar_url }}
                  accessibilityLabel={`${firstName} ${lastName} profile photo`}
                  style={[
                    styles.profilePhotoModalImage,
                    {
                      width: Math.min(viewportWidth - 72, 420),
                      height: Math.min(viewportWidth - 72, 420),
                    },
                  ]}
                />
              ) : (
                <View
                  style={[
                    styles.profilePhotoModalPlaceholder,
                    {
                      width: Math.min(viewportWidth - 72, 420),
                      height: Math.min(viewportWidth - 72, 420),
                      borderRadius: Math.min(viewportWidth - 72, 420) / 2,
                    },
                  ]}
                >
                  <Text style={styles.profilePhotoModalInitials}>
                    {`${firstName[0] || ""}${lastName[0] || ""}`.toUpperCase()}
                  </Text>
                </View>
              )}
              <Text style={styles.profilePhotoModalName}>
                {firstName} {lastName}
              </Text>
              {profile?.bio ? (
                <Text style={styles.profilePhotoModalBio}>{profile.bio}</Text>
              ) : null}
            </Animated.View>
          </View>
        </Modal>
        <Modal
          visible={confirmationType !== null}
          transparent
          animationType="fade"
          onRequestClose={() => setConfirmationType(null)}
        >
          <View style={styles.accountConfirmationOverlay}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Dismiss account confirmation"
              onPress={() => setConfirmationType(null)}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.accountConfirmationDialog}>
              <Text style={styles.accountConfirmationMessage}>
                {confirmationType === "delete"
                  ? "Are you sure you want to delete your account? This cannot be undone."
                  : "Are you sure you want to log out?"}
              </Text>
              <View style={styles.accountConfirmationActions}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setConfirmationType(null)}
                  style={[
                    styles.accountConfirmationButton,
                    styles.accountConfirmationBackButton,
                  ]}
                >
                  <Text style={styles.accountConfirmationBackText}>Back</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={async () => {
                    const action = confirmationType;
                    setConfirmationType(null);
                    try {
                      if (action === "logout") {
                        await signOut();
                      } else if (action === "delete") {
                        await deleteAccount();
                      } else {
                        return;
                      }
                      setAuthMode("login");
                      setShowAuth(true);
                    } catch (err) {
                      Alert.alert("Error", err.message);
                    }
                  }}
                  style={[
                    styles.accountConfirmationButton,
                    styles.accountConfirmationYesButton,
                  ]}
                >
                  <Text style={styles.accountConfirmationYesText}>
                    {confirmationType === "delete" ? "Delete" : "Yes"}
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
        <Modal
          visible={postToDelete !== null}
          transparent
          animationType="fade"
          onRequestClose={() => {
            if (!isDeletingPost) setPostToDelete(null);
          }}
        >
          <View style={styles.accountConfirmationOverlay}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cancel post deletion"
              disabled={isDeletingPost}
              onPress={() => setPostToDelete(null)}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.accountConfirmationDialog}>
              <Text style={styles.accountConfirmationMessage}>
                Delete this post? This cannot be undone.
              </Text>
              <View style={styles.accountConfirmationActions}>
                <Pressable
                  accessibilityRole="button"
                  disabled={isDeletingPost}
                  onPress={() => setPostToDelete(null)}
                  style={[
                    styles.accountConfirmationButton,
                    styles.accountConfirmationBackButton,
                  ]}
                >
                  <Text style={styles.accountConfirmationBackText}>Cancel</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ busy: isDeletingPost }}
                  disabled={isDeletingPost}
                  onPress={deleteProfilePost}
                  style={[
                    styles.accountConfirmationButton,
                    styles.accountConfirmationYesButton,
                  ]}
                >
                  <Text style={styles.accountConfirmationYesText}>
                    {isDeletingPost ? "Deleting..." : "Delete"}
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
        <Modal
          visible={isAdPreferencesVisible}
          transparent
          animationType="slide"
          onRequestClose={() => setIsAdPreferencesVisible(false)}
        >
          <View style={styles.adPreferencesOverlay}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close ad preferences"
              onPress={() => setIsAdPreferencesVisible(false)}
              style={StyleSheet.absoluteFill}
            />
            <Animated.View
              style={[
                styles.adPreferencesDialog,
                {
                  paddingBottom: Math.max(insets.bottom, 18),
                  transform: [{ translateY: adPreferencesTranslateY }],
                },
              ]}
              {...adPreferencesPanResponder.panHandlers}
            >
              <View style={styles.adPreferencesHandle} />
              <View style={styles.adPreferencesHeader}>
                <Text style={styles.adPreferencesTitle}>Ad Preferences</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Close ad preferences"
                  onPress={() => setIsAdPreferencesVisible(false)}
                  style={styles.adPreferencesCloseButton}
                >
                  <Ionicons name="close" size={20} color="#a1a1aa" />
                </Pressable>
              </View>
              <Text style={styles.adPreferencesDescription}>
                Choose which adverts can appear on your posts.
              </Text>
              {adPreferenceOptions.map((option) => {
                const isSelected = adPreference === option.id;
                return (
                  <Pressable
                    key={option.id}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: isSelected }}
                    onPress={() => setAdPreference(option.id)}
                    style={styles.adPreferenceOption}
                  >
                    <View style={styles.adPreferenceOptionCopy}>
                      <Text style={styles.adPreferenceOptionLabel}>
                        {option.label}
                      </Text>
                      {option.detail ? (
                        <Text style={styles.adPreferenceOptionDetail}>
                          {option.detail}
                        </Text>
                      ) : null}
                    </View>
                    <Ionicons
                      name={isSelected ? "checkmark-circle" : "ellipse-outline"}
                      size={22}
                      color={isSelected ? BRAND_COLOR : "#a1a1aa"}
                    />
                  </Pressable>
                );
              })}
              <Pressable
                accessibilityRole="button"
                onPress={() => setIsAdPreferencesVisible(false)}
                style={styles.adPreferencesDoneButton}
              >
                <Text style={styles.adPreferencesDoneText}>Done</Text>
              </Pressable>
            </Animated.View>
          </View>
        </Modal>
      </SafeAreaView>
      <PublicProfileModal
        profileId={selectedPublicProfileModalId}
        currentUserId={session?.user?.id}
        onClose={() => setSelectedPublicProfileModalId(null)}
        onMessage={openMessageConversation}
        onRequestLogin={() => {
          setSelectedPublicProfileModalId(null);
          setAuthMode("login");
          setShowAuth(true);
        }}
        onOpenProfile={openPublicProfilePage}
        onOpenProfileModal={setSelectedPublicProfileModalId}
        onOpenPost={(post, navigationPosts) => {
          setSelectedPublicProfileModalId(null);
          setSelectedPostNavigation(navigationPosts);
          videoCacheAnchorIndexRef.current = navigationPosts.findIndex(
            (item) => item.id === post.id,
          );
          setSelectedHomePost(post);
        }}
        onOpenProduct={(product) => {
          setSelectedPublicProfileModalId(null);
          setSelectedProduct(product);
        }}
      />
      {activeTab === "Home" && (homePostsLoading || trendingPostsLoading) ? (
        <View
          pointerEvents="none"
          style={styles.homeLoadingOverlay}
        >
          <ActivityIndicator size="large" color={BRAND_COLOR} />
          <Text style={styles.homeLoadingLabel}>Loading videos...</Text>
        </View>
      ) : null}
      <Modal
        visible={showAuth}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={closeAuthModal}
      >
        <View style={styles.authModalOverlay}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close authentication"
            onPress={closeAuthModal}
            style={StyleSheet.absoluteFill}
          />
          <Animated.View
            style={[
              styles.authModalCard,
              {
                width: Math.min(viewportWidth, 520),
                height: authSheetHeight,
                transform: [{ translateY: authSheetTranslateY }],
              },
            ]}
          >
            <View
              style={styles.authModalDragArea}
              hitSlop={{ top: 8, bottom: 8, left: 80, right: 80 }}
              {...authSheetPanResponder.panHandlers}
            >
              <View style={styles.authModalHandle} />
            </View>
            {authMode === "reset" ? (
              <PasswordResetScreen
                initialEmail={authEmail}
                onBackToLogin={() => setAuthMode("login")}
                styles={styles}
              />
            ) : (
              <AuthScreen
                mode={authMode}
                initialEmail={authEmail}
                onModeChange={setAuthMode}
                styles={styles}
                onForgotPassword={(email) => {
                  setAuthEmail(email);
                  setAuthMode("reset");
                }}
              />
            )}
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  appRoot: {
    flex: 1,
    width: "100%",
    backgroundColor: "#000000",
  },
  homeLoadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    zIndex: 50,
  },
  homeLoadingLabel: {
    color: "#f5f5f5",
    fontSize: 13,
    fontWeight: "500",
  },
  authModalOverlay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
    backgroundColor: "rgba(0, 0, 0, 0.62)",
  },
  authModalCard: {
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#292929",
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    backgroundColor: "#000000",
    elevation: 18,
  },
  authModalDragArea: {
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  authModalHandle: {
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#52525b",
  },
  authSafeArea: {
    flex: 1,
    backgroundColor: "#000000",
  },
  authScroll: {
    flex: 1,
  },
  authContent: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingTop: 16,
    paddingBottom: 22,
    backgroundColor: "#000000",
  },
  authHeader: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  authHeaderTitle: {
    flexShrink: 1,
    marginTop: 0,
    fontSize: 20,
  },
  authModeSwitch: {
    flexDirection: "row",
    padding: 3,
    borderRadius: 20,
    backgroundColor: "#1a1a1a",
  },
  authModeButton: {
    minHeight: 32,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
    borderRadius: 17,
  },
  authModeButtonSelected: {
    backgroundColor: "#ffffff",
  },
  authModeButtonText: {
    color: "#a1a1aa",
    fontSize: 11,
    fontWeight: "600",
  },
  authModeButtonTextSelected: {
    color: "#000000",
  },
  authBackButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#333333",
    borderRadius: 22,
    backgroundColor: "#141414",
  },
  authStepIndicator: {
    marginTop: 18,
    color: "#a1a1aa",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  authTitle: {
    marginTop: 22,
    color: "#f5f5f5",
    fontSize: 22,
    fontWeight: "800",
  },
  authSubtitle: {
    marginTop: 5,
    color: "#a1a1aa",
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
    color: "#d4d4d8",
    fontSize: 12,
    fontWeight: "600",
  },
  authInputWrap: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    backgroundColor: "#111111",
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
    color: "#f5f5f5",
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
    color: "#d4d4d8",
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
    backgroundColor: "#ffffff",
  },
  authPrimaryButtonText: {
    color: "#000000",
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
    backgroundColor: "#3f3f46",
  },
  authDividerText: {
    color: "#d4d4d8",
    fontSize: 13,
  },
  authSocialButton: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    marginBottom: 10,
    borderRadius: 24,
    backgroundColor: "#171717",
  },

  authSocialButtonText: {
    color: "#f5f5f5",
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
    color: "#a1a1aa",
    fontSize: 11,
  },
  authFooterLink: {
    color: "#f5f5f5",
    fontSize: 11,
    fontWeight: "700",
  },
  splashScreen: {
    flex: 1,
    justifyContent: "center",
    width: "100%",
    alignItems: "center",
    backgroundColor: "#000000",
  },
  splashLoadingScreen: {
    justifyContent: "center",
  },
  safeArea: {
    flex: 1,
    width: "100%",
    backgroundColor: "#000000",
  },
  splashLogo: {
    width: 190,
    height: 190,
  },
  splashContent: {
    width: "100%",
    alignItems: "center",
  },
  splashTitle: {
    marginTop: 25,
    color: "#ffffff",
    fontFamily: "serif",
    fontStyle: "italic",
    fontSize: 40,
    lineHeight: 48,
    textAlign: "center",
  },
  topBar: {
    height: 54,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#262626",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  topBarTitle: {
    color: "#f5f5f5",
    fontSize: 19,
    fontWeight: "400",
  },
  profileTopBar: {
    borderBottomWidth: 0,
    backgroundColor: "#000000",
  },
  profileSettingsTopBar: {
    backgroundColor: "#000000",
  },
  analyticsSafeArea: {
    backgroundColor: "#000000",
  },
  analyticsTopBar: {
    borderBottomWidth: 0,
    backgroundColor: "#000000",
  },
  analyticsBackButton: {
    marginLeft: -6,
  },
  analyticsTopBarTitle: {
    color: "#f5f5f5",
    fontSize: 19,
  },
  profileEditButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    marginRight: -8,
  },
  profileMenuOverlay: {
    flex: 1,
    alignItems: "flex-end",
  },
  profileMenu: {
    minWidth: 210,
    marginRight: 12,
    paddingVertical: 5,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#3f3f46",
    borderRadius: 12,
    backgroundColor: "#18181b",
    elevation: 12,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
  },
  profileMenuItem: {
    minHeight: 48,
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  profileMenuItemText: {
    color: "#f5f5f5",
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
    color: "#f5f5f5",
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
    color: "#f5f5f5",
    fontSize: 19,
    fontWeight: "700",
  },
  recommendationCarousel: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 16,
  },
  recommendationHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 14,
    paddingHorizontal: 16,
  },
  recommendationTypeSwitch: {
    flexDirection: "row",
    gap: 3,
    padding: 3,
    borderRadius: 18,
    backgroundColor: "#222222",
  },
  recommendationTypeButton: {
    minHeight: 30,
    justifyContent: "center",
    paddingHorizontal: 10,
    borderRadius: 15,
  },
  recommendationTypeButtonSelected: {
    backgroundColor: "#ffffff",
  },
  recommendationTypeText: {
    color: "#a1a1aa",
    fontSize: 11,
    fontWeight: "600",
  },
  recommendationTypeTextSelected: {
    color: "#000000",
  },
  recommendationStoreText: {
    marginTop: "auto",
    zIndex: 1,
  },
  recommendationStoreName: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "700",
  },
  recommendationStoreLocation: {
    marginTop: 3,
    color: "#f4f4f5",
    fontSize: 11,
  },
  featuredImage: {
    overflow: "hidden",
    borderRadius: 16,
    justifyContent: "space-between",
    padding: 10,
  },
  featuredShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.16)",
  },
  recommendationLiveBadge: {
    position: "absolute",
    top: 9,
    left: 9,
    zIndex: 2,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
    backgroundColor: "#f80000d0",
    color: "#ffffff",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  liveBadge: {
    alignSelf: "flex-start",
    overflow: "hidden",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: "#f80000d0",
    color: "#ffffff",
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
    backgroundColor: "#333333",
  },
  activePaginationDot: {
    width: 19,
    backgroundColor: BRAND_COLOR,
  },
  liveCardRow: {
    gap: 12,
    paddingHorizontal: 16,
  },
  liveCard: {
    minWidth: 0,
    flexGrow: 0,
    flexShrink: 0,
    marginBottom: 18,
  },
  liveImage: {
    width: "100%",
    aspectRatio: 1,
    overflow: "hidden",
    borderRadius: 18,
    backgroundColor: "#111111",
  },
  liveCardBadge: {
    position: "absolute",
    top: 10,
    left: 10,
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
    paddingHorizontal: 2,
    paddingTop: 6,
  },
  liveActions: {
    flexDirection: "row",
    flexShrink: 0,
    alignSelf: "flex-end",
    marginTop: 15,
    zIndex: 10,
  },
  creatorActionsMenuButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
  },
  creatorActionsMenu: {
    position: "absolute",
    top: 38,
    right: 0,
    zIndex: 20,
    elevation: 12,
    minWidth: 150,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: "#3f3f46",
    borderRadius: 10,
    backgroundColor: "#18181b",
  },
  creatorActionsMenuItem: {
    minHeight: 40,
    justifyContent: "center",
    paddingHorizontal: 12,
  },
  creatorActionsMenuText: {
    color: "#f4f4f5",
    fontSize: 13,
    fontWeight: "500",
  },
  creatorActionsMenuDisabledText: {
    color: "#71717a",
  },
  creatorActionsMenuReportText: {
    color: "#c21010",
    fontSize: 13,
    fontWeight: "500",
  },
  liveHostRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  adPreferencesOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  accountConfirmationOverlay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  accountConfirmationDialog: {
    width: "82%",
    maxWidth: 360,
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 20,
    borderRadius: 14,
    backgroundColor: "#ffffff",
  },
  accountConfirmationMessage: {
    marginBottom: 16,
    color: "#18181b",
    fontSize: 15,
    textAlign: "center",
  },
  accountConfirmationActions: {
    flexDirection: "row",
    gap: 12,
  },
  accountConfirmationButton: {
    flex: 1,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 24,
  },
  accountConfirmationBackButton: {
    backgroundColor: "#f4f4f5",
  },
  accountConfirmationBackText: {
    color: "#18181b",
    fontSize: 14,
    fontWeight: "700",
  },
  accountConfirmationYesButton: {
    backgroundColor: "#eb4352",
  },
  accountConfirmationYesText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "700",
  },
  adPreferencesDialog: {
    width: "100%",
    paddingHorizontal: 22,
    paddingTop: 10,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    backgroundColor: "#111111",
  },
  adPreferencesHandle: {
    alignSelf: "center",
    width: 38,
    height: 4,
    marginBottom: 10,
    borderRadius: 2,
    backgroundColor: "#3f3f46",
  },
  adPreferencesHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  adPreferencesTitle: {
    color: "#f5f5f5",
    fontSize: 22,
    fontWeight: "700",
  },
  adPreferencesCloseButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    backgroundColor: "#222222",
  },
  adPreferencesDescription: {
    marginTop: 4,
    marginBottom: 10,
    color: "#a1a1aa",
    fontSize: 13,
  },
  adPreferenceOption: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#333333",
  },
  adPreferenceOptionLabel: {
    color: "#e4e4e7",
    fontSize: 14,
  },
  adPreferenceOptionCopy: {
    flex: 1,
    gap: 3,
    paddingVertical: 10,
  },
  adPreferenceOptionDetail: {
    color: "#a1a1aa",
    fontSize: 12,
  },
  adPreferencesDoneButton: {
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 16,
    borderRadius: 27,
    backgroundColor: "#ffffff",
  },
  adPreferencesDoneText: {
    color: "#000000",
    fontSize: 14,
    fontWeight: "700",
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
    backgroundColor: "#111111",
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
    backgroundColor: "#222222",
  },
  subscriptionBillingToggle: {
    height: 40,
    padding: 3,
    flexDirection: "row",
    borderRadius: 20,
    backgroundColor: "#171717",
  },
  subscriptionBillingOption: {
    minWidth: 76,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 17,
  },
  subscriptionBillingOptionSelected: {
    backgroundColor: "#ffffff",
  },
  subscriptionBillingText: {
    color: "#a1a1aa",
    fontSize: 12,
    fontWeight: "700",
  },
  subscriptionBillingTextSelected: {
    color: "#000000",
  },
  subscriptionDialogTitle: {
    marginTop: 8,
    marginBottom: 14,
    paddingHorizontal: 16,
    color: "#f5f5f5",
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
    borderColor: "#333333",
    borderRadius: 30,
    backgroundColor: "#171717",
  },
  subscriptionPlanCardSelected: {
    borderColor: "#d6ea27",
    backgroundColor: "#222222",
  },
  subscriptionPlanCardDark: {
    backgroundColor: "#262626",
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
    color: "#a1a1aa",
    fontSize: 10,
  },
  subscriptionPlanName: {
    color: "#f5f5f5",
    fontSize: 17,
    fontWeight: "700",
  },
  subscriptionPriceRow: {
    marginTop: 18,
    flexDirection: "row",
    alignItems: "flex-end",
  },
  subscriptionPrice: {
    color: "#f5f5f5",
    fontSize: 40,
    fontWeight: "500",
    letterSpacing: -2,
  },
  subscriptionPriceMeta: {
    marginLeft: 8,
    marginBottom: 6,
    color: "#a1a1aa",
    fontSize: 11,
    lineHeight: 16,
  },
  subscriptionPlanDescription: {
    minHeight: 54,
    marginTop: 12,
    color: "#a1a1aa",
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
    color: "#d4d4d8",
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
    color: "#000000",
    fontSize: 14,
    fontWeight: "700",
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#222222",
  },
  avatarText: {
    color: "#f5f5f5",
    fontSize: 13,
    fontWeight: "700",
  },
  liveCopy: {
    flex: 1,
    paddingTop: 1,
  },
  liveStreamTitle: {
    color: "#d4d4d8",
    fontSize: 12,
    fontWeight: "500",
  },
  liveTitle: {
    minWidth: 0,
    color: "#d4d4d8",
    fontSize: 12,
    fontWeight: "600",
  },
  liveHostButton: {
    flex: 1,
    minWidth: 0,
  },
  mutedText: {
    marginTop: 4,
    color: "#a1a1aa",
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
    backgroundColor: "#171717",
    color: "#d4d4d8",
    fontSize: 11,
    fontWeight: "600",
  },
  searchScreen: {
    flex: 1,
    width: "100%",
    paddingHorizontal: 6,
    paddingTop: 8,
  },
  searchResultsScroll: {
    flex: 1,
  },
  searchBar: {
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 14,
    marginBottom: 20,
    borderRadius: 14,
    backgroundColor: "#171717",
  },
  searchBarInput: {
    flex: 1,
    minHeight: 40,
    paddingVertical: 0,
    color: "#f5f5f5",
    fontSize: 14,
  },
  recentSearchSection: {
    marginBottom: 28,
  },
  recentSearchHeading: {
    marginBottom: 8,
    color: "#a1a1aa",
    fontSize: 12,
  },
  recentSearchRow: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  recentSearchText: {
    color: "#f5f5f5",
    fontSize: 13,
  },
  searchRecentEmpty: {
    paddingVertical: 8,
    color: "#71717a",
    fontSize: 12,
  },
  searchLoading: {
    paddingVertical: 24,
  },
  searchFallback: {
    marginBottom: 20,
  },
  searchFallbackMessage: {
    marginBottom: 10,
    color: "#d4d4d8",
    fontSize: 13,
  },
  searchSuggestionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  searchSuggestion: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: "#27272a",
  },
  searchSuggestionText: {
    color: "#f4f4f5",
    fontSize: 12,
  },
  searchSectionHeading: {
    marginBottom: 12,
    color: "#f5f5f5",
    fontSize: 16,
    fontWeight: "700",
  },
  searchResultSection: {
    marginBottom: 24,
  },
  searchUserRow: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingVertical: 7,
  },
  searchUserAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#27272a",
  },
  searchUserAvatarFallback: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 21,
    backgroundColor: "#3f3f46",
  },
  searchUserAvatarInitial: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
  },
  searchUserCopy: {
    flex: 1,
  },
  searchUserName: {
    color: "#f5f5f5",
    fontSize: 13,
    fontWeight: "600",
  },
  searchUserHandle: {
    marginTop: 2,
    color: "#a1a1aa",
    fontSize: 12,
  },
  searchVideoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 12,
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
    backgroundColor: "#111111",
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
    backgroundColor: "rgba(0,0,0,0.78)",
  },
  searchMerchantName: {
    marginTop: 7,
    color: "#a1a1aa",
    fontSize: 11,
  },
  searchProductTitle: {
    marginTop: 1,
    color: "#f5f5f5",
    fontSize: 12,
  },
  searchProductPrice: {
    marginTop: 1,
    color: "#f5f5f5",
    fontSize: 12,
  },
  emptyText: {
    paddingVertical: 24,
    textAlign: "center",
    color: "#a1a1aa",
    fontSize: 14,
  },
  storeScreen: {
    flex: 1,
    width: "100%",
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  storeContentScroll: {
    flex: 1,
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
    backgroundColor: "#171717",
  },
  storeSearchInput: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 0,
    color: "#f5f5f5",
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
    backgroundColor: "#222222",
  },
  storeCategoryChipActive: {
    backgroundColor: BRAND_COLOR,
  },
  storeCategoryText: {
    color: "#e4e4e7",
    fontSize: 13,
    fontWeight: "500",
  },
  storeCategoryTextActive: {
    color: "#000000",
  },
  storeFilterPanel: {
    paddingHorizontal: 2,
    paddingTop: 2,
    paddingBottom: 10,
  },
  storeFilterTitle: {
    marginBottom: 8,
    color: "#d4d4d8",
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
    borderColor: "#333333",
    borderRadius: 18,
    backgroundColor: "#171717",
  },
  storeFilterChipActive: {
    borderColor: BRAND_COLOR,
    backgroundColor: BRAND_COLOR,
  },
  storeFilterChipText: {
    color: "#a1a1aa",
    fontSize: 12,
    fontWeight: "500",
  },
  storeFilterChipTextActive: {
    color: "#000000",
  },
  homePostsSection: {
    width: "100%",
    paddingTop: 28,
    paddingBottom: 20,
  },
  homePostsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 12,
    paddingHorizontal: 16,
  },
  homePostCategory: {
    marginTop: 18,
  },
  homePostCategoryTitle: {
    marginBottom: 12,
    paddingHorizontal: 16,
    color: "#f4f4f5",
    fontSize: 17,
    fontWeight: "600",
  },
  homeProductCard: {
    marginBottom: 16,
  },
  homeProductImageFrame: {
    position: "relative",
    width: "100%",
    aspectRatio: 1,
    overflow: "hidden",
    borderRadius: 18,
    backgroundColor: "#111111",
  },
  homeProductImage: {
    width: "100%",
    height: "100%",
  },
  homeProductFavoriteButton: {
    position: "absolute",
    top: 9,
    right: 9,
    zIndex: 2,
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 100,
    backgroundColor: "rgba(0, 0, 0, 0.78)",
  },
  homeProductInfoRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 4,
    marginTop: 4,
  },
  homeProductInfo: {
    flex: 1,
    minWidth: 0,
  },
  homeProductTitle: {
    marginTop: 4,
    color: "#d4d4d8",
    fontSize: 12,
    fontWeight: "500",
  },
  homeProductPrice: {
    marginTop: 2,
    color: "#f5f5f5",
    fontSize: 13,
    fontWeight: "700",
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
    backgroundColor: "#111111",
  },
  storeProductImage: {
    width: "100%",
    height: "80%",
    borderRadius: 20,
    backgroundColor: "#111111",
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
    backgroundColor: "rgba(0, 0, 0, 0.78)",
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
    backgroundColor: "rgba(0, 0, 0, 0.82)",
  },
  storeProductBadge: {
    alignSelf: "flex-start",
    overflow: "hidden",
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginBottom: 6,
    borderRadius: 10,
    backgroundColor: "#171717",
    color: "#ffffff",
    fontSize: 9,
    fontWeight: "600",
  },
  storeProductTitle: {
    color: "#d4d4d8",
    fontSize: 11,
    fontWeight: "500",
  },
  storeProductPrice: {
    marginTop: 2,
    color: "#f5f5f5",
    fontSize: 13,
    fontWeight: "700",
  },
  storeEmptyText: {
    paddingVertical: 38,
    textAlign: "center",
    color: "#a1a1aa",
    fontSize: 14,
  },
  productDetailScreen: {
    flex: 1,
    backgroundColor: "#000000",
  },
  productDetailHero: {
    flex: 1,
    backgroundColor: "#666465",
  },
  productDetailImageFrame: {
    ...StyleSheet.absoluteFillObject,
  },
  productDetailImage: {
    width: "100%",
    height: "100%",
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
    paddingHorizontal: 22,
    paddingTop: 10,
    paddingBottom: 18,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    backgroundColor: "#111111",
  },
  productDetailHandle: {
    alignSelf: "center",
    width: 38,
    height: 4,
    marginBottom: 10,
    borderRadius: 2,
    backgroundColor: "#3f3f46",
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
    color: "#d4d4d8",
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
    backgroundColor: "#222222",
  },
  productDetailTitle: {
    marginTop: 10,
    color: "#f5f5f5",
    fontSize: 25,
    fontWeight: "700",
  },
  productDetailDescription: {
    marginTop: 8,
    color: "#d4d4d8",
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
    borderTopColor: "#333333",
  },
  productDetailPriceLabel: {
    color: "#a1a1aa",
    fontSize: 13,
  },
  productDetailPrice: {
    color: "#f5f5f5",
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
    backgroundColor: "#ffffff",
  },
  productDetailAddButtonText: {
    color: "#000000",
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
    borderColor: "#333333",
    borderRadius: 14,
    backgroundColor: "#111111",
  },
  storeImage: {
    width: 72,
    height: 72,
    borderRadius: 10,
    backgroundColor: "#222222",
  },
  storeCopy: {
    flex: 1,
  },
  storeTitle: {
    color: "#f5f5f5",
    fontSize: 15,
    fontWeight: "700",
  },
  profileScreen: {
    flex: 1,
    backgroundColor: "#000000",
  },
  analyticsScreen: {
    flexGrow: 1,
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 20,
    gap: 12,
    backgroundColor: "#000000",
  },
  analyticsMetricsRow: {
    flexDirection: "column",
    gap: 10,
  },
  analyticsMetricCard: {
    minWidth: 0,
    minHeight: 116,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#27272a",
    backgroundColor: "#111111",
  },
  analyticsMetricHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  analyticsMetricIcon: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
  },
  analyticsEngagementIcon: {
    backgroundColor: "#2b211c",
  },
  analyticsFollowersIcon: {
    backgroundColor: "#1d2735",
  },
  analyticsPostsIcon: {
    backgroundColor: "#2b281a",
  },
  analyticsMetricLabel: {
    color: "#d4d4d8",
    fontSize: 12,
    fontWeight: "600",
    flex: 1,
  },
  analyticsMetricValue: {
    color: "#f5f5f5",
    fontSize: 25,
    fontWeight: "600",
    marginTop: 12,
  },
  analyticsMetricChange: {
    color: "#168a4c",
    fontSize: 11,
    fontWeight: "600",
  },
  analyticsMetricCaptionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 4,
    marginTop: 8,
  },
  analyticsMetricCaption: {
    color: "#a1a1aa",
    fontSize: 10,
  },
  analyticsChartCard: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#27272a",
    backgroundColor: "#111111",
  },
  analyticsChartHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    position: "relative",
    zIndex: 2,
  },
  analyticsChartTitle: {
    color: "#f5f5f5",
    fontSize: 14,
    fontWeight: "600",
    flex: 1,
  },
  analyticsPeriodWrap: {
    position: "relative",
    zIndex: 3,
  },
  analyticsPeriodButton: {
    height: 32,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#3f3f46",
    borderRadius: 8,
    backgroundColor: "#111111",
  },
  analyticsPeriodText: {
    color: "#d4d4d8",
    fontSize: 11,
    fontWeight: "500",
  },
  analyticsPeriodMenu: {
    position: "absolute",
    top: 36,
    right: 0,
    minWidth: 116,
    padding: 4,
    borderWidth: 1,
    borderColor: "#3f3f46",
    borderRadius: 9,
    backgroundColor: "#18181b",
    zIndex: 5,
    elevation: 5,
  },
  analyticsPeriodOption: {
    minHeight: 34,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingHorizontal: 9,
    borderRadius: 6,
  },
  analyticsPeriodOptionText: {
    color: "#e4e4e7",
    fontSize: 11,
  },
  analyticsLegend: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 14,
  },
  analyticsLegendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  analyticsLegendDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  analyticsLegendText: {
    color: "#a1a1aa",
    fontSize: 9,
  },
  analyticsChart: {
    flexDirection: "row",
    alignItems: "stretch",
    marginTop: 16,
  },
  analyticsYAxis: {
    width: 36,
    height: 176,
    justifyContent: "space-between",
    paddingVertical: 1,
  },
  analyticsAxisLabel: {
    color: "#a1a1aa",
    fontSize: 9,
  },
  analyticsPlot: {
    position: "relative",
    overflow: "hidden",
  },
  analyticsGridLine: {
    position: "absolute",
    height: StyleSheet.hairlineWidth,
    backgroundColor: "#333333",
  },
  analyticsLineSegment: {
    position: "absolute",
    height: 2,
    borderRadius: 1,
  },
  analyticsMonths: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingRight: 4,
    marginTop: 7,
  },
  analyticsAxisSpacer: {
    width: 36,
  },
  analyticsMonthLabel: {
    color: "#a1a1aa",
    fontSize: 10,
  },
  profileHero: {
    minHeight: 214,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 16,
    paddingBottom: 24,
    borderTopWidth: 1,
    borderTopColor: "#0b0b0b",
    backgroundColor: "#000",
  },
  profileAvatar: {
    width: 82,
    height: 82,
    borderRadius: 41,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
    overflow: "hidden",
    backgroundColor: "#262626",
  },
  profileAvatarImage: {
    width: "100%",
    height: "100%",
    borderRadius: 41,
  },
  profileAvatarInitials: {
    color: "#ffffff",
    fontSize: 24,
    fontWeight: "600",
  },
  profilePhotoModalOverlay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
    backgroundColor: "rgba(0, 0, 0, 0.85)",
  },
  profilePhotoModalDialog: {
    width: "100%",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 16,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: "#18181b",
  },
  profilePhotoModalDragHandle: {
    width: 40,
    height: 4,
    marginBottom: 12,
    borderRadius: 2,
    backgroundColor: "#71717a",
  },
  profilePhotoModalImage: {
    borderRadius: 16,
  },
  profilePhotoModalPlaceholder: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#262626",
  },
  profilePhotoModalInitials: {
    color: "#ffffff",
    fontSize: 48,
    fontWeight: "600",
  },
  profilePhotoModalName: {
    marginTop: 16,
    color: "#f5f5f5",
    fontSize: 18,
    fontWeight: "700",
  },
  profilePhotoModalBio: {
    marginTop: 4,
    color: "#a1a1aa",
    fontSize: 13,
    textAlign: "center",
  },
  profileName: {
    color: "#f5f5f5",
    fontSize: 18,
    fontWeight: "700",
  },
  profileBio: {
    marginTop: 4,
    color: "#a1a1aa",
    fontSize: 12,
    textAlign: "center",
  },
  profileStats: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    marginTop: 14,
  },
  profileContentTabs: {
    flexDirection: "row",
    width: "100%",
    height: 58,
    marginTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#27272a",
  },
  profileContentTab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  profileContentTabIndicator: {
    position: "absolute",
    bottom: 0,
    width: 30,
    height: 4,
    borderRadius: 2,
  },
  profileContentTabIndicatorActive: {
    backgroundColor: "#ef233c",
  },
  profileContentGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    columnGap: 6,
    paddingHorizontal: 6,
    paddingTop: 6,
    paddingBottom: 24,
  },
  profileLoginPrompt: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 38,
    paddingBottom: 56,
  },
  profileLoginMessage: {
    color: "#f5f5f5",
    fontSize: 20,
    textAlign: "center",
  },
  profileLoginButton: {
    minWidth: 100,
    minHeight: 38,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    borderRadius: 14,
    backgroundColor: "#ef233c",
  },
  profileLoginButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
  },
  profileContentEmpty: {
    width: "100%",
    paddingVertical: 36,
    color: "#a1a1aa",
    fontSize: 14,
    textAlign: "center",
  },
  profileStat: {
    minWidth: 72,
    alignItems: "center",
  },
  profileStatValue: {
    color: "#f5f5f5",
    fontSize: 16,
    fontWeight: "700",
  },
  profileStatLabel: {
    marginTop: 2,
    color: "#a1a1aa",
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
    backgroundColor: "#111111",
  },
  profileGroupTitle: {
    paddingTop: 15,
    paddingBottom: 5,
    color: "#f5f5f5",
    fontSize: 14,
    fontWeight: "700",
  },
  profileRow: {
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#333333",
  },
  profileRowIcon: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: "#222222",
  },
  profileRowLabel: {
    flex: 1,
    color: "#f5f5f5",
    fontSize: 13,
    fontWeight: "500",
  },
  profileSettingsContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 38,
    paddingBottom: 20,
    backgroundColor: "#000000",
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
    backgroundColor: "#262626",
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
    color: "#a1a1aa",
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
    borderColor: "#333333",
    borderRadius: 23,
    backgroundColor: "#111111",
    color: "#f5f5f5",
    fontSize: 14,
  },
  profileBioLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  profileBioCounter: {
    marginBottom: 7,
    color: "#71717a",
    fontSize: 11,
  },
  profileBioInput: {
    minHeight: 76,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: "#333333",
    borderRadius: 16,
    backgroundColor: "#111111",
    color: "#f5f5f5",
    fontSize: 14,
  },
  profileFieldValue: {
    color: "#f5f5f5",
    fontSize: 14,
  },
  genderOptions: {
    marginTop: -3,
    marginBottom: 7,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: "#333333",
    borderRadius: 18,
    backgroundColor: "#111111",
  },
  genderOption: {
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#333333",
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
    color: "#000000",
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
  watchPostFooter: {
    position: "absolute",
    right: 0,
    bottom: 0,
    left: 0,
    minHeight: 72,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: "rgba(0,0,0,0.42)",
    zIndex: 4,
  },
  watchMessageButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 18,
    backgroundColor: "#000000",
  },
  watchMessageButtonText: {
    color: "#ffffff",
    fontSize: 11,
    fontWeight: "600",
  },
  watchPostProductBadge: {
    position: "absolute",
    top: 38,
    left: 10,
    zIndex: 5,
    maxWidth: "78%",
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    padding: 7,
    borderRadius: 13,
    backgroundColor: "rgba(0, 0, 0, 0.92)",
  },
  watchPostProductImage: {
    width: 40,
    height: 40,
    borderRadius: 8,
  },
  watchPostProductCopy: {
    flex: 1,
    minWidth: 0,
  },
  watchPostProductTitle: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "600",
  },
  watchPostProductPrice: {
    marginTop: 2,
    color: "#929292",
    fontSize: 12,
  },
  watchPostImagePagination: {
    position: "absolute",
    right: 0,
    bottom: 78,
    left: 0,
    zIndex: 5,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  watchPostImageDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: "rgba(255,255,255,0.55)",
  },
  watchPostImageDotActive: {
    backgroundColor: "#ffffff",
  },
  watchPostAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
  },
  watchPostAvatarFallback: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#d4d4d8",
  },
  watchPostCopy: {
    flex: 1,
    minWidth: 0,
  },
  watchPostTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "500",
  },
  watchPostUsername: {
    marginTop: 3,
    color: "#bebebe",
    fontSize: 14,
  },
  watchVideoTimelineAboveFooter: {
    bottom: 88,
  },
  watchVideoTimeline: {
    position: "absolute",
    right: 16,
    bottom: 57,
    left: 16,
    gap: 12,
    zIndex: 4,
  },
  watchVideoTimelineLabels: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  watchVideoTimelineText: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "800",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
    backgroundColor: "#ffffff57",
    paddingHorizontal: 4,
    borderRadius: 3,
  },
  watchVideoTimelineTrack: {
    height: 5,
    overflow: "hidden",
    borderRadius: 3,
    backgroundColor: "#ebebeb80",
  },
  watchVideoTimelineFill: {
    height: "100%",
    borderRadius: 3,
    backgroundColor: "#ffffff",
  },
  watchTopBar: {
    minHeight: 62,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    backgroundColor: "transparent",
  },
  watchHostInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  watchHostCopy: {
    marginLeft: 9,
  },
  watchHostMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 3,
  },
  watchHostName: {
    maxWidth: 190,
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "700",
    textShadowColor: "rgba(0,0,0,0.65)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  watchFollowButton: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    backgroundColor: "#ffffff",
  },
  watchFollowText: {
    color: "#18181b",
    fontSize: 10,
    fontWeight: "700",
  },
  watchAudienceCount: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: "rgba(0,0,0,0.42)",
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
  watchLiveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginLeft: 6,
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 18,
    backgroundColor: "#b50000",
  },
  watchLiveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#ffffff",
  },
  watchLiveText: {
    color: "#ffffff",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.4,
  },
  watchLiveAudience: {
    color: "rgba(255,255,255,0.88)",
    fontSize: 10,
    marginLeft: 3,
  },
  watchSideActions: {
    position: "absolute",
    top: "50%",
    right: 12,
    alignItems: "center",
    gap: 15,
    zIndex: 3,
  },
  watchSideAction: {
    alignItems: "center",
  },
  watchSideIcon: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 24,
  },
  watchGiftIcon: {
    backgroundColor: "#000000",
  },
  watchSideActionCount: {
    marginTop: 3,
    color: "#ffffff",
    fontSize: 10,
    fontWeight: "600",
    textShadowColor: "rgba(0,0,0,0.75)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  watchVideoLoading: {
    position: "absolute",
    top: "50%",
    left: "50%",
    width: 60,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
    marginTop: -30,
    marginLeft: -30,
    zIndex: 2,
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
    maxHeight: "48%",
    paddingRight: 44,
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
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 7,
    marginBottom: 10,
  },
  watchCommentAvatar: {
    width: 27,
    height: 27,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.36)",
  },
  watchCommentAvatarText: {
    color: "#ffffff",
    fontSize: 10,
    fontWeight: "700",
  },
  watchCommentCopy: {
    flex: 1,
  },
  watchCommentAuthor: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "700",
    textShadowColor: "rgba(0,0,0,0.7)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  watchCommentMessage: {
    marginTop: 2,
    color: "rgba(255,255,255,0.9)",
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
    marginTop: 6,
  },
  commentComposer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    minHeight: 42,
    gap: 8,
    paddingLeft: 14,
    paddingRight: 5,
    borderRadius: 28,
    backgroundColor: "rgba(40,40,40,0.76)",
  },
  commentInput: {
    flex: 1,
    minHeight: 40,
    paddingVertical: 8,
    color: "#ffffff",
    fontSize: 12,
  },
  watchSendButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  watchProductCard: {
    padding: 10,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.24)",
    borderRadius: 20,
    backgroundColor: "rgba(45,45,45,0.76)",
  },
  watchProductDetails: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 9,
  },
  watchProductImage: {
    width: 72,
    height: 82,
    borderRadius: 13,
    backgroundColor: "rgba(255,255,255,0.16)",
  },
  watchProductCopy: {
    flex: 1,
    marginLeft: 10,
  },
  watchProductTitle: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "700",
  },
  watchProductMeta: {
    marginTop: 3,
    color: "rgba(255,255,255,0.8)",
    fontSize: 11,
  },
  watchProductPrice: {
    marginTop: 6,
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "700",
  },
  watchBidButton: {
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 23,
    backgroundColor: "#000000",
  },
  watchBidButtonText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "800",
  },
  watchBuyNowButton: {
    minHeight: 39,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 7,
    borderRadius: 22,
    backgroundColor: "rgba(255, 255, 255, 0.88)",
  },
  watchBuyNowButtonText: {
    color: "#000000",
    fontSize: 13,
    fontWeight: "700",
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
  videoCameraControls: {
    position: "absolute",
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    paddingTop: 16,
    backgroundColor: "rgba(0,0,0,0.28)",
  },
  videoCameraHint: {
    marginBottom: 14,
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "600",
  },
  videoRecordButton: {
    width: 76,
    height: 76,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    borderWidth: 4,
    borderColor: "#ffffff",
    borderRadius: 38,
  },
  videoRecordIndicator: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#ef4444",
  },
  videoRecordingIndicator: {
    width: 28,
    height: 28,
    borderRadius: 6,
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
    backgroundColor: "#111111",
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
    backgroundColor: "#3f3f46",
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
    color: "#f5f5f5",
    fontSize: 18,
    fontWeight: "700",
  },
  createSheetSubtitle: {
    marginTop: 3,
    color: "#a1a1aa",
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
    backgroundColor: "#171717",
  },
  createActionIcon: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 21,
    backgroundColor: "#262626",
  },
  createActionCopy: {
    flex: 1,
  },
  createActionTitle: {
    color: "#f5f5f5",
    fontSize: 14,
    fontWeight: "600",
  },
  createActionDescription: {
    marginTop: 3,
    color: "#a1a1aa",
    fontSize: 11,
    lineHeight: 15,
  },
  createField: {
    marginBottom: 15,
  },
  createFieldLabel: {
    marginBottom: 7,
    color: "#d4d4d8",
    fontSize: 13,
    fontWeight: "600",
  },
  createOptionalLabel: {
    color: "#a1a1aa",
    fontSize: 12,
    fontWeight: "400",
  },
  createInput: {
    minHeight: 46,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#333333",
    borderRadius: 13,
    backgroundColor: "#111111",
    color: "#f5f5f5",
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
    borderColor: "#333333",
    borderRadius: 20,
    backgroundColor: "#171717",
  },
  createChipSelected: {
    borderColor: BRAND_COLOR,
    backgroundColor: BRAND_COLOR,
  },
  createChipText: {
    color: "#a1a1aa",
    fontSize: 12,
    fontWeight: "500",
  },
  createChipTextSelected: {
    color: "#000000",
  },
  createRulesText: {
    color: "#d4d4d8",
    fontSize: 12,
    lineHeight: 21,
  },
  createSelectedVideo: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: "#1f1f1f",
  },
  createSelectedVideoText: {
    flex: 1,
    color: "#f5f5f5",
    fontSize: 13,
  },
  createVideoActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
  },
  createVideoAction: {
    minHeight: 48,
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#333333",
    borderRadius: 12,
    backgroundColor: "#171717",
  },
  createVideoActionText: {
    marginLeft: 7,
    color: "#f5f5f5",
    fontSize: 12,
    fontWeight: "600",
  },
  createRulesAgreement: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 10,
  },
  createRulesAgreementText: {
    color: "#d4d4d8",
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
    color: "#000000",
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
    backgroundColor: "#ffffff",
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
    borderTopColor: "#262626",
    backgroundColor: "#000000",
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
    color: "#a1a1aa",
    fontSize: 11,
  },
  activeTabLabel: {
    color: BRAND_COLOR,
    fontWeight: "700",
  },
});