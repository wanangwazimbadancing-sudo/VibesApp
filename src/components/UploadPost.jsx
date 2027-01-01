import { useState } from "react";
import { Alert, Image, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useVideoPlayer, VideoView } from "expo-video";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/AuthContext";
import CameraCapture from "./CameraCapture";

const CATEGORIES = ["Fashion", "Electronics", "Beauty", "Food", "Gaming", "Home", "Other"];
const publicUrl = (path) => supabase.storage.from("videos").getPublicUrl(path).data.publicUrl;

const upload = (path, asset, token, onProgress) =>
  new Promise((resolve, reject) => {
    const type = asset.mimeType || (asset.type === "video" ? "video/mp4" : "image/jpeg");
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${process.env.EXPO_PUBLIC_SUPABASE_URL}/storage/v1/object/videos/${path}`);
    xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.setRequestHeader("apikey", process.env.EXPO_PUBLIC_SUPABASE_KEY);
    xhr.setRequestHeader("Content-Type", type);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () => (xhr.status < 300 ? resolve() : reject(new Error(xhr.responseText)));
    xhr.onerror = () => reject(new Error("Network error during upload."));
    xhr.send({ uri: asset.uri, type, name: "upload" });
  });

function Preview({ uri }) {
  const player = useVideoPlayer(uri);
  return <VideoView player={player} style={s.video} contentFit="contain" />;
}

export default function UploadPost({
  initialType = "post",
  onClose,
  onPostCreated,
}) {
  const { session } = useAuth();
  const [step, setStep] = useState(2);
  const [adding, setAdding] = useState(false);
  const [assets, setAssets] = useState([]);
  const [cover, setCover] = useState(null);
  const [type, setType] = useState(initialType);
  const [caption, setCaption] = useState("");
  const [category, setCategory] = useState("");
  const [ai, setAi] = useState(false);
  const [mention, setMention] = useState("");
  const [mentions, setMentions] = useState([]);
  const [product, setProduct] = useState({ title: "", price: "", stock: "" });
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");

  const isProduct = type === "product";
  const isVideo = assets[0]?.type === "video";

  const pickCover = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.7 });
    if (!result.canceled) setCover(result.assets[0]);
  };

  const addMention = async () => {
    const username = mention.trim().replace(/^@/, "").toLowerCase();
    if (!username) return;
    const { data } = await supabase.from("public_profiles")
      .select("id, username").eq("username", username).maybeSingle();
    if (!data) return setStatus("No user with that username.");
    setStatus("");
    setMentions((list) => (list.some((m) => m.id === data.id) ? list : [...list, data]));
    setMention("");
  };

  const nextFromDetails = () => {
    if (!category) return setStatus("Choose a category.");
    const price = Number(product.price);
    const stock = Number(product.stock);
    if (isProduct && (product.title.trim().length < 2 || !product.price || !(price >= 0) ||
        !product.stock || !Number.isInteger(stock) || stock < 0)) {
      return setStatus("Enter a product title, price and stock.");
    }
    setStatus("");
    setStep(3);
  };

  const submit = async () => {
    if (!session) return setStatus("Log in to post.");
    setBusy(true);
    setProgress(0);
    setStatus("");
    const userId = session.user.id;
    const paths = [];
    const newPath = () => `${userId}/${Date.now()}-${Math.random().toString(36).slice(2)}`;
    try {
      let storeId;
      if (isProduct) {
        const { data } = await supabase.from("stores").select("id").eq("owner_id", userId).maybeSingle();
        if (!data) throw new Error("Open your store first (you can do it on the website).");
        storeId = data.id;
      }
      const files = isVideo && cover ? [...assets, cover] : assets;
      for (let i = 0; i < files.length; i++) {
        const path = newPath();
        await upload(path, files[i], session.access_token, (part) =>
          setProgress(Math.round(((i + part) / files.length) * 100)));
        paths.push(path);
      }
      const urls = paths.map(publicUrl);
      const price = Number(product.price);
      const stock = Number(product.stock);
      const { data: post, error } = await supabase.from("videos").insert({
        owner_id: userId, caption: caption.trim() || null, category, ai_generated: ai,
        mentions: mentions.map((m) => m.id), media_type: isVideo ? "video" : "image",
        video_url: urls[0], storage_path: paths[0], image_urls: isVideo ? [] : urls,
        cover_url: isVideo && cover ? urls[urls.length - 1] : null,
      }).select("id").single();
      if (error) throw error;
      if (isProduct) {
        const { error: productError } = await supabase.from("products").insert({
          store_id: storeId, post_id: post.id, title: product.title.trim(), price, stock,
          category, description: caption.trim() || null,
          image_url: isVideo ? (cover ? urls[urls.length - 1] : null) : urls[0],
        });
        if (productError) {
          await supabase.from("videos").delete().eq("id", post.id);
          throw productError;
        }
      }
      await onPostCreated?.();
      onClose();
    } catch (error) {
      if (paths.length) await supabase.storage.from("videos").remove(paths);
      setStatus(error.message);
      setBusy(false);
    }
  };

  const chip = (label, active, onPress) => (
    <Pressable key={label} onPress={onPress} style={[s.chip, active && s.chipOn]}>
      <Text style={active ? s.white : s.dark}>{label}</Text>
    </Pressable>
  );
  const input = (props) => <TextInput placeholderTextColor="#888" style={s.input} {...props} />;

  if (!assets.length || adding) {
    return (
      <CameraCapture
        onClose={adding ? () => setAdding(false) : onClose}
        onCapture={(list) => {
          setStatus("");
          if (adding && list.some((asset) => asset.type === "video")) {
            return Alert.alert("Add photos only.");
          }
          setAssets(adding ? [...assets, ...list].slice(0, 5) : list);
          setAdding(false);
          setStep(2);
        }}
      />
    );
  }

  return (
    <SafeAreaView style={s.screen}>
      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        <View style={s.row}>
          <Text style={s.title}>Create a post</Text>
          <Pressable onPress={onClose} disabled={busy}><Text style={s.closeText}>Close</Text></Pressable>
        </View>
        <View style={s.steps}>
          {[1, 2, 3].map((n) => <View key={n} style={[s.step, step >= n && s.stepOn]}><Text style={step >= n ? s.white : s.dark}>{n}</Text></View>)}
        </View>
        <Text style={s.stepTitle}>{step === 2 ? "Step 2: add post details" : "Step 3: confirm and upload"}</Text>

        {step === 2 && (
          <>
            {isVideo ? <Preview key={assets[0].uri} uri={assets[0].uri} /> :
              <View style={s.wrap}>
                {assets.map((a) => <Image key={a.uri} source={{ uri: a.uri }} style={s.thumb} />)}
                {assets.length < 5 && (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Add another image"
                    onPress={() => setAdding(true)}
                    style={s.addImageButton}
                  >
                    <Ionicons name="image-outline" size={48} color="#cfcfcf" />
                    <Ionicons name="add" size={34} color="#444" style={s.addImagePlus} />
                  </Pressable>
                )}
              </View>}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Retake photo or video"
              onPress={() => { setAssets([]); setCover(null); }}
              style={[s.chip, s.retakeChip]}
            >
              <Ionicons name="refresh" size={22} color="#666" />
              <Text style={s.retakeText}>retake</Text>
            </Pressable>
            {isVideo && chip(cover ? "Change cover" : "Add cover (optional)", false, pickCover)}
            {isVideo && cover && <Image source={{ uri: cover.uri }} style={s.thumb} />}
            <View style={s.row}>
              <Text style={s.dark}>Product</Text>
              <Switch value={isProduct} onValueChange={(value) => setType(value ? "product" : "post")} />
            </View>
            {isProduct && <>
              {input({ placeholder: "Product title", value: product.title, onChangeText: (v) => setProduct((p) => ({ ...p, title: v })) })}
              {input({ placeholder: "Price (K)", keyboardType: "decimal-pad", value: product.price, onChangeText: (v) => setProduct((p) => ({ ...p, price: v })) })}
              {input({ placeholder: "Stock", keyboardType: "number-pad", value: product.stock, onChangeText: (v) => setProduct((p) => ({ ...p, stock: v })) })}
            </>}
            {input({ placeholder: "Write a caption", maxLength: 150, value: caption, onChangeText: setCaption })}
            <View style={s.wrap}>{CATEGORIES.map((c) => chip(c, category === c, () => setCategory(c)))}</View>
            <View style={s.row}><Text style={s.dark}>AI-generated content</Text><Switch value={ai} onValueChange={setAi} /></View>
            {input({ placeholder: "Mention a username, then press done", autoCapitalize: "none", value: mention,
              onChangeText: setMention, onSubmitEditing: addMention })}
            <View style={s.wrap}>{mentions.map((m) => chip(`@${m.username} ×`, false,
              () => setMentions((list) => list.filter((x) => x.id !== m.id))))}</View>
            {status ? <Text style={s.error}>{status}</Text> : null}
            <View style={[s.row, s.detailActions]}>
              <Pressable onPress={() => { setAssets([]); setCover(null); }} style={[s.secondary, s.detailActionButton]}><Text style={s.dark}>Back</Text></Pressable>
              <Pressable onPress={nextFromDetails} style={[s.button, s.detailActionButton]}><Text style={s.white}>Review</Text></Pressable>
            </View>
          </>
        )}

        {step === 3 && (
          <>
            {isVideo ? <Preview key={assets[0].uri} uri={assets[0].uri} /> :
              <View style={s.wrap}>{assets.map((a) => <Image key={a.uri} source={{ uri: a.uri }} style={s.thumb} />)}</View>}
            <Text style={s.confirmLabel}>Caption</Text><Text style={s.dark}>{caption || "No caption"}</Text>
            <Text style={s.confirmLabel}>Category</Text><Text style={s.dark}>{category}</Text>
            <Text style={s.confirmLabel}>Post type</Text><Text style={s.dark}>{isProduct ? "Product" : "Normal post"}</Text>
            {isProduct && <><Text style={s.confirmLabel}>Product</Text><Text style={s.dark}>{product.title} - K{product.price} - stock {product.stock}</Text></>}
            {busy && <><View style={s.track}><View style={[s.bar, { width: `${progress}%` }]} /></View>
              <Text style={s.dark}>{progress < 100 ? `Uploading ${progress}%` : "Finishing..."}</Text></>}
            {status ? <Text style={s.error}>{status}</Text> : null}
            <View style={s.row}>
              <Pressable onPress={() => setStep(2)} disabled={busy} style={s.secondary}><Text style={s.dark}>Back</Text></Pressable>
              <Pressable
                onPress={() => Alert.alert("Post this?", "", [
                  { text: "Cancel", style: "cancel" },
                  { text: "Post", onPress: submit },
                ])}
                disabled={busy}
                style={s.button}
              >
                <Text style={s.white}>{busy ? "Uploading..." : "Post"}</Text>
              </Pressable>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#fff" }, content: { padding: 20, gap: 14 },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  detailActions: { justifyContent: "center", gap: 12 },
  detailActionButton: { flex: 0, minWidth: 112, paddingVertical: 12, paddingHorizontal: 16 },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  title: { fontSize: 22, fontWeight: "700", color: "#000" },
  closeText: { color: "#f43f5e" },
  steps: { flexDirection: "row", gap: 8 }, step: { width: 30, height: 30, borderRadius: 15, backgroundColor: "#eee", alignItems: "center", justifyContent: "center" },
  stepOn: { backgroundColor: "#000" }, stepTitle: { fontSize: 18, fontWeight: "700", color: "#111" },
  video: { width: "100%", height: 320, backgroundColor: "#000", borderRadius: 12 },
  thumb: { width: 90, height: 90, borderRadius: 10 },
  addImageButton: { width: 90, height: 90, borderRadius: 10, backgroundColor: "#e9e9e9", alignItems: "center", justifyContent: "center" },
  addImagePlus: { position: "absolute", top: 28, left: 28 },
  chip: { backgroundColor: "#f1f1f1", borderRadius: 20, paddingVertical: 9, paddingHorizontal: 14 }, chipOn: { backgroundColor: "#000" },
  retakeChip: { alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 12, paddingHorizontal: 18 },
  retakeText: { color: "#666", fontSize: 18 },
  input: { borderWidth: 1, borderColor: "#ddd", borderRadius: 12, padding: 12, color: "#000" },
  track: { height: 8, backgroundColor: "#eee", borderRadius: 4 }, bar: { height: 8, backgroundColor: "#000", borderRadius: 4 },
  button: { backgroundColor: "#000", borderRadius: 14, padding: 16, alignItems: "center", flex: 1 },
  secondary: { borderWidth: 1, borderColor: "#ddd", borderRadius: 14, padding: 16, alignItems: "center", flex: 1 },
  white: { color: "#fff", fontWeight: "600" }, dark: { color: "#111" }, error: { color: "#dc2626" },
  confirmLabel: { color: "#666", fontSize: 12, marginTop: 4 },
});
