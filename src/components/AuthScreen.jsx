import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import {ActivityIndicator,Pressable,ScrollView,StatusBar,Text,TextInput,View,} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { signIn, signUp, signInWithGoogle } from "../lib/auth";


export default function AuthScreen({
  mode,
  initialEmail,
  onModeChange,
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
  const [loading, setLoading] = useState(false);

  const changeMode = (nextMode) => {
    setStatusMessage("");
    onModeChange(nextMode);
  };

const submitAuth = async () => {
  if (!email.trim() || !password) {
    setStatusMessage("Enter your email and password to continue.");
    return;
  }

  if (isSignUp && password !== confirmPassword) {
    setStatusMessage("Your passwords do not match.");
    return;
  }

  setLoading(true);
  setStatusMessage("");

  try {
    if (isSignUp) {
      const data = await signUp(email.trim(), password);
      if (!data.session) {
        setStatusMessage("Check your email to confirm your account.");
      }
    } else {
      await signIn(email.trim(), password);
    }
  } catch (err) {
    setStatusMessage(err.message);
  } finally {
    setLoading(false);
  }
};



const handleGoogleSignIn = async () => {
  setLoading(true);
  setStatusMessage("");
  try {
    await signInWithGoogle();
  } catch (err) {
    if (err?.code !== "SIGN_IN_CANCELLED") {
      setStatusMessage(err.message || "Google sign-in failed.");
    }
  } finally {
    setLoading(false);
  }
};

  const renderPasswordField = (label,value,onChangeText,isVisible,onToggleVisibility,) => (
    <View style={styles.authField}>
      <Text style={styles.authFieldLabel}>{label}</Text>
      <View style={styles.authInputWrap}>
        <Ionicons
          name="lock-closed-outline"
          size={17}
          color="#a1a1aa"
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
            color="#a1a1aa"
          />
        </Pressable>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.authSafeArea} edges={["bottom"]}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      <ScrollView
        style={styles.authScroll}
        contentContainerStyle={styles.authContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.authHeader}>
          <Text style={[styles.authTitle, styles.authHeaderTitle]}>
            {isSignUp ? "Create Account" : "Welcome Back"}
          </Text>
          <View style={styles.authModeSwitch}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Log in"
              accessibilityState={{ selected: !isSignUp }}
              onPress={() => changeMode("login")}
              style={[
                styles.authModeButton,
                !isSignUp && styles.authModeButtonSelected,
              ]}
            >
              <Text
                style={[
                  styles.authModeButtonText,
                  !isSignUp && styles.authModeButtonTextSelected,
                ]}
              >
                Login
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Sign up"
              accessibilityState={{ selected: isSignUp }}
              onPress={() => changeMode("signup")}
              style={[
                styles.authModeButton,
                isSignUp && styles.authModeButtonSelected,
              ]}
            >
              <Text
                style={[
                  styles.authModeButtonText,
                  isSignUp && styles.authModeButtonTextSelected,
                ]}
              >
                Sign up
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.authForm}>
          <View style={styles.authField}>
            <Text style={styles.authFieldLabel}>Email</Text>
            <View style={styles.authInputWrap}>
              <Ionicons
                name="mail-outline"
                size={17}
                color="#a1a1aa"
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
          accessibilityState={{ busy: loading, disabled: loading }}
          onPress={submitAuth}
          disabled={loading}
          style={[styles.authPrimaryButton, { flexDirection: "row", gap: 8 }]}
        >
          {loading ? (
            <ActivityIndicator
              accessibilityLabel="Processing authentication"
              size="small"
              color="#000000"
            />
          ) : null}
          <Text style={styles.authPrimaryButtonText}>
            {loading
              ? "Processing..."
              : isSignUp
                ? "Create Account"
                : "Log In"}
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
          onPress={handleGoogleSignIn}
          disabled={loading}
          style={styles.authSocialButton}
        >
          <Ionicons name="logo-google" size={24} color="#ffffff" />
          <Text style={styles.authSocialButtonText}>Sign in with Google</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
