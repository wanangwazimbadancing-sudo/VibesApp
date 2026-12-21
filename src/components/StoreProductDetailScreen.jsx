import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import {
  Animated,
  BackHandler,
  Image,
  PanResponder,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function StoreProductDetailScreen({
  product,
  isFavorite,
  onClose,
  onToggleFavorite,
  styles,
}) {
  const [isAddedToBag, setIsAddedToBag] = useState(false);
  const [isDetailsVisible, setIsDetailsVisible] = useState(true);
  const sheetTranslateY = useRef(new Animated.Value(320)).current;

  useEffect(() => {
    if (!isDetailsVisible) return undefined;

    const animation = Animated.spring(sheetTranslateY, {
      toValue: 0,
      damping: 24,
      stiffness: 180,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [isDetailsVisible, sheetTranslateY]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        onClose();
        return true;
      },
    );

    return () => subscription.remove();
  }, [onClose]);

  const hideDetails = () => {
    Animated.timing(sheetTranslateY, {
      toValue: 400,
      duration: 180,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) setIsDetailsVisible(false);
    });
  };

  const showDetails = () => {
    sheetTranslateY.setValue(320);
    setIsDetailsVisible(true);
  };

  const sheetPanResponder = useMemo(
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
            hideDetails();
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
    [hideDetails, sheetTranslateY],
  );

  return (
    <SafeAreaView style={styles.productDetailScreen} edges={["top", "bottom"]}>
      <StatusBar barStyle="dark-content" backgroundColor="#fcebed" />
      <View style={styles.productDetailHero}>
        <View style={styles.productDetailImageFrame} pointerEvents="none">
          <Image
            source={product.image}
            style={StyleSheet.absoluteFill}
            resizeMode="contain"
          />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to store"
          onPress={onClose}
          style={styles.productDetailBackButton}
        >
          <Ionicons name="close" size={22} color="#ffffff" />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            isDetailsVisible ? "Hide product details" : "Show product details"
          }
          accessibilityState={{ expanded: isDetailsVisible }}
          onPress={isDetailsVisible ? hideDetails : showDetails}
          style={styles.productDetailToggleButton}
        >
          <Ionicons
            name={isDetailsVisible ? "chevron-down" : "chevron-up"}
            size={21}
            color="#ffffff"
          />
        </Pressable>
      </View>
      {isDetailsVisible ? (
        <Animated.View
          style={[
            styles.productDetailPanel,
            { transform: [{ translateY: sheetTranslateY }] },
          ]}
          {...sheetPanResponder.panHandlers}
        >
          <View style={styles.productDetailHandle} />
          <View style={styles.productDetailCopy}>
            <View style={styles.productDetailCategoryRow}>
              <Text style={styles.productDetailCategory}>
                {product.category}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  isFavorite
                    ? `Remove ${product.title} from favorites`
                    : `Add ${product.title} to favorites`
                }
                accessibilityState={{ selected: isFavorite }}
                onPress={onToggleFavorite}
                style={styles.productDetailFavoriteButton}
              >
                <Ionicons
                  name={isFavorite ? "heart" : "heart-outline"}
                  size={21}
                  color={isFavorite ? "#e11d48" : "#18181b"}
                />
              </Pressable>
            </View>
            <Text style={styles.productDetailTitle}>{product.title}</Text>
            <Text style={styles.productDetailDescription}>
              A curated pick from our {product.category.toLowerCase()}{" "}
              collection, selected to elevate your everyday style.
            </Text>
            <View style={styles.productDetailPriceRow}>
              <Text style={styles.productDetailPriceLabel}>Price</Text>
              <Text style={styles.productDetailPrice}>
                ${product.price.toFixed(2)}
              </Text>
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: isAddedToBag }}
            onPress={() => setIsAddedToBag(true)}
            style={styles.productDetailAddButton}
          >
            <Text style={styles.productDetailAddButtonText}>
              {isAddedToBag ? "Added to Cart" : "Add to Cart"}
            </Text>
          </Pressable>
        </Animated.View>
      ) : null}
    </SafeAreaView>
  );
}
