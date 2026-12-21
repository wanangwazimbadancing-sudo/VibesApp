import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import {
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function AuthScreen({
  mode,
  initialEmail,
  onModeChange,
  onContinueAsGuest,
  onForgotPassword,
  styles,
}) {
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const isSignUp = mode === "signup";

  const changeMode = (nextMode) => {
    setStatusMessage("");
    onModeChange(nextMode);
  };

  const submitAuth = () => {
    if (!email.trim() || !password) {
      setStatusMessage("Enter your email and password to continue.");
      return;
    }

    if (isSignUp && password !== confirmPassword) {
      setStatusMessage("Your passwords do not match.");
      return;
    }

    setStatusMessage("Authentication is not connected yet.");
  };

  const renderPasswordField = (
    label,
    value,
    onChangeText,
    isVisible,
    onToggleVisibility,
  ) => (
    <View style={styles.authField}>
      <Text style={styles.authFieldLabel}>{label}</Text>
      <View style={styles.authInputWrap}>
        <Ionicons
          name="lock-closed-outline"
          size={17}
          color="#666666"
          style={styles.authInputIcon}
        />
        <TextInput
          accessibilityLabel={label}
          value={value}
          onChangeText={onChangeText}
          placeholder="Enter your password"
          placeholderTextColor="#8a8a8a"
          secureTextEntry={!isVisible}
          autoCapitalize="none"
          style={styles.authInput}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isVisible ? "Hide password" : "Show password"}
          onPress={onToggleVisibility}
          style={styles.authVisibilityButton}
        >
          <Ionicons
            name={isVisible ? "eye-outline" : "eye-off-outline"}
            size={18}
            color="#666666"
          />
        </Pressable>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.authSafeArea} edges={["top", "bottom"]}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <ScrollView
        style={styles.authScroll}
        contentContainerStyle={styles.authContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isSignUp ? "Back to log in" : "Continue as guest"}
          onPress={() =>
            isSignUp ? changeMode("login") : onContinueAsGuest()
          }
          style={styles.authBackButton}
        >
          <Ionicons name="arrow-back" size={20} color="#444444" />
        </Pressable>

        <Text style={styles.authTitle}>
          {isSignUp ? "Create Account" : "Welcome Back"}
        </Text>
        <Text style={styles.authSubtitle}>
          {isSignUp
            ? "Create your account for daily updates"
            : "Sign in to continue to Vibes marketplace"}
        </Text>

        <View style={styles.authForm}>
          <View style={styles.authField}>
            <Text style={styles.authFieldLabel}>Email</Text>
            <View style={styles.authInputWrap}>
              <Ionicons
                name="mail-outline"
                size={17}
                color="#666666"
                style={styles.authInputIcon}
              />
              <TextInput
                accessibilityLabel="Email"
                value={email}
                onChangeText={setEmail}
                placeholder="Enter your email"
                placeholderTextColor="#8a8a8a"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                style={styles.authInput}
              />
            </View>
          </View>

          {renderPasswordField(
            "Password",
            password,
            setPassword,
            showPassword,
            () => setShowPassword((current) => !current),
          )}

          {isSignUp
            ? renderPasswordField(
                "Confirm Password",
                confirmPassword,
                setConfirmPassword,
                showConfirmPassword,
                () => setShowConfirmPassword((current) => !current),
              )
            : null}
        </View>

        {!isSignUp ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => onForgotPassword(email)}
            style={styles.authForgotButton}
          >
            <Text style={styles.authForgotText}>Forgot Password?</Text>
          </Pressable>
        ) : null}

        <Pressable
          accessibilityRole="button"
          onPress={submitAuth}
          style={styles.authPrimaryButton}
        >
          <Text style={styles.authPrimaryButtonText}>
            {isSignUp ? "Create Account" : "Log In"}
          </Text>
        </Pressable>

        {statusMessage ? (
          <Text accessibilityRole="alert" style={styles.authStatusMessage}>
            {statusMessage}
          </Text>
        ) : null}

        <View style={styles.authDivider}>
          <View style={styles.authDividerLine} />
          <Text style={styles.authDividerText}>Or</Text>
          <View style={styles.authDividerLine} />
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => setStatusMessage("Google sign-in is not connected yet.")}
          style={styles.authSocialButton}
        >
          <Text style={styles.authGoogleMark}>G</Text>
          <Text style={styles.authSocialButtonText}>Sign in with Google</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => setStatusMessage("Apple sign-in is not connected yet.")}
          style={styles.authSocialButton}
        >
          <Ionicons name="logo-apple" size={18} color="#111111" />
          <Text style={styles.authSocialButtonText}>Sign in with Apple</Text>
        </Pressable>

        <View style={styles.authFooter}>
          <Text style={styles.authFooterText}>
            {isSignUp
              ? "Already have an account? "
              : "Don't have an account? "}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => changeMode(isSignUp ? "login" : "signup")}
          >
            <Text style={styles.authFooterLink}>
              {isSignUp ? "Log in" : "Sign up"}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
