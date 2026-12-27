import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { creatorSubscriptionTiers } from "../data";
import CreatorSubscriptionModal from "./CreatorSubscriptionModal";

export default function CreatorCardActions({
  creatorName,
  isFollowing,
  isSubscribed,
  onToggleFollow,
  onSubscribe,
  styles,
}) {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [selectedTierId, setSelectedTierId] = useState(
    creatorSubscriptionTiers[0].id,
  );

  return (
    <>
      <View style={styles.liveActions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`More options for ${creatorName}`}
          accessibilityState={{ expanded: isMenuOpen }}
          onPress={() => setIsMenuOpen((open) => !open)}
          style={styles.creatorActionsMenuButton}
        >
          <Ionicons name="ellipsis-vertical" size={20} color="#ffffff" />
        </Pressable>
        {isMenuOpen ? (
          <View style={styles.creatorActionsMenu}>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                onToggleFollow();
                setIsMenuOpen(false);
              }}
              style={styles.creatorActionsMenuItem}
            >
              <Text style={styles.creatorActionsMenuText}>
                {isFollowing ? "Unfollow" : "Follow"}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={isSubscribed}
              onPress={() => {
                setIsMenuOpen(false);
                setIsModalVisible(true);
              }}
              style={styles.creatorActionsMenuItem}
            >
              <Text
                style={[
                  styles.creatorActionsMenuText,
                  isSubscribed && styles.creatorActionsMenuDisabledText,
                ]}
              >
                {isSubscribed ? "Subscribed" : "Subscribe"}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => setIsMenuOpen(false)}
              style={styles.creatorActionsMenuItem}
            >
              <Text style={styles.creatorActionsMenuReportText}>Report</Text>
            </Pressable>
          </View>
        ) : null}
      </View>
      {isModalVisible ? (
        <CreatorSubscriptionModal
          visible={isModalVisible}
          hostName={creatorName}
          isSubscribed={isSubscribed}
          selectedTierId={selectedTierId}
          onClose={() => setIsModalVisible(false)}
          onSelectTier={setSelectedTierId}
          onConfirm={() => {
            onSubscribe?.();
            setIsModalVisible(false);
          }}
          styles={styles}
        />
      ) : null}
    </>
  );
}
