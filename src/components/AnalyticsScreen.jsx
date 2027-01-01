import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "../lib/supabase";

const PERIODS = ["Monthly", "Quarterly", "Yearly"];
const PAGE_SIZE = 1000;
const POST_ID_BATCH_SIZE = 200;
const INTERACTION_TABLES = ["likes", "comments", "shares"];
const SERIES = [
  { key: "followers", label: "Followers gained", color: "#ef9a61" },
  { key: "engagement", label: "Engagement", color: "#66b8dc" },
  { key: "posts", label: "Videos", color: "#a99ae8" },
];

const formatCount = (value) => Number(value || 0).toLocaleString();

const formatCompactCount = (value) => {
  if (value >= 1000) {
    return `${(value / 1000).toLocaleString(undefined, {
      maximumFractionDigits: 1,
    })}K`;
  }
  return String(value);
};

const formatChange = (current, previous) => {
  if (previous === 0) return current > 0 ? "New" : "0.0%";
  const change = ((current - previous) / previous) * 100;
  return `${change >= 0 ? "+" : "-"}${Math.abs(change).toFixed(1)}%`;
};

const getPeriodName = (period) => {
  if (period === "Quarterly") return "quarter";
  if (period === "Yearly") return "year";
  return "month";
};

const createBuckets = (period, now) => {
  const count = period === "Monthly" ? 6 : period === "Quarterly" ? 4 : 5;
  const buckets = [];

  for (let index = count - 1; index >= 0; index -= 1) {
    let start;
    let nextStart;
    let label;

    if (period === "Monthly") {
      start = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - index, 1),
      );
      nextStart = new Date(
        Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 1),
      );
      label = new Intl.DateTimeFormat(undefined, {
        month: "short",
        timeZone: "UTC",
      }).format(start);
    } else if (period === "Quarterly") {
      const currentQuarterMonth = Math.floor(now.getUTCMonth() / 3) * 3;
      start = new Date(
        Date.UTC(now.getUTCFullYear(), currentQuarterMonth - index * 3, 1),
      );
      nextStart = new Date(
        Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 3, 1),
      );
      label = `Q${Math.floor(start.getUTCMonth() / 3) + 1} ${start.getUTCFullYear()}`;
    } else {
      start = new Date(Date.UTC(now.getUTCFullYear() - index, 0, 1));
      nextStart = new Date(Date.UTC(start.getUTCFullYear() + 1, 0, 1));
      label = String(start.getUTCFullYear());
    }

    buckets.push({
      key: start.toISOString(),
      label,
      start: start.toISOString(),
      end: nextStart.toISOString(),
      followers: 0,
      engagement: 0,
      posts: 0,
    });
  }

  return buckets;
};

const findBucket = (timestamp, buckets) => {
  const time = new Date(timestamp).getTime();
  if (!Number.isFinite(time)) return null;
  return buckets.find(
    (bucket) =>
      time >= new Date(bucket.start).getTime() &&
      time < new Date(bucket.end).getTime(),
  );
};

const fetchAllRows = async (createQuery) => {
  const rows = [];
  for (let offset = 0; ; offset += PAGE_SIZE) {
    const { data, error } = await createQuery().range(
      offset,
      offset + PAGE_SIZE - 1,
    );
    if (error) throw error;
    const page = data || [];
    rows.push(...page);
    if (page.length < PAGE_SIZE) return rows;
  }
};

