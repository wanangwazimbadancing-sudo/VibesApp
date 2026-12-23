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

export default function PasswordResetScreen({
  initialEmail,
  onBackToLogin,
  styles,
}) {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState(initialEmail);
  const [verificationCode, setVerificationCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  const continueReset = () => {
    if (step === 1) {
      if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
        setStatusMessage("Enter a valid email address.");
        return;
      }

      setStep(2);
      setStatusMessage(
        "Preview only: email delivery is not connected, so no code was sent.",
      );
      return;
    }

    if (step === 2) {
      if (!/^\d{6}$/.test(verificationCode)) {
        setStatusMessage("Enter the 6-digit verification code.");
        return;
      }

      setStep(3);
      setStatusMessage(
        "Preview only: code verification is not connected.",
      );
      return;
    }

    if (!newPassword) {
      setStatusMessage("Enter a new password.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setStatusMessage("Your passwords do not match.");
      return;
    }

    setStatusMessage("Password reset is not connected yet.");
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
          color="#a1a1aa"
          style={styles.authInputIcon}
        />
        <TextInput
          accessibilityLabel={label}
          value={value}
          onChangeText={onChangeText}
          placeholder={label}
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
    <SafeAreaView style={styles.authSafeArea} edges={["top", "bottom"]}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      <ScrollView
        style={styles.authScroll}
        contentContainerStyle={styles.authContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            step === 1 ? "Back to log in" : "Go to previous reset step"
          }
          onPress={() => {
            if (step === 1) onBackToLogin();
            else {
              setStep((current) => current - 1);
              setStatusMessage("");
            }
          }}
          style={styles.authBackButton}
        >
          <Ionicons name="arrow-back" size={20} color="#d4d4d8" />
        </Pressable>
        <Text style={styles.authStepIndicator}>STEP {step} OF 3</Text>
        <Text style={styles.authTitle}>
          {step === 1
            ? "Forgot Password?"
            : step === 2
              ? "Check your email"
              : "Create new password"}
        </Text>
        <Text style={styles.authSubtitle}>
          {step === 1
            ? "Enter the email address linked to your account."
            : step === 2
              ? `Enter the 6-digit code for ${email}.`
              : "Choose a new password for your account."}
        </Text>

        <View style={styles.authForm}>
          {step === 1 ? (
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
          ) : null}
          {step === 2 ? (
            <View style={styles.authField}>
              <Text style={styles.authFieldLabel}>Verification code</Text>
              <View style={styles.authInputWrap}>
                <TextInput
                  accessibilityLabel="6-digit verification code"
                  value={verificationCode}
                  onChangeText={setVerificationCode}
                  placeholder="Enter 6-digit code"
                  placeholderTextColor="#8a8a8a"
                  keyboardType="number-pad"
                  maxLength={6}
                  style={[styles.authInput, styles.authCodeInput]}
                />
              </View>
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  setStatusMessage("Code delivery is not connected yet.")
                }
                style={styles.authResendButton}
              >
                <Text style={styles.authForgotText}>Resend code</Text>
              </Pressable>
            </View>
          ) : null}
          {step === 3 ? (
            <>
              {renderPasswordField(
                "New password",
                newPassword,
                setNewPassword,
                showNewPassword,
                () => setShowNewPassword((current) => !current),
              )}
              {renderPasswordField(
                "Confirm new password",
                confirmPassword,
                setConfirmPassword,
                showConfirmPassword,
                () => setShowConfirmPassword((current) => !current),
              )}
            </>
          ) : null}
        </View>

        {statusMessage ? (
          <Text accessibilityRole="alert" style={styles.authStatusMessage}>
            {statusMessage}
          </Text>
        ) : null}

        <Pressable
          accessibilityRole="button"
          onPress={continueReset}
          style={styles.authPrimaryButton}
        >
          <Text style={styles.authPrimaryButtonText}>
            {step === 1
              ? "Send code"
              : step === 2
                ? "Verify code"
                : "Reset password"}
          </Text>
        </Pressable>

        <View style={styles.authFooter}>
          <Text style={styles.authFooterText}>Remembered your password? </Text>
          <Pressable
            accessibilityRole="button"
            onPress={onBackToLogin}
          >
            <Text style={styles.authFooterLink}>Log in</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
