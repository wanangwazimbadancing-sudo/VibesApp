import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import {
  Alert,
  Animated,
  BackHandler,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import {
  BRAND_COLOR,
  createActions,
  deliveryOptions,
  liveAgeLimits,
  liveCategories,
} from "../data";

export default function CreateActionSheet({ onClose, insets, styles }) {
  const { height: windowHeight } = useWindowDimensions();
  const [activeAction, setActiveAction] = useState(null);
  const [form, setForm] = useState({
    productName: "",
    price: "",
    affiliateLink: "",
    liveName: "",
    liveProduct: "",
    liveRules: "",
    ageLimit: "",
    views: "",
    totalCost: "",
  });
  const [liveCategory, setLiveCategory] = useState("");
  const [deliveryMethods, setDeliveryMethods] = useState([]);
  const [acceptedLiveRules, setAcceptedLiveRules] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const sheetTranslateY = useRef(new Animated.Value(520)).current;

  const closeSheet = useCallback(() => {
    Animated.timing(sheetTranslateY, {
      toValue: 520,
      duration: 200,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) onClose();
    });
  }, [onClose, sheetTranslateY]);

  useEffect(() => {
    const animation = Animated.spring(sheetTranslateY, {
      toValue: 0,
      damping: 24,
      stiffness: 180,
      useNativeDriver: true,
    });
    animation.start();

    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        if (isCameraOpen) {
          setIsCameraOpen(false);
          return true;
        }
        closeSheet();
        return true;
      },
    );

    return () => {
      animation.stop();
      subscription.remove();
    };
  }, [closeSheet, isCameraOpen, sheetTranslateY]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_event, gestureState) =>
          gestureState.dy > 6 &&
          Math.abs(gestureState.dy) > Math.abs(gestureState.dx),
        onPanResponderMove: (_event, gestureState) => {
          sheetTranslateY.setValue(Math.max(0, gestureState.dy));
        },
        onPanResponderRelease: (_event, gestureState) => {
          if (gestureState.dy > 120 || gestureState.vy > 1.1) {
            closeSheet();
            return;
          }

          Animated.spring(sheetTranslateY, {
            toValue: 0,
            damping: 24,
            stiffness: 180,
            useNativeDriver: true,
          }).start();
        },
      }),
    [closeSheet, sheetTranslateY],
  );

  const updateForm = (field, value) =>
    setForm((current) => ({ ...current, [field]: value }));

  const toggleDeliveryMethod = (method) => {
    setDeliveryMethods((current) =>
      current.includes(method)
        ? current.filter((item) => item !== method)
        : [...current, method],
    );
  };

  const openLiveCamera = async () => {
    const permission = cameraPermission?.granted
      ? cameraPermission
      : await requestCameraPermission();

    if (permission.granted) {
      setIsCameraOpen(true);
      return;
    }

    Alert.alert(
      "Camera access needed",
      "Allow camera access to open the live camera.",
    );
  };

  const canGoLive =
    form.liveName.trim().length > 0 &&
    liveCategory.length > 0 &&
    form.liveRules.trim().length > 0 &&
    form.ageLimit.length > 0 &&
    acceptedLiveRules;

  const renderField = (label, field, placeholder, options = {}) => (
    <View style={styles.createField}>
      <Text style={styles.createFieldLabel}>
        {label}
        {options.optional ? (
          <Text style={styles.createOptionalLabel}> (optional)</Text>
        ) : null}
      </Text>
      <TextInput
        accessibilityLabel={label}
        value={form[field]}
        onChangeText={(value) => updateForm(field, value)}
        placeholder={placeholder}
        placeholderTextColor="#a1a1aa"
        style={[
          styles.createInput,
          options.multiline && styles.createMultilineInput,
        ]}
        keyboardType={options.keyboardType}
        autoCapitalize={options.autoCapitalize || "sentences"}
        multiline={options.multiline}
      />
    </View>
  );

  const renderActionForm = () => {
    if (activeAction === "product") {
      return (
        <>
          {renderField("Product name", "productName", "Name your product")}
          {renderField("Product price", "price", "0.00", {
            keyboardType: "decimal-pad",
          })}
          <View style={styles.createField}>
            <Text style={styles.createFieldLabel}>Delivery methods</Text>
            <View style={styles.createChipList}>
              {deliveryOptions.map((method) => {
                const isSelected = deliveryMethods.includes(method);
                return (
                  <Pressable
                    key={method}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => toggleDeliveryMethod(method)}
                    style={[
                      styles.createChip,
                      isSelected && styles.createChipSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.createChipText,
                        isSelected && styles.createChipTextSelected,
                      ]}
                    >
                      {method}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
          {renderField(
            "Affiliate link",
            "affiliateLink",
            "Paste an affiliate URL",
            { optional: true, autoCapitalize: "none" },
          )}
        </>
      );
    }

    if (activeAction === "live") {
      return (
        <>
          {renderField("Live name", "liveName", "Give your live a title")}
          <View style={styles.createField}>
            <Text style={styles.createFieldLabel}>Live category</Text>
            <View style={styles.createChipList}>
              {liveCategories.map((category) => {
                const isSelected = liveCategory === category;
                return (
                  <Pressable
                    key={category}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => setLiveCategory(category)}
                    style={[
                      styles.createChip,
                      isSelected && styles.createChipSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.createChipText,
                        isSelected && styles.createChipTextSelected,
                      ]}
                    >
                      {category}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
          {renderField(
            "Product to sell",
            "liveProduct",
            "Choose or name a product",
            { optional: true },
          )}
          <View style={styles.createField}>
            <Text style={styles.createFieldLabel}>Age limit</Text>
            <View style={styles.createChipList}>
              {liveAgeLimits.map((ageLimit) => {
                const isSelected = form.ageLimit === ageLimit;
                return (
                  <Pressable
                    key={ageLimit}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => updateForm("ageLimit", ageLimit)}
                    style={[
                      styles.createChip,
                      isSelected && styles.createChipSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.createChipText,
                        isSelected && styles.createChipTextSelected,
                      ]}
                    >
                      {ageLimit}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
          {renderField(
            "Custom live rules",
            "liveRules",
            "Add rules viewers should follow",
            { multiline: true },
          )}
          <View style={styles.createField}>
            <Text style={styles.createFieldLabel}>Live-selling rules</Text>
            <Text style={styles.createRulesText}>
              • Describe products accurately{"\n"}
              • Keep interactions respectful{"\n"}
              • Follow Vibes' community guidelines
            </Text>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: acceptedLiveRules }}
              onPress={() => setAcceptedLiveRules((current) => !current)}
              style={styles.createRulesAgreement}
            >
              <Ionicons
                name={acceptedLiveRules ? "checkbox" : "square-outline"}
                size={20}
                color={acceptedLiveRules ? BRAND_COLOR : "#71717a"}
              />
              <Text style={styles.createRulesAgreementText}>
                I agree to the live-selling rules
              </Text>
            </Pressable>
          </View>
          {canGoLive ? (
            <Pressable
              accessibilityRole="button"
              onPress={openLiveCamera}
              style={styles.createSubmitButton}
            >
              <Text style={styles.createSubmitButtonText}>Go Live</Text>
            </Pressable>
          ) : null}
        </>
      );
    }

    return (
      <>
        {renderField("Product name", "productName", "Product to advertise")}
        {renderField("Number of views", "views", "e.g. 5,000", {
          keyboardType: "number-pad",
        })}
        {renderField("Total cost", "totalCost", "0.00", {
          keyboardType: "decimal-pad",
        })}
      </>
    );
  };

  const currentAction = createActions.find(
    (action) => action.id === activeAction,
  );
  const sheetHeight = activeAction
    ? Math.min(windowHeight * 0.82, 660)
    : 360;

  return (
    <View style={styles.createSheetOverlay}>
      {isCameraOpen ? (
        <View style={styles.liveCameraScreen}>
          <CameraView style={StyleSheet.absoluteFill} facing="back" />
          <View
            style={[
              styles.liveCameraHeader,
              { paddingTop: insets.top + 12 },
            ]}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Return to Go Live form"
              onPress={() => setIsCameraOpen(false)}
              style={styles.liveCameraCloseButton}
            >
              <Ionicons name="chevron-back" size={22} color="#ffffff" />
            </Pressable>
            <Text style={styles.liveCameraTitle}>Live camera</Text>
            <View style={styles.liveCameraHeaderSpacer} />
          </View>
        </View>
      ) : (
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close create menu"
            onPress={closeSheet}
            style={[StyleSheet.absoluteFill, styles.createSheetBackdrop]}
          />
          <Animated.View
            style={[
              styles.createSheet,
              {
                height: sheetHeight,
                paddingBottom: Math.max(insets.bottom, 18),
                transform: [{ translateY: sheetTranslateY }],
              },
            ]}
            {...panResponder.panHandlers}
          >
            <View style={styles.createSheetDragArea}>
              <View style={styles.createSheetHandle} />
            </View>
            <View style={styles.createSheetHeader}>
              {currentAction ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Back to create options"
                  onPress={() => setActiveAction(null)}
                  style={styles.createSheetHeaderButton}
                >
                  <Ionicons name="chevron-back" size={21} color="#18181b" />
                </Pressable>
              ) : (
                <View style={styles.createSheetHeaderButton} />
              )}
              <View style={styles.createSheetHeaderCopy}>
                <Text style={styles.createSheetTitle}>
                  {currentAction ? currentAction.title : "Create"}
                </Text>
                <Text style={styles.createSheetSubtitle}>
                  {currentAction
                    ? currentAction.description
                    : "What would you like to do?"}
                </Text>
              </View>
            </View>
            <ScrollView
              style={styles.createSheetScroll}
              contentContainerStyle={styles.createSheetContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {currentAction ? (
                renderActionForm()
              ) : (
                <View style={styles.createActionList}>
                  {createActions.map((action) => (
                    <Pressable
                      key={action.id}
                      accessibilityRole="button"
                      onPress={() => setActiveAction(action.id)}
                      style={styles.createActionRow}
                    >
                      <View style={styles.createActionIcon}>
                        <Ionicons
                          name={action.icon}
                          size={22}
                          color={BRAND_COLOR}
                        />
                      </View>
                      <View style={styles.createActionCopy}>
                        <Text style={styles.createActionTitle}>
                          {action.title}
                        </Text>
                        <Text style={styles.createActionDescription}>
                          {action.description}
                        </Text>
                      </View>
                      <Ionicons
                        name="chevron-forward"
                        size={18}
                        color="#a1a1aa"
                      />
                    </Pressable>
                  ))}
                </View>
              )}
            </ScrollView>
          </Animated.View>
        </>
      )}
    </View>
  );
}
