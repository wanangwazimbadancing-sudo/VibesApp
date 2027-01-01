import { Modal, Pressable, StyleSheet, View, useWindowDimensions } from "react-native";
import PublicProfileScreen from "./PublicProfileScreen";

export default function PublicProfileModal({
  profileId,
  currentUserId,
  onClose,
  onMessage,
  onRequestLogin,
  onOpenProfile,
  onOpenProfileModal,
  onOpenPost,
  onOpenProduct,
}) {
  const { width, height } = useWindowDimensions();

  return (
    <Modal
      visible={Boolean(profileId)}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close profile preview"
          onPress={onClose}
          style={StyleSheet.absoluteFill}
        />
        <View
          style={[
            styles.dialog,
            {
              width: Math.min(width - 24, 960),
              height: Math.min(height - 48, 850),
            },
          ]}
        >
          <PublicProfileScreen
            profileId={profileId}
            currentUserId={currentUserId}
            onBack={onClose}
            onMessage={onMessage}
            onRequestLogin={onRequestLogin}
            onOpenProfile={onOpenProfile}
            onOpenProfileModal={onOpenProfileModal}
            onOpenPost={onOpenPost}
            onOpenProduct={onOpenProduct}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
  },
  dialog: {
    overflow: "hidden",
    borderRadius: 18,
    backgroundColor: "#000000",
  },
});
