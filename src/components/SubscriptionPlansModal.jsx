import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import {
  Animated,
  Modal,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { subscriptionPlans } from "../data";

export default function SubscriptionPlansModal({
  visible,
  onClose,
  subscriptionAmount,
  onConfirm,
  styles,
}) {
  const [selectedSubscriptionPlan, setSelectedSubscriptionPlan] =
    useState(subscriptionPlans[1].id);
  const [billingCycle, setBillingCycle] = useState("Annual");
  const subscriptionSheetTranslateY = useRef(new Animated.Value(420)).current;

  const closeSubscriptionDialog = useCallback(() => {
    Animated.timing(subscriptionSheetTranslateY, {
      toValue: 420,
      duration: 180,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) onClose();
    });
  }, [onClose, subscriptionSheetTranslateY]);

  useEffect(() => {
    if (!visible) return undefined;

    subscriptionSheetTranslateY.setValue(420);
    const animation = Animated.spring(subscriptionSheetTranslateY, {
      toValue: 0,
      damping: 24,
      stiffness: 180,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [subscriptionSheetTranslateY, visible]);

  useEffect(() => {
    if (!visible || subscriptionAmount === null) return;

    const subscribedPlan = subscriptionPlans.find(
      (plan) => plan.monthlyPrice === subscriptionAmount,
    );
    if (subscribedPlan) setSelectedSubscriptionPlan(subscribedPlan.id);
  }, [subscriptionAmount, visible]);

  const subscriptionPanResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponderCapture: (_event, gestureState) =>
          gestureState.dy > 6 &&
          Math.abs(gestureState.dy) > Math.abs(gestureState.dx),
        onMoveShouldSetPanResponder: (_event, gestureState) =>
          gestureState.dy > 6 &&
          Math.abs(gestureState.dy) > Math.abs(gestureState.dx),
        onPanResponderMove: (_event, gestureState) => {
          subscriptionSheetTranslateY.setValue(Math.max(0, gestureState.dy));
        },
        onPanResponderRelease: (_event, gestureState) => {
          if (gestureState.dy > 120 || gestureState.vy > 1.1) {
            closeSubscriptionDialog();
            return;
          }

          Animated.spring(subscriptionSheetTranslateY, {
            toValue: 0,
            damping: 24,
            stiffness: 180,
            useNativeDriver: true,
          }).start();
        },
        onPanResponderTerminationRequest: () => false,
        onPanResponderTerminate: () => {
          Animated.spring(subscriptionSheetTranslateY, {
            toValue: 0,
            damping: 24,
            stiffness: 180,
            useNativeDriver: true,
          }).start();
        },
      }),
    [closeSubscriptionDialog, subscriptionSheetTranslateY],
  );

  const confirmSubscription = () => {
    const plan = subscriptionPlans.find(
      (item) => item.id === selectedSubscriptionPlan,
    );
    if (!plan) return;

    onConfirm(plan.monthlyPrice);
    closeSubscriptionDialog();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={closeSubscriptionDialog}
    >
      <View style={styles.subscriptionModalOverlay}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close subscription dialog"
          onPress={closeSubscriptionDialog}
          style={StyleSheet.absoluteFill}
        />
        <Animated.View
          style={[
            styles.subscriptionDialog,
            {
              transform: [{ translateY: subscriptionSheetTranslateY }],
            },
          ]}
          {...subscriptionPanResponder.panHandlers}
        >
          <View style={styles.subscriptionDialogHeader}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close subscription plans"
              onPress={closeSubscriptionDialog}
              style={styles.subscriptionBackButton}
            >
              <Ionicons name="arrow-back" size={20} color="#18181b" />
            </Pressable>
            <View style={styles.subscriptionBillingToggle}>
              {["Annual", "Monthly"].map((cycle) => (
                <Pressable
                  key={cycle}
                  accessibilityRole="button"
                  accessibilityState={{ selected: billingCycle === cycle }}
                  onPress={() => setBillingCycle(cycle)}
                  style={[
                    styles.subscriptionBillingOption,
                    billingCycle === cycle &&
                      styles.subscriptionBillingOptionSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.subscriptionBillingText,
                      billingCycle === cycle &&
                        styles.subscriptionBillingTextSelected,
                    ]}
                  >
                    {cycle}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
          <Text style={styles.subscriptionDialogTitle}>Pricing</Text>

          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.subscriptionPlanList}
          >
            {subscriptionPlans.map((plan) => {
              const isSelected = selectedSubscriptionPlan === plan.id;
              const price =
                billingCycle === "Annual"
                  ? plan.annualPrice
                  : plan.monthlyPrice;
              return (
                <Pressable
                  key={plan.id}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: isSelected }}
                  onPress={() => setSelectedSubscriptionPlan(plan.id)}
                  style={[
                    styles.subscriptionPlanCard,
                    isSelected && styles.subscriptionPlanCardSelected,
                    isSelected &&
                      plan.id === "talent" &&
                      styles.subscriptionPlanCardDark,
                  ]}
                >
                  {plan.badge ? (
                    <View style={styles.subscriptionPlanBadge}>
                      <Text style={styles.subscriptionPlanBadgeText}>
                        {plan.badge}
                      </Text>
                    </View>
                  ) : null}
                  {plan.popular ? (
                    <View style={styles.subscriptionPopularBadge}>
                      <Text style={styles.subscriptionPopularText}>Popular</Text>
                    </View>
                  ) : null}
                  <Text
                    style={[
                      styles.subscriptionPlanName,
                      isSelected &&
                        plan.id === "talent" &&
                        styles.subscriptionTextLight,
                    ]}
                  >
                    {plan.name}
                  </Text>
                  <View style={styles.subscriptionPriceRow}>
                    <Text
                      style={[
                        styles.subscriptionPrice,
                        isSelected &&
                          plan.id === "talent" &&
                          styles.subscriptionTextLight,
                      ]}
                    >
                      ${price}
                    </Text>
                    <Text
                      style={[
                        styles.subscriptionPriceMeta,
                        isSelected &&
                          plan.id === "talent" &&
                          styles.subscriptionTextLight,
                      ]}
                    >
                      / month (USD){"\n"}
                      {billingCycle === "Annual"
                        ? `$${plan.monthlyPrice * 12} billed yearly`
                        : "$0 billed monthly"}
                    </Text>
                  </View>
                  {plan.description ? (
                    <Text
                      style={[
                        styles.subscriptionPlanDescription,
                        isSelected &&
                          plan.id === "talent" &&
                          styles.subscriptionTextLight,
                      ]}
                    >
                      {plan.description}
                    </Text>
                  ) : null}
                  <View style={styles.subscriptionFeatureList}>
                    {plan.features.map((feature) => (
                      <View key={feature} style={styles.subscriptionFeature}>
                        <Ionicons
                          name="checkmark-circle"
                          size={18}
                          color="#b5d52a"
                        />
                        <Text
                          style={[
                            styles.subscriptionFeatureText,
                            isSelected &&
                              plan.id === "talent" &&
                              styles.subscriptionTextLight,
                          ]}
                        >
                          {feature}
                        </Text>
                      </View>
                    ))}
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    onPress={confirmSubscription}
                    style={styles.subscriptionConfirmButton}
                  >
                    <Text style={styles.subscriptionConfirmButtonText}>
                      {subscriptionAmount !== null
                        ? "Update plan"
                        : "Start 7-days Free Trial"}
                    </Text>
                  </Pressable>
                </Pressable>
              );
            })}
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}
