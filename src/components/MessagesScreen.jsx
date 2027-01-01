import { useEffect, useMemo, useRef, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
  Pressable,
  Share,
  ScrollView,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { useChat } from "../lib/useChat";

const filters = ["All", "Contacts", "Unknown", "New"];
const chatEmojis = [
  "😀", "😃", "😄", "😁", "😆", "😅", "😂", "🤣",
  "🥹", "😊", "😍", "🥰", "😘", "😎", "🤔", "😢",
  "😭", "😡", "🙌", "👏", "🙏", "👍", "👎", "👌",
  "✌️", "🤝", "💪", "👋", "❤️", "🧡", "💛", "💚",
  "💙", "💜", "🖤", "💔", "🔥", "🎉", "✨", "💯",
];

function Avatar({ conversation, size = 42 }) {
  return (
    <View
      style={[
        styles.avatar,
        { width: size, height: size, borderRadius: size / 2 },
        { backgroundColor: conversation.avatarColor },
      ]}
    >
      {conversation.avatarUrl ? (
        <Image
          source={{ uri: conversation.avatarUrl }}
          style={{ width: size, height: size, borderRadius: size / 2 }}
        />
      ) : (
        <Text style={styles.avatarText}>{conversation.initials}</Text>
      )}
      {conversation.isOnline ? <View style={styles.onlineDot} /> : null}
    </View>
  );
}

export default function MessagesScreen({
  selectedConversationId,
  onSelectConversation,
  onBack,
  insets,
}) {
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [draft, setDraft] = useState("");
  const [isEmojiPickerVisible, setIsEmojiPickerVisible] = useState(false);
  const { height } = useWindowDimensions();
  const messagesScrollRef = useRef(null);
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const { conversations, send, markRead } = useChat(query, selectedConversationId);

  const selectedConversation = conversations.find(
    (conversation) => conversation.id === selectedConversationId,
  );

  const filteredConversations = useMemo(() => {
    const searchTerm = query.trim().toLowerCase();

    return conversations.filter((conversation) => {
      const matchesSearch =
        !searchTerm ||
        conversation.name.toLowerCase().includes(searchTerm) ||
        conversation.preview.toLowerCase().includes(searchTerm) ||
        conversation.username.toLowerCase().includes(searchTerm);
      const matchesFilter =
        activeFilter === "All" ||
        (activeFilter === "Contacts" && conversation.isContact) ||
        (activeFilter === "Unknown" && !conversation.isContact) ||
        (activeFilter === "New" && conversation.unread > 0);

      return matchesSearch && matchesFilter;
    });
  }, [activeFilter, conversations, query]);

  const unread = selectedConversation?.unread ?? 0;

  useEffect(() => {
    if (selectedConversationId && unread > 0) markRead(selectedConversationId);
  }, [selectedConversationId, unread, markRead]);

  const sendMessage = async () => {
    const text = draft.trim();
    if (!text || !selectedConversation || isSendingMessage) return;

    setIsSendingMessage(true);
    try {
      if (await send(selectedConversation.id, text)) {
        setDraft("");
        setIsEmojiPickerVisible(false);
      }
    } finally {
      setIsSendingMessage(false);
    }
  };

  const inviteSomeone = () =>
    Share.share({
      message: "Join me on Vibes so we can connect and chat.",
    });

  const toggleEmojiPicker = () => {
    const shouldShow = !isEmojiPickerVisible;
    setIsEmojiPickerVisible(shouldShow);
    if (shouldShow) Keyboard.dismiss();
  };

  if (selectedConversation) {
    return (
      <KeyboardAvoidingView
        style={styles.screen}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View style={styles.chatHeader}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to messages"
            onPress={onBack}
            style={styles.backButton}
          >
            <Ionicons name="chevron-back" size={22} color="#f5f5f5" />
          </Pressable>
          <Avatar conversation={selectedConversation} size={36} />
          <View style={styles.chatHeaderCopy}>
            <Text style={styles.chatName}>{selectedConversation.name}</Text>
            <Text style={styles.chatPresence}>
              {selectedConversation.isOnline ? "Online" : "Messages"}
            </Text>
          </View>
        </View>

        <ScrollView
          ref={messagesScrollRef}
          style={styles.chatMessages}
          contentContainerStyle={styles.chatMessagesContent}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() =>
            messagesScrollRef.current?.scrollToEnd({ animated: true })
          }
        >
          {selectedConversation.messages.map((message) => (
            <View
              key={message.id}
              style={[
                styles.messageGroup,
                message.sender === "me" && styles.messageGroupOutgoing,
              ]}
            >
              <View
                style={[
                  styles.messageBubble,
                  message.sender === "me" && styles.messageBubbleOutgoing,
                ]}
              >
                <Text
                  style={[
                    styles.messageText,
                    message.sender === "me" && styles.messageTextOutgoing,
                  ]}
                >
                  {message.text}
                </Text>
              </View>
              <Text style={styles.messageTime}>{message.time}</Text>
            </View>
          ))}
        </ScrollView>

        <View
          style={[
            styles.composerArea,
            {
              paddingBottom: isEmojiPickerVisible
                ? 0
                : Math.max(insets.bottom, 12),
            },
          ]}
        >
          <View style={styles.composer}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Add emoji"
              accessibilityState={{ expanded: isEmojiPickerVisible }}
              onPress={toggleEmojiPicker}
              style={styles.composerIcon}
            >
              <Ionicons name="happy-outline" size={20} color="#808080" />
            </Pressable>
            <TextInput
              accessibilityLabel="Write a message"
              value={draft}
              onChangeText={setDraft}
              onSubmitEditing={sendMessage}
              onFocus={() => setIsEmojiPickerVisible(false)}
              placeholder="Enter text"
              placeholderTextColor="#9b9b9b"
              returnKeyType="send"
              style={styles.composerInput}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Attach a file"
              style={styles.composerIcon}
            >
              <Ionicons name="attach-outline" size={19} color="#858585" />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={draft.trim() ? "Send message" : "Add a photo"}
              accessibilityState={{ busy: isSendingMessage }}
              disabled={isSendingMessage}
              onPress={draft.trim() ? sendMessage : undefined}
              style={styles.composerIcon}
            >
              {isSendingMessage ? (
                <ActivityIndicator size="small" color="#808080" />
              ) : (
                <Ionicons
                  name={draft.trim() ? "send" : "camera-outline"}
                  size={18}
                  color={draft.trim() ? "#808080" : "#858585"}
                />
              )}
            </Pressable>
          </View>
        </View>
        {isEmojiPickerVisible ? (
          <View
            style={[
              styles.emojiPanel,
              {
                height: Math.min(height * 0.58, 480),
                paddingBottom: Math.max(insets.bottom, 12),
              },
            ]}
          >
            <View style={styles.emojiHeader}>
              <Text style={styles.emojiTitle}>Emoji</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close emoji picker"
                onPress={() => setIsEmojiPickerVisible(false)}
                style={styles.emojiCloseButton}
              >
                <Ionicons name="close" size={22} color="#d4d4d8" />
              </Pressable>
            </View>
            <ScrollView
              contentContainerStyle={styles.emojiGrid}
              showsVerticalScrollIndicator={false}
            >
              {chatEmojis.map((emoji) => (
                <Pressable
                  key={emoji}
                  accessibilityRole="button"
                  accessibilityLabel={`Insert ${emoji} emoji`}
                  onPress={() => {
                    setDraft((current) => `${current}${emoji}`);
                  }}
                  style={styles.emojiOption}
                >
                  <Text style={styles.emojiOptionText}>{emoji}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        ) : null}
      </KeyboardAvoidingView>
    );
  }

  return (
    <View style={styles.screen}>
      <View style={styles.listHeader}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to profile"
          onPress={onBack}
          style={styles.backButton}
        >
          <Ionicons name="chevron-back" size={22} color="#f5f5f5" />
        </Pressable>
        <Text style={styles.listTitle}>Messages</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Video messages"
          style={styles.headerAction}
        >
          <Ionicons name="camera-outline" size={20} color="#f5f5f5" />
        </Pressable>
      </View>

      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color="#929292" />
          <TextInput
            accessibilityLabel="Search messages"
            value={query}
            onChangeText={setQuery}
            placeholder="Search"
            placeholderTextColor="#a1a1a1"
            style={styles.searchInput}
          />
        </View>
      </View>

      <ScrollView
        horizontal
        style={styles.filterScroll}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterList}
      >
        {filters.map((filter) => (
          <Pressable
            key={filter}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeFilter === filter }}
            onPress={() => setActiveFilter(filter)}
            style={[
              styles.filterChip,
              activeFilter === filter && styles.filterChipActive,
            ]}
          >
            <Text
              style={[
                styles.filterChipText,
                activeFilter === filter && styles.filterChipTextActive,
              ]}
            >
              {filter}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <ScrollView
        style={styles.conversationList}
        contentContainerStyle={[
          styles.conversationListContent,
          { paddingBottom: Math.max(insets.bottom, 12) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {conversations.length === 0 && !query.trim() ? (
          <View style={styles.emptyConversations}>
            <Ionicons name="chatbubbles-outline" size={42} color="#888888" />
            <Text style={styles.emptyConversationsTitle}>No chats yet</Text>
            <Text style={styles.emptyConversationsDescription}>
              Invite someone to start a conversation.
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Invite someone to Vibes"
              onPress={inviteSomeone}
              style={styles.inviteButton}
            >
              <Ionicons name="person-add-outline" size={17} color="#000000" />
              <Text style={styles.inviteButtonText}>Invite someone</Text>
            </Pressable>
          </View>
        ) : filteredConversations.length === 0 ? (
          <Text style={styles.noConversationsMatch}>
            No conversations match your search or filter.
          </Text>
        ) : (
          filteredConversations.map((conversation) => (
            <Pressable
              key={conversation.id}
              accessibilityRole="button"
              accessibilityLabel={`Open conversation with ${conversation.name}`}
              onPress={() => onSelectConversation(conversation.id)}
              style={styles.conversationRow}
            >
              <Avatar conversation={conversation} size={42} />
              <View style={styles.conversationCopy}>
                <View style={styles.conversationTopLine}>
                  <Text style={styles.conversationName}>
                    {conversation.name}
                  </Text>
                  <Text style={styles.conversationTime}>
                    {conversation.time}
                  </Text>
                </View>
                <View style={styles.conversationBottomLine}>
                  <Text numberOfLines={1} style={styles.conversationPreview}>
                    {conversation.preview}
                  </Text>
                  {conversation.unread ? (
                    <View style={styles.unreadBadge}>
                      <Text style={styles.unreadText}>
                        {conversation.unread}
                      </Text>
                    </View>
                  ) : null}
                </View>
              </View>
            </Pressable>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = {
  screen: {
    flex: 1,
    backgroundColor: "#000000",
  },
  listHeader: {
    minHeight: 66,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    backgroundColor: "#000000",
  },
  backButton: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 19,
    backgroundColor: "#171717",
  },
  listTitle: {
    flex: 1,
    marginLeft: 10,
    color: "#f5f5f5",
    fontSize: 22,
    fontWeight: "600",
  },
  headerAction: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 19,
    backgroundColor: "#171717",
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 8,
    backgroundColor: "#000000",
  },
  searchBox: {
    flex: 1,
    height: 42,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 12,
    borderRadius: 23,
    backgroundColor: "#171717",
  },
  searchInput: {
    flex: 1,
    paddingVertical: 0,
    color: "#f5f5f5",
    fontSize: 14,
  },
  filterList: {
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "#000000",
  },
  filterScroll: {
    flexGrow: 0,
    flexShrink: 0,
    height: 56,
  },
  filterChip: {
    minWidth: 62,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 15,
    borderRadius: 20,
    backgroundColor: "#222222",
  },
  filterChipActive: {
    backgroundColor: "#ffffff",
  },
  filterChipText: {
    color: "#d4d4d8",
    fontSize: 12,
    fontWeight: "500",
  },
  filterChipTextActive: {
    color: "#000000",
    fontWeight: "700",
  },
  conversationList: {
    flex: 1,
  },
  conversationListContent: {
    flexGrow: 1,
    justifyContent: "flex-start",
    paddingHorizontal: 16,
  },
  emptyConversations: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  emptyConversationsTitle: {
    marginTop: 12,
    color: "#f5f5f5",
    fontSize: 18,
    fontWeight: "600",
  },
  emptyConversationsDescription: {
    marginTop: 6,
    color: "#a1a1aa",
    fontSize: 13,
    textAlign: "center",
  },
  inviteButton: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 18,
    marginTop: 18,
    borderRadius: 22,
    backgroundColor: "#ffffff",
  },
  inviteButtonText: {
    color: "#000000",
    fontSize: 13,
    fontWeight: "600",
  },
  noConversationsMatch: {
    paddingVertical: 24,
    color: "#a1a1aa",
    fontSize: 13,
    textAlign: "center",
  },
  conversationRow: {
    minHeight: 70,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#262626",
  },
  avatar: {
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#18181b",
    fontSize: 12,
    fontWeight: "700",
  },
  onlineDot: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: 10,
    height: 10,
    borderWidth: 2,
    borderColor: "#000000",
    borderRadius: 5,
    backgroundColor: "#39b36b",
  },
  conversationCopy: {
    flex: 1,
  },
  conversationTopLine: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  conversationName: {
    color: "#f5f5f5",
    fontSize: 14,
    fontWeight: "600",
  },
  conversationTime: {
    color: "#a1a1aa",
    fontSize: 10,
  },
  conversationBottomLine: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 3,
  },
  conversationPreview: {
    flex: 1,
    paddingRight: 8,
    color: "#a1a1aa",
    fontSize: 12,
  },
  unreadBadge: {
    width: 16,
    height: 16,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    backgroundColor: "#222222",
  },
  unreadText: {
    color: "#ffffff",
    fontSize: 9,
    fontWeight: "700",
  },
  chatHeader: {
    minHeight: 65,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#262626",
    backgroundColor: "#000000",
  },
  chatHeaderCopy: {
    flex: 1,
  },
  chatName: {
    color: "#f5f5f5",
    fontSize: 14,
    fontWeight: "600",
  },
  chatPresence: {
    marginTop: 2,
    color: "#a1a1aa",
    fontSize: 10,
  },
  chatMessages: {
    flex: 1,
  },
  chatMessagesContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 18,
  },
  dateDivider: {
    alignSelf: "center",
    marginBottom: 22,
    color: "#a1a1aa",
    fontSize: 10,
  },
  messageGroup: {
    alignSelf: "flex-start",
    maxWidth: "84%",
    marginBottom: 16,
  },
  messageGroupOutgoing: {
    alignSelf: "flex-end",
  },
  messageBubble: {
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 15,
    backgroundColor: "#2563eb",
  },
  messageBubbleOutgoing: {
    backgroundColor: "#ffffff",
  },
  messageText: {
    color: "#f5f5f5",
    fontSize: 13,
    lineHeight: 18,
  },
  messageTextOutgoing: {
    color: "#000000",
  },
  messageTime: {
    marginTop: 5,
    color: "#a1a1aa",
    fontSize: 9,
  },
  composerArea: {
    paddingHorizontal: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#262626",
    backgroundColor: "#000000",
  },
  emojiPanel: {
    width: "100%",
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#333333",
    backgroundColor: "#1f1f1f",
  },
  emojiHeader: {
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#333333",
  },
  emojiTitle: {
    color: "#f4f4f5",
    fontSize: 15,
    fontWeight: "600",
  },
  emojiCloseButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  emojiGrid: {
    width: "100%",
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 0,
    paddingTop: 8,
    paddingBottom: 12,
  },
  emojiOption: {
    width: "12.5%",
    flexShrink: 0,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
  },
  emojiOptionText: {
    fontSize: 23,
  },
  composer: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 7,
    borderWidth: 1,
    borderColor: "#333333",
    borderRadius: 24,
    backgroundColor: "#171717",
  },
  composerIcon: {
    width: 34,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
  },
  composerInput: {
    flex: 1,
    minHeight: 40,
    paddingVertical: 7,
    color: "#f5f5f5",
    fontSize: 13,
  },
};