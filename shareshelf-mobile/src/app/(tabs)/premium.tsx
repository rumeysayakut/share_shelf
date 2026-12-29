import { useEffect, useState } from "react";
import { Image, Linking, StyleSheet, Text } from "react-native";
import { router } from "expo-router";
import { Screen } from "../../components/Screen";
import { ActionButton, Card, Empty, ErrorText, Heading, Loading } from "../../components/UI";
import { theme } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { api, mediaUrl } from "../../services/api";

type Collection = { id: number; name: string; description: string; price: number; imageUrl?: string };

export default function PremiumScreen() {
  const { user } = useAuth();
  const [items, setItems] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Collection[]>("/api/premium-collections").then(setItems).catch(e => setError(e instanceof Error ? e.message : "Koleksiyonlar yüklenemedi.")).finally(() => setLoading(false));
  }, []);

  async function purchase(id: number) {
    if (!user) { router.push("/login"); return; }
    setError("");
    try {
      const result = await api<{ paymentUrl?: string; status?: string }>(`/api/premium-collections/${id}/purchase`, { method: "POST" });
      if (result.paymentUrl) await Linking.openURL(result.paymentUrl);
      else setError("Bu koleksiyonu daha önce satın almışsın.");
    } catch (e) { setError(e instanceof Error ? e.message : "Ödeme başlatılamadı."); }
  }

  return (
    <Screen>
      <Heading title="Premium Koleksiyonlar" subtitle="ShareShelf tarafından hazırlanan özel kitap seçkileri." />
      {loading ? <Loading /> : null}
      {error ? <ErrorText message={error} /> : null}
      {!loading && items.length === 0 ? <Empty message="Şu anda aktif premium koleksiyon bulunmuyor." /> : null}
      {items.map(item => (
        <Card key={item.id}>
          {item.imageUrl ? <Image source={{ uri: mediaUrl(item.imageUrl) }} style={styles.image} /> : null}
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.description}>{item.description}</Text>
          <Text style={styles.price}>{Number(item.price).toLocaleString("tr-TR", { style: "currency", currency: "TRY" })}</Text>
          <ActionButton title="Satın alma sayfasına geç" onPress={() => purchase(item.id)} />
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  image: { width: "100%", height: 170, borderRadius: 12, marginBottom: 13 },
  name: { color: theme.colors.primary, fontSize: 17, fontWeight: "800" },
  description: { color: theme.colors.muted, fontSize: 13, lineHeight: 20, marginTop: 8 },
  price: { color: theme.colors.accent, fontSize: 16, fontWeight: "800", marginTop: 12 }
});
