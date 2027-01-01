import { useCallback, useMemo, useRef, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import {
  Animated,
  Modal,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import CreatorSubscriptionModal from "./CreatorSubscriptionModal";

export default function CreatorCardActions({
  creatorName,
  isFollowing,
  isSubscribed,
  onToggleFollow,
  styles,
  iconColor = "#ffffff",
  compact = false,
}) {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { height } = useWindowDimensions();
  const sheetTranslateY = useRef(new Animated.Value(0)).current;

  const closeMenu = useCallback(() => {
    Animated.timing(sheetTranslateY, {
      toValue: height,
      duration: 200,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) {
        sheetTranslateY.setValue(0);
        setIsMenuOpen(false);
      }
    });
  }, [height, sheetTranslateY]);

  const menuPanResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_event, gestureState) =>
          gestureState.dy > 6 &&
          Math.abs(gestureState.dy) > Math.abs(gestureState.dx),
        onPanResponderMove: (_event, gestureState) => {
          sheetTranslateY.setValue(Math.max(0, gestureState.dy));
        },
        onPanResponderRelease: (_event, gestureState) => {
          if (gestureState.dy > 120 || gestureState.vy > 1.1) {
            closeMenu();
            return;
          }

          Animated.spring(sheetTranslateY, {
            toValue: 0,
            damping: 24,
            stiffness: 180,
            useNativeDriver: true,
          }).start();
        },
        onPanResponderTerminationRequest: () => false,
      }),
    [closeMenu, sheetTranslateY],
  );

  return (
    <>
      <View
        style={[
          styles.liveActions,
          compact && creatorActionsStyles.compactActions,
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`More options for ${creatorName}`}
          accessibilityState={{ expanded: isMenuOpen }}
          onPress={() => {
            sheetTranslateY.setValue(0);
            setIsMenuOpen(true);
          }}
          style={[
            styles.creatorActionsMenuButton,
            compact && creatorActionsStyles.compactMenuButton,
          ]}
        >
          <Ionicons name="ellipsis-vertical" size={20} color={iconColor} />
        </Pressable>
      </View>
      <Modal
        visible={isMenuOpen}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={() => setIsMenuOpen(false)}
      >
        <View style={creatorActionsStyles.modalOverlay}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close creator options"
            onPress={() => setIsMenuOpen(false)}
            style={StyleSheet.absoluteFill}
          />
          <Animated.View
            style={[
              styles.createSheet,
              creatorActionsStyles.menuSheet,
              { transform: [{ translateY: sheetTranslateY }] },
            ]}
          >
            <View
              style={[
                styles.createSheetDragArea,
                creatorActionsStyles.dragArea,
              ]}
              hitSlop={{ top: 8, bottom: 8, left: 80, right: 80 }}
              {...menuPanResponder.panHandlers}
            >
              <View style={styles.createSheetHandle} />
            </View>
            <View style={styles.createSheetHeader}>
              <View style={styles.createSheetHeaderButton} />
              <View style={styles.createSheetHeaderCopy}>
                <Text style={styles.createSheetTitle}>Creator options</Text>
                <Text style={styles.createSheetSubtitle}>{creatorName}</Text>
              </View>
            </View>
            <View style={styles.createActionList}>
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  onToggleFollow();
                  setIsMenuOpen(false);
                }}
                style={styles.createActionRow}
              >
                <View style={styles.createActionIcon}>
                  <Ionicons
                    name={
                      isFollowing
                        ? "person-remove-outline"
                        : "person-add-outline"
                    }
                    size={20}
                    color="#f5f5f5"
                  />
                </View>
                <View style={styles.createActionCopy}>
                  <Text style={styles.createActionTitle}>
                    {isFollowing ? "Unfollow" : "Follow"}
                  </Text>
                  <Text style={styles.createActionDescription}>
                    {isFollowing
                      ? "Stop following this creator"
                      : "See more from this creator"}
                  </Text>
                </View>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                disabled={isSubscribed}
                onPress={() => {
                  setIsMenuOpen(false);
                  setIsModalVisible(true);
                }}
                style={styles.createActionRow}
              >
                <View style={styles.createActionIcon}>
                  <Ionicons
                    name={
                      isSubscribed
                        ? "checkmark-circle-outline"
                        : "star-outline"
                    }
                    size={20}
                    color="#f5f5f5"
                  />
                </View>
                <View style={styles.createActionCopy}>
                  <Text style={styles.createActionTitle}>
                    {isSubscribed ? "Subscribed" : "Subscribe"}
                  </Text>
                  <Text style={styles.createActionDescription}>
                    Get updates and perks from this creator
                  </Text>
                </View>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => setIsMenuOpen(false)}
                style={styles.createActionRow}
              >
                <View style={styles.createActionIcon}>
                  <Ionicons name="flag-outline" size={20} color="#ef4444" />
                </View>
                <View style={styles.createActionCopy}>
                  <Text style={styles.createActionTitle}>Report</Text>
                  <Text style={styles.createActionDescription}>
                    Report this creator or their content
                  </Text>
                </View>
              </Pressable>
            </View>
          </Animated.View>
        </View>
      </Modal>
      {isModalVisible ? (
        <CreatorSubscriptionModal
          visible={isModalVisible}
          onClose={() => setIsModalVisible(false)}
        />
      ) : null}
    </>
  );
}

const creatorActionsStyles = {
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.42)",
  },
  menuSheet: {
    paddingBottom: 24,
  },
  dragArea: {
    height: 40,
  },
  compactActions: {
    alignSelf: "center",
    marginTop: 0,
  },
  compactMenuButton: {
    width: 40,
    height: 40,
  },
};
