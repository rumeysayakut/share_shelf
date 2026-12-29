import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Screen } from "../../components/Screen";
import { ActionButton, Card, Empty, ErrorText, Field, Heading, Loading } from "../../components/UI";
import { theme } from "../../constants/theme";
import { api } from "../../services/api";

type Message = { id: number; senderId: number; senderName: string; content: string; createdAt: string };
type Option = { optionId: number; title: string; author: string; voteCount: number; currentUserVote: boolean };
type Poll = { id: number; title: string; active: boolean; options: Option[] };

export default function CommunityDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [messages, setMessages] = useState<Message[]>([]);
  const [polls, setPolls] = useState<Poll[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [messageRows, pollRows] = await Promise.all([
        api<Message[]>(`/api/communities/${id}/messages`),
        api<Poll[]>(`/api/communities/${id}/polls`)
      ]);
      setMessages(messageRows);
      setPolls(pollRows);
    } catch (e) { setError(e instanceof Error ? e.message : "Topluluk içeriği yüklenemedi."); }
    finally { setLoading(false); }
  }

  useEffect(() => { load(); }, [id]);

  async function send() {
    if (!message.trim()) return;
    try {
      await api(`/api/communities/${id}/messages`, { method: "POST", body: { content: message.trim() } });
      setMessage("");
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Mesaj gönderilemedi."); }
  }

  async function vote(pollId: number, optionId: number) {
    try {
      await api(`/api/communities/${id}/polls/${pollId}/votes`, { method: "POST", body: { optionId } });
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Oy kullanılamadı."); }
  }

  return (
    <Screen>
      <Heading title="Topluluk alanı" subtitle="Topluluk mesajları ve kitap oylamaları." />
      {loading ? <Loading /> : null}
      {error ? <ErrorText message={error} /> : null}
      <Text style={styles.section}>Kitap oylamaları</Text>
      {!loading && polls.length === 0 ? <Empty message="Henüz aktif bir kitap oylaması yok." /> : null}
      {polls.map(poll => (
        <Card key={poll.id}>
          <Text style={styles.pollTitle}>{poll.title}</Text>
          {poll.options.map(option => (
            <Pressable key={option.optionId} onPress={() => vote(poll.id, option.optionId)} style={[styles.option, option.currentUserVote && styles.selected]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.optionTitle}>{option.title}</Text>
                <Text style={styles.optionAuthor}>{option.author}</Text>
              </View>
              <Text style={styles.votes}>{option.voteCount} oy</Text>
            </Pressable>
          ))}
        </Card>
      ))}
      <Text style={styles.section}>Topluluk sohbeti</Text>
      {!loading && messages.length === 0 ? <Empty message="Henüz mesaj yok. İlk mesajı sen gönder." /> : null}
      {messages.map(item => (
        <Card key={item.id}>
          <Text style={styles.sender}>{item.senderName}</Text>
          <Text style={styles.message}>{item.content}</Text>
          <Text style={styles.date}>{item.createdAt ? new Date(item.createdAt).toLocaleString("tr-TR") : ""}</Text>
        </Card>
      ))}
      <Field value={message} onChangeText={setMessage} placeholder="Topluluğa mesaj yaz" />
      <ActionButton title="Mesajı gönder" onPress={send} disabled={!message.trim()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { color: theme.colors.primary, fontSize: 18, fontWeight: "800", marginTop: 16, marginBottom: 12 },
  pollTitle: { color: theme.colors.text, fontWeight: "800", fontSize: 15, marginBottom: 10 },
  option: { flexDirection: "row", alignItems: "center", padding: 11, borderWidth: 1, borderColor: theme.colors.border, borderRadius: 10, marginTop: 7 },
  selected: { borderColor: theme.colors.primary, backgroundColor: theme.colors.primarySoft },
  optionTitle: { color: theme.colors.text, fontWeight: "700", fontSize: 13 },
  optionAuthor: { color: theme.colors.muted, fontSize: 11, marginTop: 3 },
  votes: { color: theme.colors.primary, fontSize: 11, fontWeight: "800", marginLeft: 10 },
  sender: { color: theme.colors.primary, fontWeight: "800", fontSize: 12 },
  message: { color: theme.colors.text, fontSize: 13, lineHeight: 20, marginTop: 6 },
  date: { color: theme.colors.muted, fontSize: 10, marginTop: 7 }
});
