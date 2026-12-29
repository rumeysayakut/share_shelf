import { useCallback, useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, router } from "expo-router";
import { Screen } from "../../components/Screen";
import { ActionButton, Card, Empty, ErrorText, Field, Heading, Loading } from "../../components/UI";
import { theme } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { api, mediaUrl } from "../../services/api";
import { Community } from "../../types";

export default function CommunitiesScreen() {
  const { user } = useAuth();
  const [items, setItems] = useState<Community[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");\n  const [showForm, setShowForm] = useState(false);\n  const [name, setName] = useState("");\n  const [description, setDescription] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try { setItems(await api<Community[]>("/api/communities")); }
    catch (e) { setError(e instanceof Error ? e.message : "Topluluklar yüklenemedi."); }
    finally { setLoading(false); }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function createCommunity() {\n    if (!user) { router.push("/login"); return; }\n    setError("");\n    try {\n      await api("/api/communities", { method: "POST", body: { name: name.trim(), description: description.trim(), visibility: "PUBLIC" } });\n      setName("");\n      setDescription("");\n      setShowForm(false);\n      await load();\n    } catch (e) { setError(e instanceof Error ? e.message : "Topluluk oluşturulamadı."); }\n  }\n\n  async function join(id: number) {
    if (!user) { router.push("/login"); return; }
    setError("");
    try {
      const selected = items.find(item => item.id === id);
      if (selected?.visibility === "PUBLIC") await api(`/api/communities/${id}/join`, { method: "POST" });
      else await api(`/api/communities/${id}/join-requests`, { method: "POST" });
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Topluluğa katılınamadı."); }
  }

  return (
    <Screen>
      <Heading title="Topluluklar" subtitle="Kitaplar etrafında buluş, fikirlerini paylaş ve birlikte oku." />\n      <ActionButton title={showForm ? "Oluşturma formunu kapat" : "＋ Yeni topluluk oluştur"} onPress={() => user ? setShowForm(!showForm) : router.push("/login")} />\n      {showForm ? <Card>\n        <Text style={styles.name}>Yeni topluluk</Text>\n        <Field value={name} onChangeText={setName} placeholder="Topluluk adı" />\n        <Field value={description} onChangeText={setDescription} placeholder="Topluluk açıklaması" />\n        <ActionButton title="Topluluğu oluştur" onPress={createCommunity} disabled={!name.trim()} />\n      </Card> : null}
      {loading ? <Loading /> : null}
      {error ? <ErrorText message={error} /> : null}
      {!loading && items.length === 0 ? <Empty message="Henüz görüntülenebilir topluluk bulunmuyor." /> : null}
      {items.map(item => (
        <Card key={item.id}>
          <View style={styles.row}>
            {item.coverImageUrl ? <Image source={{ uri: mediaUrl(item.coverImageUrl) }} style={styles.cover} /> : <View style={styles.coverEmpty}><Text style={styles.coverSymbol}>♧</Text></View>}
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.meta}>{item.memberCount} üye · {item.visibility === "PUBLIC" ? "Herkese açık" : "Özel"}</Text>
            </View>
          </View>
          {item.description ? <Text style={styles.description}>{item.description}</Text> : null}
          {item.currentUserMember ? <><Text style={styles.member}>Bu topluluğun üyesisin</Text><ActionButton title="Topluluğu aç" secondary onPress={() => router.push({ pathname: "/community/[id]", params: { id: String(item.id) } })} /></> : item.currentUserJoinRequestStatus ? <Text style={styles.pending}>Katılım isteğin bekliyor</Text> : <ActionButton title={item.visibility === "PUBLIC" ? "Topluluğa katıl" : "Katılım isteği gönder"} onPress={() => join(item.id)} />}
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  cover: { width: 58, height: 58, borderRadius: 12, marginRight: 12 },
  coverEmpty: { width: 58, height: 58, borderRadius: 12, marginRight: 12, backgroundColor: theme.colors.primarySoft, alignItems: "center", justifyContent: "center" },
  coverSymbol: { color: theme.colors.primary, fontSize: 24 },
  name: { color: theme.colors.primary, fontSize: 16, fontWeight: "800" },
  meta: { color: theme.colors.muted, fontSize: 11, marginTop: 5 },
  description: { color: theme.colors.text, fontSize: 13, lineHeight: 19, marginTop: 12 },
  member: { color: theme.colors.primary, fontWeight: "700", fontSize: 12, marginTop: 12 },
  pending: { color: theme.colors.accent, fontWeight: "700", fontSize: 12, marginTop: 12 }
});
