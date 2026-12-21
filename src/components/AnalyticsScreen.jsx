import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";

export default function AnalyticsScreen({ viewportWidth, styles }) {
  const plotWidth = Math.max(viewportWidth - 92, 220);
  const plotHeight = 176;
  const growthValues = [
    0.16, 0.2, 0.18, 0.24, 0.23, 0.34, 0.38, 0.36, 0.42, 0.35, 0.52, 0.66,
    0.56, 0.43, 0.39, 0.35, 0.25, 0.23, 0.15, 0.23, 0.26, 0.2, 0.16, 0.22,
  ];
  const chartPoints = growthValues.map((value, index) => ({
    x: (index / (growthValues.length - 1)) * plotWidth,
    y: (1 - value) * plotHeight,
  }));
  const engagementBars = [42, 58, 51, 74, 63, 88, 70];
  const months = ["Mar", "Apr", "May", "Jun", "Jul"];

  return (
    <View style={styles.analyticsScreen}>
      <View style={styles.analyticsMetricsRow}>
        <View style={styles.analyticsMetricCard}>
          <View style={styles.analyticsMetricHeading}>
            <View
              style={[
                styles.analyticsMetricIcon,
                styles.analyticsEngagementIcon,
              ]}
            >
              <Ionicons name="pulse-outline" size={16} color="#228d82" />
            </View>
            <Text style={styles.analyticsMetricLabel}>Engagement</Text>
          </View>
          <View style={styles.analyticsMetricValueRow}>
            <Text style={styles.analyticsMetricValue}>50.3K</Text>
            <Text style={styles.analyticsMetricChange}>↑ 7.89%</Text>
          </View>
          <Text style={styles.analyticsMetricCaption}>From last month</Text>
        </View>

        <View style={styles.analyticsMetricCard}>
          <View style={styles.analyticsMetricHeading}>
            <View
              style={[
                styles.analyticsMetricIcon,
                styles.analyticsFollowersIcon,
              ]}
            >
              <Ionicons name="people-outline" size={16} color="#c28a09" />
            </View>
            <Text style={styles.analyticsMetricLabel}>Followers</Text>
          </View>
          <View style={styles.analyticsMetricValueRow}>
            <Text style={styles.analyticsMetricValue}>32.3K</Text>
            <Text style={styles.analyticsMetricChange}>↑ 3.52%</Text>
          </View>
          <Text style={styles.analyticsMetricCaption}>From last month</Text>
        </View>
      </View>

      <View style={styles.analyticsChartCard}>
        <Text style={styles.analyticsChartTitle}>Followers growth</Text>
        <View style={styles.analyticsChartSummary}>
          <Text style={styles.analyticsChartValue}>32.3K</Text>
          <Text style={styles.analyticsMetricChange}>↑ 3.52%</Text>
        </View>
        <Text style={styles.analyticsMetricCaption}>From last month</Text>
        <View style={styles.analyticsChart}>
          <View style={styles.analyticsYAxis}>
            {["10K", "5K", "2K", "1K"].map((label) => (
              <Text key={label} style={styles.analyticsAxisLabel}>
                {label}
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
            {chartPoints.slice(0, -1).map((point, index) => {
              const nextPoint = chartPoints[index + 1];
              const deltaX = nextPoint.x - point.x;

              return (
                <View
                  key={`area-${index}`}
                  pointerEvents="none"
                  style={[
                    styles.analyticsAreaSegment,
                    {
                      left: point.x,
                      top: point.y,
                      width: Math.max(deltaX, 2),
                      height: plotHeight - point.y,
                    },
                  ]}
                />
              );
            })}
            {chartPoints.slice(0, -1).map((point, index) => {
              const nextPoint = chartPoints[index + 1];
              const deltaX = nextPoint.x - point.x;
              const deltaY = nextPoint.y - point.y;
              const length = Math.sqrt(deltaX ** 2 + deltaY ** 2);
              const angle = Math.atan2(deltaY, deltaX);

              return (
                <View
                  key={`line-${index}`}
                  pointerEvents="none"
                  style={[
                    styles.analyticsLineSegment,
                    {
                      left: (point.x + nextPoint.x - length) / 2,
                      top: (point.y + nextPoint.y) / 2 - 1,
                      width: length,
                      transform: [{ rotate: `${angle}rad` }],
                    },
                  ]}
                />
              );
            })}
          </View>
        </View>
        <View style={styles.analyticsMonths}>
          <View style={styles.analyticsAxisSpacer} />
          {months.map((month) => (
            <Text key={month} style={styles.analyticsMonthLabel}>
              {month}
            </Text>
          ))}
        </View>
      </View>

      <View style={styles.analyticsChartCard}>
        <View style={styles.analyticsEngagementHeader}>
          <View>
            <Text style={styles.analyticsChartTitle}>Engagement</Text>
            <Text style={styles.analyticsChartValue}>50.3K</Text>
          </View>
          <Text style={styles.analyticsMetricChange}>↑ 7.89%</Text>
        </View>
        <View style={styles.analyticsBars}>
          {engagementBars.map((value, index) => (
            <View key={`engagement-${index}`} style={styles.analyticsBarColumn}>
              <View style={[styles.analyticsBar, { height: `${value}%` }]} />
              <Text style={styles.analyticsBarLabel}>
                {months[index % months.length]}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}
