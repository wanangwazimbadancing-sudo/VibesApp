import { useEffect, useState } from "react";
import { Image, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { supabase } from "../lib/supabase";

const MIN_AGE = 13;

export default function OnboardingScreen({ userId, onDone }) {
  const [step, setStep] = useState(1);
  const [birthDate, setBirthDate] = useState("");
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [people, setPeople] = useState([]);
  const [following, setFollowing] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (step !== 2) return;

    supabase
  .from("follows")
  .select("following_id")
  .eq("follower_id", userId)
  .then(({ data, error }) => {
    if (error) setError(error.message);
    else setFollowing(data.map((row) => row.following_id));
  });

    supabase
      .from("public_profiles")
      .select("id, username, display_name, followers_count, avatar_url")
      .neq("id", userId)
      .order("followers_count", { ascending: false })
      .limit(20)
      .then(({ data, error }) => {
        if (error) setError(error.message);
        else setPeople(data);
      });
  }, [step, userId]);

  useEffect(() => {
    supabase.from("users").select("display_name").eq("id", userId).single()
      .then(({ data }) => setName(data?.display_name || ""));
  }, [userId]);

  const save = async (values) => {
    setBusy(true);
    setError("");
    const { error } = await supabase.from("users").update(values).eq("id", userId);
    setBusy(false);
    if (error) setError(error.code === "23505" ? "That username is taken." : error.message);
    return !error;
  };

  const submitAge = async () => {
    setError("");
    if (!name.trim() || !/^[a-zA-Z0-9_]{3,30}$/.test(username.trim())) {
      setError("Enter your name and a username (3-30 letters, numbers or _).");
      return;
    }

    const dob = new Date(`${birthDate}T00:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate) || Number.isNaN(dob.getTime()) ||
        dob.toISOString().slice(0, 10) !== birthDate || dob > new Date()) {
      setError("Enter a real date as YYYY-MM-DD.");
      return;
    }
    const today = new Date();
    let age = today.getFullYear() - dob.getUTCFullYear();
    const gap = today.getMonth() - dob.getUTCMonth();
    if (gap < 0 || (gap === 0 && today.getDate() < dob.getUTCDate())) age--;
    if (age < MIN_AGE) {
      setError(`You must be at least ${MIN_AGE} to use Vibes.`);
      return;
    }
    if (await save({
      display_name: name.trim(),
      username: username.trim().toLowerCase(),
      birth_date: birthDate,
    })) setStep(2);
  };

  const toggleFollow = async (id) => {
    const isFollowing = following.includes(id);
    const { error } = isFollowing
      ? await supabase.from("follows").delete().eq("follower_id", userId).eq("following_id", id)
      : await supabase.from("follows").insert({ follower_id: userId, following_id: id });
    if (error) {
      setError(error.message);
      return;
    }
    setFollowing((current) =>
      isFollowing ? current.filter((x) => x !== id) : [...current, id]);
  };

  const finish = async () => {
    if (await save({ onboarded: true })) onDone();
  };

  return (
    <SafeAreaView style={s.screen}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      <Text style={s.title}>{step === 1 ? "Welcome to Vibes" : "Follow some people"}</Text>

      {step === 1 ? (
        <View>
          <Text style={s.label}>Name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            keyboardAppearance="dark"
            style={[s.input, { marginBottom: 12 }]}
          />
          <Text style={s.label}>Username</Text>
          <TextInput
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardAppearance="dark"
            maxLength={30}
            style={[s.input, { marginBottom: 12 }]}
          />
          <Text style={s.label}>Date of birth</Text>
          <TextInput
            value={birthDate}
            onChangeText={setBirthDate}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#71717a"
            keyboardType="numbers-and-punctuation"
            keyboardAppearance="dark"
            maxLength={10}
            style={s.input}
          />
        </View>
      ) : (
        <ScrollView style={s.list}>
          {people.length === 0 ? <Text style={s.label}>No one to follow yet.</Text> : null}
          {people.map((p) => (
            <View key={p.id} style={s.row}>
              <Image
                source={p.avatar_url ? { uri: p.avatar_url } : require("../../assets/naa-logo.png")}
                style={s.avatar}
                resizeMode="cover"
              />
              <View style={s.info}>
                <Text numberOfLines={1} style={s.name}>{p.display_name || p.username}</Text>
                <Text style={s.label}>{p.followers_count} followers</Text>
              </View>
              <Pressable
                onPress={() => toggleFollow(p.id)}
                style={following.includes(p.id) ? [s.follow, s.following] : s.follow}
              >
                <Text style={following.includes(p.id) ? [s.buttonText, s.followingText] : s.buttonText}>
                  {following.includes(p.id) ? "Following" : "Follow"}
                </Text>
              </Pressable>
            </View>
          ))}
        </ScrollView>
      )}

      {error ? <Text style={s.error}>{error}</Text> : null}
      <Pressable disabled={busy} onPress={step === 1 ? submitAge : finish} style={s.button}>
        <Text style={s.buttonText}>{busy ? "Saving..." : step === 1 ? "Continue" : "Done"}</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#000000", padding: 24, justifyContent: "center" },
  title: { fontSize: 24, fontWeight: "700", textAlign: "center", marginBottom: 24, color: "#f5f5f5" },
  label: { color: "#a1a1aa", marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: "#333333",
    borderRadius: 12,
    padding: 14,
    color: "#f5f5f5",
    backgroundColor: "#111111",
  },
  list: { flexGrow: 0, maxHeight: 420, backgroundColor: "#000000" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#27272a",
  },
  avatar: {
    width: 48,
    height: 48,
    marginRight: 12,
    borderRadius: 24,
    backgroundColor: "#171717",
  },
  info: { flex: 1 },
  name: { fontWeight: "600", color: "#f5f5f5" },
  follow: { backgroundColor: "#f5f5f5", borderRadius: 20, paddingVertical: 8, paddingHorizontal: 16 },
  following: { backgroundColor: "#27272a" },
  button: { backgroundColor: "#f5f5f5", borderRadius: 14, padding: 16, alignItems: "center", marginTop: 16 },
  buttonText: { color: "#000000", fontWeight: "600" },
  followingText: { color: "#d4d4d8" },
  error: { color: "#f87171", marginTop: 12 },
});