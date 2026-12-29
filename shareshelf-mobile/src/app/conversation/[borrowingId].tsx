import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Screen } from "../../components/Screen";
import { ActionButton, Card, Empty, ErrorText, Field, Heading, Loading } from "../../components/UI";
import { theme } from "../../constants/theme";
import { api } from "../../services/api";

type Message = { id: number; senderId: number; senderName: string; content: string; sentAt: string };
type ConversationData = { id: number; bookTitle: string; messages: Message[] };

export default function ConversationScreen() {
  const { borrowingId } = useLocalSearchParams<{ borrowingId: string }>();
  const [conversation, setConversation] = useState<ConversationData | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      setConversation(await api<ConversationData>(`/api/conversations/borrowing/${borrowingId}`));
      setError("");
    } catch (e) { setError(e instanceof Error ? e.message : "Sohbet açılamadı."); }
    finally { setLoading(false); }
  }

  useEffect(() => { load(); }, [borrowingId]);

  async function send() {
    if (!conversation || !message.trim()) return;
    try {
      await api(`/api/conversations/${conversation.id}/messages`, { method: "POST", body: { content: message.trim() } });
      setMessage("");
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Mesaj gönderilemedi."); }
  }

  return (
    <Screen>
      <Heading title={conversation?.bookTitle || "Kitap sohbeti"} subtitle="Kitap sahibiyle güvenli şekilde iletişim kur." />
      {loading ? <Loading /> : null}
      {error ? <ErrorText message={error} /> : null}
      {!loading && conversation?.messages.length === 0 ? <Empty message="Henüz mesaj yok. İlk mesajı sen gönder." /> : null}
      {conversation?.messages.map(item => (
        <Card key={item.id}>
          <Text style={styles.sender}>{item.senderName}</Text>
          <Text style={styles.content}>{item.content}</Text>
          <Text style={styles.date}>{item.sentAt ? new Date(item.sentAt).toLocaleString("tr-TR") : ""}</Text>
        </Card>
      ))}
      {conversation ? <View style={styles.composer}><Field value={message} onChangeText={setMessage} placeholder="Mesajını yaz" /><ActionButton title="Gönder" onPress={send} disabled={!message.trim()} /></View> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  sender: { color: theme.colors.primary, fontSize: 12, fontWeight: "800" },
  content: { color: theme.colors.text, fontSize: 14, lineHeight: 21, marginTop: 7 },
  date: { color: theme.colors.muted, fontSize: 10, marginTop: 8 },
  composer: { marginTop: 12 }
});
