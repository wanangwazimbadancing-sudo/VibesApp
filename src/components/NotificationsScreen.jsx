import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "../lib/supabase";

const formatTimestamp = (timestamp) => {
  if (!timestamp) return "";
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

export default function NotificationsScreen({ userId }) {
  const [activities, setActivities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isActive = true;

    const loadNotifications = async () => {
      if (!userId) {
        setActivities([]);
        setErrorMessage("Sign in to view notifications.");
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setErrorMessage("");
      try {
        const { data: posts, error: postsError } = await supabase
          .from("videos")
          .select("id, caption")
          .eq("owner_id", userId);
        if (postsError) throw postsError;

        const postIds = (posts || []).map((post) => post.id);
        const [likesResult, commentsResult, sharesResult, followsResult] =
          await Promise.all([
            postIds.length
              ? supabase
                  .from("likes")
                  .select("post_id, user_id, created_at")
                  .in("post_id", postIds)
                  .neq("user_id", userId)
                  .order("created_at", { ascending: false })
                  .limit(50)
              : Promise.resolve({ data: [], error: null }),
            postIds.length
              ? supabase
                  .from("comments")
                  .select("id, post_id, user_id, body, created_at")
                  .in("post_id", postIds)
                  .neq("user_id", userId)
                  .order("created_at", { ascending: false })
                  .limit(50)
              : Promise.resolve({ data: [], error: null }),
            postIds.length
              ? supabase
                  .from("shares")
                  .select("post_id, user_id, created_at")
                  .in("post_id", postIds)
                  .neq("user_id", userId)
                  .order("created_at", { ascending: false })
                  .limit(50)
              : Promise.resolve({ data: [], error: null }),
          supabase
            .from("follows")
            .select("follower_id, created_at")
            .eq("following_id", userId)
            .neq("follower_id", userId)
            .order("created_at", { ascending: false })
            .limit(50),
          ]);
        if (likesResult.error) throw likesResult.error;
        if (commentsResult.error) throw commentsResult.error;
        if (sharesResult.error) throw sharesResult.error;
        if (followsResult.error) throw followsResult.error;

        const likes = likesResult.data || [];
        const comments = commentsResult.data || [];
        const shares = sharesResult.data || [];
        const follows = followsResult.data || [];
        const actorIds = [
          ...new Set([
            ...likes.map((like) => like.user_id),
            ...comments.map((comment) => comment.user_id),
            ...shares.map((share) => share.user_id),
            ...follows.map((follow) => follow.follower_id),
          ]),
        ];
        const peopleResult = actorIds.length
          ? await supabase
              .from("public_profiles")
              .select("id, username, display_name, avatar_url")
              .in("id", actorIds)
          : { data: [], error: null };
        if (peopleResult.error) throw peopleResult.error;

        const peopleById = new Map(
          (peopleResult.data || []).map((person) => [person.id, person]),
        );
        const postsById = new Map((posts || []).map((post) => [post.id, post]));
        const likeActivities = likes.map((like) => ({
          id: `like-${like.post_id}-${like.user_id}-${like.created_at}`,
          type: "like",
          actor: peopleById.get(like.user_id),
          postCaption: postsById.get(like.post_id)?.caption,
          createdAt: like.created_at,
        }));
        const commentActivities = comments.map((comment) => ({
          id: `comment-${comment.id}`,
          type: "comment",
          actor: peopleById.get(comment.user_id),
          postCaption: postsById.get(comment.post_id)?.caption,
          body: comment.body,
          createdAt: comment.created_at,
        }));
        const shareActivities = shares.map((share) => ({
          id: `share-${share.post_id}-${share.user_id}-${share.created_at}`,
          type: "share",
          actor: peopleById.get(share.user_id),
          postCaption: postsById.get(share.post_id)?.caption,
          createdAt: share.created_at,
        }));
        const followActivities = follows.map((follow) => ({
          id: `follow-${follow.follower_id}-${follow.created_at}`,
          type: "follow",
          actor: peopleById.get(follow.follower_id),
          createdAt: follow.created_at,
        }));
        const nextActivities = [
          ...likeActivities,
          ...commentActivities,
          ...shareActivities,
          ...followActivities,
        ].sort(
          (first, second) =>
            new Date(second.createdAt).getTime() -
            new Date(first.createdAt).getTime(),
        );

        if (isActive) setActivities(nextActivities);
      } catch (error) {
        console.error("Failed to load notifications:", error);
        if (isActive) {
          setErrorMessage(
            error instanceof Error && error.message
              ? error.message
              : "Could not load notifications.",
          );
        }
      } finally {
        if (isActive) setIsLoading(false);
      }
    };

    loadNotifications();
    return () => {
      isActive = false;
    };
  }, [userId]);

  return (
    <View style={styles.screen}>
      <Text style={styles.subtitle}>
        Follows and activity on your content
      </Text>
      {isLoading ? (
        <View style={styles.message}>
          <ActivityIndicator color="#ffffff" />
          <Text style={styles.messageText}>Loading notifications...</Text>
        </View>
      ) : errorMessage ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {errorMessage}
        </Text>
      ) : activities.length === 0 ? (
        <Text style={styles.empty}>No recent activity.</Text>
      ) : (
        <View style={styles.activityList}>
          {activities.map((activity) => {
            const actorName =
              activity.actor?.display_name ||
              activity.actor?.username ||
              "A Vibes member";
            const activityText =
              activity.type === "like"
                ? " liked your post"
                : activity.type === "comment"
                  ? " commented on your post"
                  : activity.type === "share"
                    ? " shared your post"
                    : " started following you";

            return (
              <View key={activity.id} style={styles.activityRow}>
                {activity.actor?.avatar_url ? (
                  <Image
                    source={{ uri: activity.actor.avatar_url }}
                    style={styles.avatar}
                  />
                ) : (
                  <View style={styles.avatarFallback}>
                    <Text style={styles.avatarInitial}>
                      {actorName.slice(0, 1).toUpperCase()}
                    </Text>
                  </View>
                )}
                <View style={styles.activityCopy}>
                  <Text style={styles.activityText}>
                    <Text style={styles.actorName}>{actorName}</Text>
                    {activityText}
                  </Text>
                  {activity.type === "comment" && activity.body ? (
                    <Text numberOfLines={1} style={styles.postCaption}>
                      {activity.body}
                    </Text>
                  ) : activity.type !== "follow" && activity.postCaption ? (
                    <Text numberOfLines={1} style={styles.postCaption}>
                      {activity.postCaption}
                    </Text>
                  ) : null}
                  <Text style={styles.timestamp}>
                    {formatTimestamp(activity.createdAt)}
                  </Text>
                </View>
                <Ionicons
                  name={
                    activity.type === "like"
                      ? "heart"
                      : activity.type === "comment"
                        ? "chatbubble"
                        : activity.type === "share"
                          ? "share-social"
                          : "person-add"
                  }
                  size={19}
                  color={
                    activity.type === "like"
                      ? "#f43f5e"
                      : activity.type === "follow"
                        ? "#38bdf8"
                        : "#a78bfa"
                  }
                />
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = {
  screen: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
    backgroundColor: "#000000",
  },
  subtitle: {
    marginBottom: 12,
    color: "#a1a1aa",
    fontSize: 13,
  },
  activityList: {
    paddingBottom: 20,
  },
  activityRow: {
    minHeight: 72,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#27272a",
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#27272a",
  },
  avatarFallback: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 21,
    backgroundColor: "#27272a",
  },
  avatarInitial: {
    color: "#f4f4f5",
    fontSize: 15,
    fontWeight: "600",
  },
  activityCopy: {
    flex: 1,
  },
  activityText: {
    color: "#d4d4d8",
    fontSize: 14,
  },
  actorName: {
    color: "#ffffff",
    fontWeight: "700",
  },
  postCaption: {
    marginTop: 3,
    color: "#a1a1aa",
    fontSize: 12,
  },
  timestamp: {
    marginTop: 5,
    color: "#71717a",
    fontSize: 11,
  },
  empty: {
    paddingVertical: 36,
    color: "#a1a1aa",
    fontSize: 14,
    textAlign: "center",
  },
  error: {
    paddingVertical: 20,
    color: "#f87171",
    fontSize: 13,
  },
  message: {
    alignItems: "center",
    gap: 8,
    paddingVertical: 36,
  },
  messageText: {
    color: "#a1a1aa",
    fontSize: 13,
  },
};
