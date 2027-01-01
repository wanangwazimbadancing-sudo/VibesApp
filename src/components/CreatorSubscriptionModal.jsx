import { Ionicons } from "@expo/vector-icons";
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { SvgUri } from "react-native-svg";
import gogglesGifts from "../data/gogglesGifts";

const cardThemes = {
  pink: {
    backgroundColor: "#f8b8db",
    priceBackgroundColor: "#fbd2e7",
    priceColor: "#b83275",
  },
  mint: {
    backgroundColor: "#adebd7",
    priceBackgroundColor: "#c8f5e7",
    priceColor: "#147962",
  },
  gold: {
    backgroundColor: "#f4d393",
    priceBackgroundColor: "#ffe8b5",
    priceColor: "#66502c",
  },
  slate: {
    backgroundColor: "#b8bac4",
    priceBackgroundColor: "#d0d1d8",
    priceColor: "#434a5d",
  },
};

export default function CreatorSubscriptionModal({ visible, onClose }) {
  const { height, width } = useWindowDimensions();
  const modalWidth = Math.min(width - 24, 700);
  const twoColumns = width >= 600;
  const cardWidth = twoColumns
    ? (modalWidth - 48) / 2
    : Math.min(modalWidth * 0.62, 260);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close Vibes Goggles"
          onPress={onClose}
          style={StyleSheet.absoluteFill}
        />
        <View
          accessibilityViewIsModal
          accessibilityLabel="Buy Vibes Goggles"
          style={[
            styles.dialog,
            { width: modalWidth, maxHeight: height * 0.92 },
          ]}
        >
          <View style={styles.header}>
            <Text style={styles.title}>Buy Vibes Goggles</Text>
            <View style={styles.headerActions}>
              <Ionicons name="glasses-outline" size={28} color="#111111" />
              <Text
                accessibilityLabel="0 Vibes Goggles"
                style={styles.gogglesCount}
              >
                0
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close Vibes Goggles"
                onPress={onClose}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={20} color="#71717a" />
              </Pressable>
            </View>
          </View>
          <ScrollView
            contentContainerStyle={[
              styles.gogglesGrid,
              twoColumns && styles.gogglesGridTwoColumns,
            ]}
            showsVerticalScrollIndicator={false}
          >
            {gogglesGifts.map((goggles) => {
              const theme = cardThemes[goggles.color];
              const imageUri = Image.resolveAssetSource(goggles.image)?.uri;

              return (
                <View
                  key={goggles.name}
                  accessibilityLabel={`${goggles.name} Vibes Goggles, K ${goggles.price}, save ${goggles.saving}%, ${goggles.quantity} goggles`}
                  style={[
                    styles.gogglesCard,
                    {
                      width: cardWidth,
                      backgroundColor: theme.backgroundColor,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.price,
                      {
                        backgroundColor: theme.priceBackgroundColor,
                        color: theme.priceColor,
                      },
                    ]}
                  >
                    K {goggles.price}
                  </Text>
                  <Text style={styles.saving}>save {goggles.saving}%</Text>
                  {imageUri ? (
                    <SvgUri
                      uri={imageUri}
                      width={100}
                      height={100}
                      style={styles.gogglesImage}
                    />
                  ) : null}
                  <Text style={styles.quantity}>
                    {goggles.quantity} goggles
                  </Text>
                </View>
              );
            })}
          </ScrollView>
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
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  dialog: {
    paddingHorizontal: 10,
    paddingTop: 20,
    paddingBottom: 24,
    overflow: "hidden",
    borderRadius: 16,
    backgroundColor: "#ffffff",
    elevation: 12,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 6,
  },
  title: {
    color: "#111111",
    fontSize: 17,
    fontWeight: "600",
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  gogglesCount: {
    color: "#111111",
    fontSize: 20,
    fontWeight: "600",
  },
  closeButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 2,
    borderRadius: 18,
  },
  gogglesGrid: {
    alignItems: "center",
    gap: 10,
    paddingTop: 20,
    paddingBottom: 8,
  },
  gogglesGridTwoColumns: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    columnGap: 12,
  },
  gogglesCard: {
    aspectRatio: 1,
    alignItems: "center",
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 18,
    borderRadius: 26,
  },
  price: {
    alignSelf: "flex-start",
    paddingHorizontal: 7,
    paddingVertical: 5,
    borderRadius: 14,
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 16,
  },
  saving: {
    position: "absolute",
    top: 14,
    right: -24,
    zIndex: 1,
    paddingHorizontal: 10,
    paddingVertical: 7,
    backgroundColor: "#f43f5e",
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "600",
    lineHeight: 16,
  },
  gogglesImage: {
    position: "absolute",
    top: "50%",
    left: "50%",
    marginLeft: -50,
    marginTop: -50,
  },
  quantity: {
    position: "absolute",
    right: 0,
    bottom: 18,
    left: 0,
    color: "#111111",
    fontSize: 14,
    fontWeight: "700",
    textAlign: "center",
  },
});
