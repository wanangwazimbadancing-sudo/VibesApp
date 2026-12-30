import { useEffect, useRef, useState } from "react";
import { Alert, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions, useMicrophonePermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";

const MB = 1024 * 1024;
const MAX_VIDEO_DURATION = 3 * 60 * 1000;
const MAX_RECORDING_SECONDS = 2 * 60 + 30;

export default function CameraCapture({ onCapture, onClose }) {
  const camera = useRef(null);
  const [permission, askCamera] = useCameraPermissions();
  const [mic, askMic] = useMicrophonePermissions();
  const [mode, setMode] = useState("video");
  const [facing, setFacing] = useState("back");
  const [flash, setFlash] = useState(false);
  const [recording, setRecording] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(MAX_RECORDING_SECONDS);
  const cameraKey = `mic-${mic?.granted ? "on" : "off"}`;
  const [readyKey, setReadyKey] = useState(null);

  useEffect(() => {
    if (!recording) return undefined;
    const interval = setInterval(() => {
      setRemainingSeconds((seconds) => Math.max(seconds - 1, 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [recording]);

  useEffect(() => {
    if (mic && !mic.granted && mic.canAskAgain) askMic();
  }, [mic?.granted, mic?.canAskAgain, askMic]);

  const formattedRecordingTime = `${Math.floor(remainingSeconds / 60)}:${String(remainingSeconds % 60).padStart(2, "0")}`;

  const openGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images", "videos"],
        allowsMultipleSelection: true,
        selectionLimit: 5,
        quality: 0.7,
      });
      if (result.canceled) return;
      const list = result.assets;
      const videos = list.filter((asset) => asset.type === "video");
      if (videos.length && list.length > 1) {
        return Alert.alert("Choose one video, or up to 5 photos.");
      }
      const maxSize = (videos.length ? 50 : 5) * MB;
      if (list.some((asset) => (asset.fileSize || 0) > maxSize)) {
        return Alert.alert("That file is too large.");
      }
      if (videos.some((asset) => (asset.duration || 0) > MAX_VIDEO_DURATION)) {
        return Alert.alert("Videos must be 3 minutes or less.");
      }
      onCapture(list);
    } catch (error) {
      Alert.alert("Unable to open gallery", error.message);
    }
  };

  const shoot = async () => {
    if (recording) return camera.current?.stopRecording();
    if (!camera.current) return;
    try {
      if (mode === "picture") {
        if (readyKey !== cameraKey) return Alert.alert("Camera is still starting. Try again.");
        const photo = await camera.current.takePictureAsync({ quality: 0.7 });
        if (photo?.uri) {
          onCapture([{ uri: photo.uri, type: "image", mimeType: "image/jpeg" }]);
        }
        return;
      }
      if (!mic?.granted) {
        const answer = await askMic();
        if (!answer.granted) {
          Alert.alert("Microphone needed", "Allow the microphone to record videos.", [
            { text: "Cancel", style: "cancel" },
            { text: "Open settings", onPress: () => Linking.openSettings() },
          ]);
        }
        return;
      }
      if (readyKey !== cameraKey) return Alert.alert("Camera is still starting. Try again.");
      setRemainingSeconds(MAX_RECORDING_SECONDS);
      setRecording(true);
      const clip = await camera.current.recordAsync({ maxDuration: MAX_RECORDING_SECONDS });
      if (clip?.uri) {
        const mimeType = clip.uri.endsWith(".mov") ? "video/quicktime" : "video/mp4";
        onCapture([{ uri: clip.uri, type: "video", mimeType }]);
      }
    } catch (error) {
      Alert.alert("Camera error", error.message);
    } finally {
      setRecording(false);
    }
  };

  const icon = (name, onPress, accessibilityLabel) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      disabled={recording}
      style={s.icon}
    >
      <Ionicons name={name} size={24} color="#fff" />
    </Pressable>
  );

  return (
    <SafeAreaView style={s.screen}>
      {permission?.granted ? (
        <CameraView
          key={cameraKey}
          ref={camera}
          style={StyleSheet.absoluteFill}
          mode={mode}
          facing={facing}
          flash={flash ? "on" : "off"}
          enableTorch={flash && mode === "video"}
          videoQuality="720p"
          onCameraReady={() => setReadyKey(cameraKey)}
          onMountError={(error) => Alert.alert("Camera failed", error.message)}
        />
      ) : (
        <Pressable
          accessibilityRole="button"
          onPress={askCamera}
          style={s.allow}
        >
          <Text style={s.text}>Allow camera</Text>
        </Pressable>
      )}
      <View style={s.row}>
        {icon("close", onClose, "Close camera")}
        {icon(flash ? "flash" : "flash-outline", () => setFlash((value) => !value), "Toggle flash")}
      </View>
      {recording && (
        <View
          style={[s.recordingTimer, remainingSeconds <= 10 && s.recordingTimerUrgent]}
          pointerEvents="none"
        >
          <Text style={s.recordingTimerText}>{formattedRecordingTime}</Text>
        </View>
      )}
      <View style={s.bottom}>
        <View style={s.tabs}>
          {[["Video", "video"], ["Photo", "picture"], ["Upload", "upload"]].map(([label, value]) => (
            <Pressable
              key={value}
              disabled={recording}
              style={[s.tab, mode === value && s.tabOn]}
              onPress={() => (value === "upload" ? openGallery() : setMode(value))}
            >
              <Text style={s.text}>{label}</Text>
            </Pressable>
          ))}
        </View>
        <View style={s.row}>
          {icon("camera-reverse-outline", () => setFacing((current) => current === "back" ? "front" : "back"), "Switch camera")}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={recording ? "Stop recording" : mode === "video" ? "Record video" : "Take photo"}
            onPress={shoot}
            style={[s.shutter, recording && s.recording]}
          />
          {icon("images-outline", openGallery, "Open gallery")}
        </View>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#000", justifyContent: "space-between" },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16 },
  recordingTimer: {
    position: "absolute",
    top: 44,
    alignSelf: "center",
    minWidth: 54,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 6,
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  recordingTimerUrgent: { backgroundColor: "#dc2626" },
  recordingTimerText: { color: "#fff", fontSize: 16, fontWeight: "700", fontVariant: ["tabular-nums"] },
  bottom: { paddingBottom: 12 },
  tabs: { flexDirection: "row", justifyContent: "center", gap: 12 },
  tab: { paddingVertical: 6, paddingHorizontal: 14, borderRadius: 20 },
  tabOn: { backgroundColor: "rgba(255,255,255,0.35)" },
  text: { color: "#fff", fontWeight: "600" },
  icon: { padding: 10, borderRadius: 12, backgroundColor: "rgba(0,0,0,0.45)" },
  shutter: { width: 70, height: 70, borderRadius: 35, backgroundColor: "#fff", borderWidth: 3, borderColor: "#fff" },
  recording: { backgroundColor: "#dc2626", borderColor: "#fff" },
  allow: { flex: 1, alignItems: "center", justifyContent: "center" },
});
