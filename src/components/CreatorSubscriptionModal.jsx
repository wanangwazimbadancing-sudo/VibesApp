import { Ionicons } from "@expo/vector-icons";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { BRAND_COLOR, creatorSubscriptionTiers } from "../data";

export default function CreatorSubscriptionModal({
  visible,
  hostName,
  isSubscribed,
  selectedTierId,
  onClose,
  onSelectTier,
  onConfirm,
  styles,
}) {
  const selectedTier = creatorSubscriptionTiers.find(
    (tier) => tier.id === selectedTierId,
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.creatorSubscriptionOverlay}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close creator subscription options"
          onPress={onClose}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.creatorSubscriptionDialog}>
          <View style={styles.creatorSubscriptionHeader}>
            <View>
              <Text style={styles.creatorSubscriptionTitle}>
                Subscribe to {hostName}
              </Text>
              <Text style={styles.creatorSubscriptionSubtitle}>
                Choose a vibe
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close subscription options"
              onPress={onClose}
              style={styles.creatorSubscriptionCloseButton}
            >
              <Ionicons name="close" size={21} color="#f5f5f5" />
            </Pressable>
          </View>
          <View style={styles.creatorSubscriptionOptions}>
            {creatorSubscriptionTiers.map((tier) => {
              const isSelected = selectedTierId === tier.id;
              return (
                <Pressable
                  key={tier.id}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: isSelected }}
                  onPress={() => onSelectTier(tier.id)}
                  style={[
                    styles.creatorSubscriptionOption,
                    isSelected && styles.creatorSubscriptionOptionSelected,
                  ]}
                >
                  <View>
                    <Text style={styles.creatorSubscriptionOptionName}>
                      {tier.name}
                    </Text>
                    <Text style={styles.creatorSubscriptionOptionPrice}>
                      ${tier.price}
                    </Text>
                  </View>
                  <Ionicons
                    name={isSelected ? "checkmark-circle" : "ellipse-outline"}
                    size={22}
                    color={isSelected ? BRAND_COLOR : "#a1a1aa"}
                  />
                </Pressable>
              );
            })}
          </View>
          <Pressable
            accessibilityRole="button"
            disabled={!selectedTier}
            onPress={onConfirm}
            style={styles.creatorSubscriptionConfirmButton}
          >
            <Text style={styles.creatorSubscriptionConfirmText}>
              {isSubscribed
                ? `Update subscription${selectedTier ? ` · $${selectedTier.price}` : ""}`
                : `Subscribe${selectedTier ? ` · $${selectedTier.price}` : ""}`}
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
