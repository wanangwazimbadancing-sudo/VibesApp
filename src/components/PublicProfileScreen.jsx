import { useEffect, useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import {
  ActivityIndicator,
  BackHandler,
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { supabase } from "../lib/supabase";
import HomePostCard from "./HomePostCard";

const profileTabs = [
  { id: "posts", label: "Posts", icon: "videocam-outline" },
  { id: "store", label: "Store", icon: "storefront-outline" },
];

export default function PublicProfileScreen({
  profileId,
  currentUserId,
  onBack,
  onMessage,
  onRequestLogin,
  onOpenPost,
  onOpenProfile,
  onOpenProfileModal,
  onOpenProduct,
}) {
  const { width } = useWindowDimensions();
  const [gridWidth, setGridWidth] = useState(0);
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [products, setProducts] = useState([]);
  const [activeTab, setActiveTab] = useState("posts");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [storeError, setStoreError] = useState("");
  const [isFollowing, setIsFollowing] = useState(false);
  const [isFollowStatusLoading, setIsFollowStatusLoading] = useState(false);
  const [isFollowBusy, setIsFollowBusy] = useState(false);
  const [followError, setFollowError] = useState("");

  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        onBack();
        return true;
      },
    );

    return () => subscription.remove();
  }, [onBack]);

  useEffect(() => {
    if (!currentUserId || currentUserId === profileId) {
      setIsFollowing(false);
      setIsFollowStatusLoading(false);
      return undefined;
    }

    let isActive = true;
    setIsFollowStatusLoading(true);
    setFollowError("");

    supabase
      .from("follows")
      .select("following_id")
      .eq("follower_id", currentUserId)
      .eq("following_id", profileId)
      .maybeSingle()
      .then(({ data, error: followLoadError }) => {
        if (!isActive) return;
        if (followLoadError) {
          console.error("Failed to load profile follow status", followLoadError);
          setFollowError("Unable to load follow status.");
          return;
        }
        setIsFollowing(Boolean(data));
      })
      .catch((followLoadError) => {
        if (!isActive) return;
        console.error("Failed to load profile follow status", followLoadError);
        setFollowError("Unable to load follow status.");
      })
      .finally(() => {
        if (isActive) setIsFollowStatusLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [currentUserId, profileId]);

  useEffect(() => {
    let isActive = true;

    const loadProfile = async () => {
      setIsLoading(true);
      setError("");
      setStoreError("");
      try {
        const [profileResult, postsResult] = await Promise.all([
          supabase
            .from("public_profiles")
            .select(
              "id, username, display_name, avatar_url, followers_count",
            )
            .eq("id", profileId)
            .maybeSingle(),
          supabase
            .from("videos")
            .select(
              "id, owner_id, caption, category, media_type, video_url, image_urls, cover_url, created_at",
            )
            .eq("owner_id", profileId)
            .order("created_at", { ascending: false }),
        ]);
        if (profileResult.error) throw profileResult.error;
        if (postsResult.error) throw postsResult.error;
        if (!isActive) return;

        const publicProfile = profileResult.data;
        setProfile(publicProfile);
        setPosts(
          (postsResult.data ?? []).map((post) => ({
            ...post,
            owner: publicProfile,
          })),
        );
        if (!publicProfile) return;

        const { data: store, error: loadStoreError } = await supabase
          .from("stores")
          .select("id")
          .eq("owner_id", profileId)
          .maybeSingle();
        if (!isActive) return;
        if (loadStoreError) {
          console.error("Failed to load public profile store", loadStoreError);
          setStoreError("Unable to load this user's store.");
          return;
        }
        if (!store) {
          setProducts([]);
          return;
        }

        const { data: storeProducts, error: productsError } = await supabase
          .from("products")
          .select("id, post_id, title, category, price, description, image_url")
          .eq("store_id", store.id);
        if (!isActive) return;
        if (productsError) {
          console.error("Failed to load public profile products", productsError);
          setStoreError("Unable to load this user's store.");
          return;
        }
        setProducts(storeProducts ?? []);
      } catch (loadError) {
        console.error("Failed to load public profile", loadError);
        if (isActive) {
          setError(loadError.message || "Unable to load this profile.");
        }
      } finally {
        if (isActive) setIsLoading(false);
      }
    };

    loadProfile();
    return () => {
      isActive = false;
    };
  }, [profileId]);

  const postsWithProducts = useMemo(
    () =>
      posts.map((post) => ({
        ...post,
        products: products.filter((product) => product.post_id === post.id),
      })),
    [posts, products],
  );
  const cardWidth = ((gridWidth || width - 24) - 12) / 2;
  const displayName =
    profile?.display_name || profile?.username || "Vibes member";

  const openPost = (post) => {
    const navigationPosts = postsWithProducts.filter(
      (item) => item.media_type === "video",
    );
    onOpenPost(
      post,
      navigationPosts.length ? navigationPosts : postsWithProducts,
    );
  };

  const toggleFollow = async () => {
    if (!currentUserId) {
      onRequestLogin?.();
      return;
    }
    if (currentUserId === profileId || isFollowBusy || isFollowStatusLoading) {
      return;
    }

    setIsFollowBusy(true);
    setFollowError("");
    try {
      const { error: followErrorResult } = isFollowing
        ? await supabase
            .from("follows")
            .delete()
            .eq("follower_id", currentUserId)
            .eq("following_id", profileId)
        : await supabase
            .from("follows")
            .insert({ follower_id: currentUserId, following_id: profileId });

      if (followErrorResult) throw followErrorResult;
      setIsFollowing(!isFollowing);
      setProfile((current) =>
        current
          ? {
              ...current,
              followers_count: Math.max(
                0,
                Number(current.followers_count || 0) + (isFollowing ? -1 : 1),
              ),
            }
          : current,
      );
    } catch (followErrorResult) {
      console.error("Failed to update profile follow status", followErrorResult);
      setFollowError(followErrorResult.message || "Could not update follow status.");
    } finally {
      setIsFollowBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={onBack}
          style={styles.backButton}
        >
          <Ionicons name="chevron-back" size={22} color="#f5f5f5" />
        </Pressable>
        <Text style={styles.headerTitle}>Profile</Text>
        <View style={styles.backButton} />
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        {isLoading ? (
          <ActivityIndicator
            accessibilityLabel="Loading profile"
            style={styles.loading}
            size="large"
            color="#ffffff"
          />
        ) : error ? (
          <Text accessibilityRole="alert" style={styles.statusText}>
            {error}
          </Text>
        ) : !profile ? (
          <Text style={styles.statusText}>Profile not found.</Text>
        ) : (
          <>
            <View style={styles.profileHeader}>
              {profile.avatar_url ? (
                <Image
                  source={{ uri: profile.avatar_url }}
                  style={styles.avatar}
                />
              ) : (
                <View style={styles.avatarFallback}>
                  <Text style={styles.avatarInitial}>
                    {displayName.slice(0, 1).toUpperCase()}
                  </Text>
                </View>
              )}
              <Text style={styles.displayName}>{displayName}</Text>
              {profile.id !== currentUserId ? (
                <>
                  <View style={styles.profileActions}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Message ${displayName}`}
                      onPress={() => onMessage(profile.id)}
                      style={styles.messageButton}
                    >
                      <Ionicons
                        name="chatbubble-outline"
                        size={16}
                        color="#111111"
                      />
                      <Text style={styles.messageButtonText}>Message</Text>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`${isFollowing ? "Unfollow" : "Follow"} ${displayName}`}
                      accessibilityState={{
                        selected: isFollowing,
                        busy: isFollowBusy,
                        disabled: isFollowBusy || isFollowStatusLoading,
                      }}
                      disabled={isFollowBusy || isFollowStatusLoading}
                      onPress={toggleFollow}
                      style={[
                        styles.followButton,
                        isFollowing && styles.followingButton,
                      ]}
                    >
                      <Ionicons
                        name={isFollowing ? "checkmark" : "person-add-outline"}
                        size={16}
                        color={isFollowing ? "#f5f5f5" : "#111111"}
                      />
                      <Text
                        style={[
                          styles.messageButtonText,
                          isFollowing && styles.followingButtonText,
                        ]}
                      >
                        {isFollowBusy
                          ? "Please wait..."
                          : isFollowing
                            ? "Following"
                            : "Follow"}
                      </Text>
                    </Pressable>
                  </View>
                  {followError ? (
                    <Text accessibilityRole="alert" style={styles.followError}>
                      {followError}
                    </Text>
                  ) : null}
                </>
              ) : null}
              {profile.username ? (
                <Text style={styles.username}>@{profile.username}</Text>
              ) : null}
              <View style={styles.stats}>
                <View style={styles.stat}>
                  <Text style={styles.statValue}>
                    {profile.followers_count ?? 0}
                  </Text>
                  <Text style={styles.statLabel}>Followers</Text>
                </View>
                <View style={styles.stat}>
                  <Text style={styles.statValue}>
                    {profile.subscribers_count ?? 0}
                  </Text>
                  <Text style={styles.statLabel}>Subscribers</Text>
                </View>
              </View>
            </View>

            <View accessibilityRole="tablist" style={styles.tabs}>
              {profileTabs.map((tab) => {
                const isSelected = activeTab === tab.id;
                return (
                  <Pressable
                    key={tab.id}
                    accessibilityRole="tab"
                    accessibilityLabel={tab.label}
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => setActiveTab(tab.id)}
                    style={styles.tab}
                  >
                    <Ionicons
                      name={tab.icon}
                      size={23}
                      color={isSelected ? "#f5f5f5" : "#a1a1aa"}
                    />
                    <View
                      style={[
                        styles.tabIndicator,
                        isSelected && styles.tabIndicatorActive,
                      ]}
                    />
                  </Pressable>
                );
              })}
            </View>

            {activeTab === "posts" ? (
              postsWithProducts.length ? (
                <View
                  style={styles.grid}
                  onLayout={({ nativeEvent }) =>
                    setGridWidth(nativeEvent.layout.width)
                  }
                >
                  {postsWithProducts.map((post) => (
                    <HomePostCard
                      key={post.id}
                      post={post}
                      width={cardWidth}
                      onPress={() => openPost(post)}
                      onOpenProfile={onOpenProfile}
                      onOpenProfileModal={onOpenProfileModal}
                    />
                  ))}
                </View>
              ) : (
                <Text style={styles.statusText}>No posts yet.</Text>
              )
            ) : storeError ? (
              <Text accessibilityRole="alert" style={styles.statusText}>
                {storeError}
              </Text>
            ) : products.length ? (
              <View
                style={styles.grid}
                onLayout={({ nativeEvent }) =>
                  setGridWidth(nativeEvent.layout.width)
                }
              >
                {products.map((product) => (
                  <Pressable
                    key={product.id}
                    accessibilityRole="button"
                    accessibilityLabel={`View ${product.title}`}
                    onPress={() =>
                      onOpenProduct({
                        ...product,
                        price: Number(product.price || 0),
                        image: product.image_url
                          ? { uri: product.image_url }
                          : null,
                      })
                    }
                    style={[styles.productCard, { width: cardWidth }]}
                  >
                    {product.image_url ? (
                      <Image
                        source={{ uri: product.image_url }}
                        style={styles.productImage}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={styles.productImageFallback}>
                        <Ionicons
                          name="image-outline"
                          size={28}
                          color="#71717a"
                        />
                      </View>
                    )}
                    <Text numberOfLines={1} style={styles.productTitle}>
                      {product.title}
                    </Text>
                    <Text style={styles.productPrice}>
                      ${Number(product.price || 0).toFixed(2)}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ) : (
              <Text style={styles.statusText}>No products yet.</Text>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#000000",
  },
  header: {
    height: 54,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#27272a",
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    color: "#f5f5f5",
    fontSize: 16,
    fontWeight: "600",
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 12,
    paddingBottom: 24,
  },
  loading: {
    marginTop: 80,
  },
  statusText: {
    marginTop: 48,
    color: "#a1a1aa",
    fontSize: 14,
    textAlign: "center",
  },
  profileHeader: {
    alignItems: "center",
    paddingTop: 28,
    paddingBottom: 18,
  },
  avatar: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: "#27272a",
  },
  avatarFallback: {
    width: 104,
    height: 104,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 52,
    backgroundColor: "#27272a",
  },
  avatarInitial: {
    color: "#f5f5f5",
    fontSize: 36,
    fontWeight: "600",
  },
  displayName: {
    marginTop: 14,
    color: "#f5f5f5",
    fontSize: 22,
    fontWeight: "600",
  },
  profileActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 10,
  },
  messageButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: "#f4f4f5",
  },
  followButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: "#f4f4f5",
  },
  followingButton: {
    borderWidth: 1,
    borderColor: "#52525b",
    backgroundColor: "#27272a",
  },
  messageButtonText: {
    color: "#111111",
    fontSize: 13,
    fontWeight: "600",
  },
  followingButtonText: {
    color: "#f5f5f5",
  },
  followError: {
    marginTop: 6,
    color: "#f87171",
    fontSize: 11,
    textAlign: "center",
  },
  username: {
    marginTop: 7,
    color: "#a1a1aa",
    fontSize: 13,
  },
  stats: {
    width: "80%",
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 24,
  },
  stat: {
    alignItems: "center",
    gap: 4,
  },
  statValue: {
    color: "#f5f5f5",
    fontSize: 18,
    fontWeight: "600",
  },
  statLabel: {
    color: "#a1a1aa",
    fontSize: 12,
  },
  tabs: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#27272a",
  },
  tab: {
    flex: 1,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
  },
  tabIndicator: {
    position: "absolute",
    bottom: -1,
    width: 34,
    height: 3,
    borderRadius: 2,
  },
  tabIndicatorActive: {
    backgroundColor: "#ffffff",
  },
  grid: {
    width: "100%",
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingTop: 14,
  },
  productCard: {
    marginBottom: 16,
  },
  productImage: {
    width: "100%",
    aspectRatio: 0.75,
    borderRadius: 12,
    backgroundColor: "#18181b",
  },
  productImageFallback: {
    width: "100%",
    aspectRatio: 0.75,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: "#18181b",
  },
  productTitle: {
    marginTop: 7,
    color: "#f4f4f5",
    fontSize: 13,
    fontWeight: "600",
  },
  productPrice: {
    marginTop: 3,
    color: "#a1a1aa",
    fontSize: 12,
  },
});