export default function AnalyticsScreen({ userId, viewportWidth, styles }) {
  const [period, setPeriod] = useState("Monthly");
  const [periodOpen, setPeriodOpen] = useState(false);
  const [analytics, setAnalytics] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isActive = true;

    const loadAnalytics = async () => {
      if (!userId) {
        setAnalytics(null);
        setErrorMessage("Sign in to view analytics.");
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setErrorMessage("");
      try {
        const now = new Date();
        const buckets = createBuckets(period, now);
        const rangeStart = buckets[0].start;
        const nowIso = now.toISOString();

        const [followersResult, postsResult, followRows] = await Promise.all([
          supabase
            .from("follows")
            .select("follower_id", { count: "exact", head: true })
            .eq("following_id", userId)
            .neq("follower_id", userId),
          supabase
            .from("videos")
            .select("id", { count: "exact", head: true })
            .eq("owner_id", userId),
          fetchAllRows(() =>
            supabase
              .from("follows")
              .select("created_at")
              .eq("following_id", userId)
              .neq("follower_id", userId)
              .gte("created_at", rangeStart)
              .lte("created_at", nowIso)
              .order("created_at", { ascending: true }),
          ),
        ]);
        if (followersResult.error) throw followersResult.error;
        if (postsResult.error) throw postsResult.error;

        followRows.forEach((follow) => {
          const bucket = findBucket(follow.created_at, buckets);
          if (bucket) bucket.followers += 1;
        });

        const posts = await fetchAllRows(() =>
          supabase
            .from("videos")
            .select("id, created_at")
            .eq("owner_id", userId)
            .order("created_at", { ascending: true }),
        );
        posts.forEach((post) => {
          const bucket = findBucket(post.created_at, buckets);
          if (bucket) bucket.posts += 1;
        });

        const postIds = posts.map((post) => post.id);
        for (
          let offset = 0;
          offset < postIds.length;
          offset += POST_ID_BATCH_SIZE
        ) {
          const batch = postIds.slice(offset, offset + POST_ID_BATCH_SIZE);
          const interactionRows = await Promise.all(
            INTERACTION_TABLES.map((table) =>
              fetchAllRows(() =>
                supabase
                  .from(table)
                  .select("created_at")
                  .in("post_id", batch)
                  .gte("created_at", rangeStart)
                  .lte("created_at", nowIso)
                  .order("created_at", { ascending: true }),
              ),
            ),
          );
          interactionRows.flat().forEach((interaction) => {
            const bucket = findBucket(interaction.created_at, buckets);
            if (bucket) bucket.engagement += 1;
          });
        }

        if (isActive) {
          setAnalytics({
            followers: followersResult.count || 0,
            totalPosts: postsResult.count || 0,
            buckets,
          });
        }
      } catch (error) {
        console.error("Failed to load profile analytics:", error);
        if (isActive) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Could not load profile analytics.",
          );
        }
      } finally {
        if (isActive) setIsLoading(false);
      }
    };

    loadAnalytics();
    return () => {
      isActive = false;
    };
  }, [period, userId]);

  if (isLoading) {
    return (
      <View style={styles.analyticsScreen}>
        <ActivityIndicator color="#ffffff" />
        <Text style={styles.analyticsMetricCaption}>Loading analytics...</Text>
      </View>
    );
  }

  if (errorMessage) {
    return (
      <View style={styles.analyticsScreen}>
        <Text style={[styles.analyticsMetricCaption, { color: "#f87171" }]}>
          {errorMessage}
        </Text>
      </View>
    );
  }

  const buckets = analytics?.buckets || [];
  const currentBucket = buckets[buckets.length - 1] || {
    followers: 0,
    engagement: 0,
    posts: 0,
  };
  const previousBucket = buckets[buckets.length - 2] || {
    followers: 0,
    engagement: 0,
    posts: 0,
  };
  const periodName = getPeriodName(period);
  const metrics = [
    {
      label: "Followers",
      value: analytics?.followers || 0,
      change: `+${formatCount(currentBucket.followers)}`,
      detail: `new this ${periodName}`,
      icon: "people-outline",
      tone: styles.analyticsFollowersIcon,
      color: "#5c91df",
      changeIsPositive: null,
    },
    {
      label: "Engagement",
      value: currentBucket.engagement,
      change: formatChange(currentBucket.engagement, previousBucket.engagement),
      detail: `vs previous ${periodName}`,
      icon: "heart-outline",
      tone: styles.analyticsEngagementIcon,
      color: "#e58b50",
      changeIsPositive: currentBucket.engagement >= previousBucket.engagement,
    },
    {
      label: "Videos posted",
      value: analytics?.totalPosts || 0,
      change: `+${formatCount(currentBucket.posts)}`,
      detail: `this ${periodName}`,
      icon: "videocam-outline",
      tone: styles.analyticsPostsIcon,
      color: "#efb93e",
      changeIsPositive: null,
    },
  ];

  const plotWidth = Math.max((viewportWidth || 320) - 92, 220);
  const plotHeight = 176;
  const maxValue = Math.max(
    1,
    ...buckets.flatMap((bucket) => SERIES.map(({ key }) => bucket[key])),
  );
  const yAxisLabels = [
    maxValue,
    Math.round((maxValue * 2) / 3),
    Math.round(maxValue / 3),
    0,
  ];
  const chartSeries = SERIES.map((series) => ({
    ...series,
    points: buckets.map((bucket, index) => ({
      x: (index / Math.max(buckets.length - 1, 1)) * plotWidth,
      y: (1 - bucket[series.key] / maxValue) * plotHeight,
    })),
  }));

  return (
    <View style={styles.analyticsScreen}>
      <View style={styles.analyticsMetricsRow}>
        {metrics.map((metric) => (
          <View key={metric.label} style={styles.analyticsMetricCard}>
            <View style={styles.analyticsMetricHeading}>
              <View style={[styles.analyticsMetricIcon, metric.tone]}>
                <Ionicons
                  name={metric.icon}
                  size={16}
                  color={metric.color}
                />
              </View>
              <Text style={styles.analyticsMetricLabel}>{metric.label}</Text>
            </View>
            <Text style={styles.analyticsMetricValue}>
              {formatCount(metric.value)}
            </Text>
            <View style={styles.analyticsMetricCaptionRow}>
              <Text
                style={[
                  styles.analyticsMetricChange,
                  metric.changeIsPositive === false && {
                    color: "#ef4444",
                  },
                  metric.changeIsPositive === null && {
                    color: "#a1a1aa",
                  },
                ]}
              >
                {metric.change}
              </Text>
              <Text style={styles.analyticsMetricCaption}>{metric.detail}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.analyticsChartCard}>
        <View style={styles.analyticsChartHeader}>
          <Text style={styles.analyticsChartTitle}>
            Audience &amp; Engagement Growth
          </Text>
          <View style={styles.analyticsPeriodWrap}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Chart period: ${period}`}
              accessibilityState={{ expanded: periodOpen }}
              onPress={() => setPeriodOpen((open) => !open)}
              style={styles.analyticsPeriodButton}
            >
              <Text style={styles.analyticsPeriodText}>{period}</Text>
              <Ionicons name="chevron-down" size={13} color="#a1a1aa" />
            </Pressable>
            {periodOpen ? (
              <View style={styles.analyticsPeriodMenu}>
                {PERIODS.map((option) => (
                  <Pressable
                    key={option}
                    accessibilityRole="button"
                    accessibilityState={{ selected: period === option }}
                    onPress={() => {
                      setPeriod(option);
                      setPeriodOpen(false);
                    }}
                    style={styles.analyticsPeriodOption}
                  >
                    <Text style={styles.analyticsPeriodOptionText}>
                      {option}
                    </Text>
                    {period === option ? (
                      <Ionicons name="checkmark" size={14} color="#f5f5f5" />
                    ) : null}
                  </Pressable>
                ))}
              </View>
            ) : null}
          </View>
        </View>

        <View style={styles.analyticsLegend}>
          {SERIES.map((series) => (
            <View key={series.key} style={styles.analyticsLegendItem}>
              <View
                style={[
                  styles.analyticsLegendDot,
                  { backgroundColor: series.color },
                ]}
              />
              <Text style={styles.analyticsLegendText}>{series.label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.analyticsChart}>
          <View style={styles.analyticsYAxis}>
            {yAxisLabels.map((label, index) => (
              <Text key={`axis-${index}`} style={styles.analyticsAxisLabel}>
                {formatCompactCount(label)}
              </Text>
            ))}
          </View>
          <View
            style={[
              styles.analyticsPlot,
              { width: plotWidth, height: plotHeight },
            ]}
          >
            {[0, 1, 2, 3].map((index) => (
              <View
                key={`grid-${index}`}
                style={[
                  styles.analyticsGridLine,
                  { top: (plotHeight / 3) * index, width: plotWidth },
                ]}
              />
            ))}
            {chartSeries.flatMap((series) =>
              series.points.slice(0, -1).map((point, index) => {
                const nextPoint = series.points[index + 1];
                const deltaX = nextPoint.x - point.x;
                const deltaY = nextPoint.y - point.y;
                const length = Math.sqrt(deltaX ** 2 + deltaY ** 2);
                const angle = Math.atan2(deltaY, deltaX);

                return (
                  <View
                    key={`${series.key}-line-${index}`}
                    pointerEvents="none"
                    style={[
                      styles.analyticsLineSegment,
                      {
                        left: (point.x + nextPoint.x - length) / 2,
                        top: (point.y + nextPoint.y) / 2 - 1,
                        width: length,
                        backgroundColor: series.color,
                        transform: [{ rotate: `${angle}rad` }],
                      },
                    ]}
                  />
                );
              }),
            )}
          </View>
        </View>
        <View style={styles.analyticsMonths}>
          <View style={styles.analyticsAxisSpacer} />
          {buckets.map((bucket) => (
            <Text key={bucket.key} style={styles.analyticsMonthLabel}>
              {bucket.label}
            </Text>
          ))}
        </View>
      </View>
    </View>
  );
}
