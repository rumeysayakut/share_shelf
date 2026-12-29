import { useCallback, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { Screen } from "../../components/Screen";
import { ActionButton, Card, Empty, ErrorText, Heading, Loading } from "../../components/UI";
import { theme } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../services/api";
import { Borrowing } from "../../types";

type ViewKey = "incoming" | "sent" | "operations";

export default function BorrowingsScreen() {
  const { user } = useAuth();
  const [view, setView] = useState<ViewKey>("incoming");
  const [rows, setRows] = useState<Borrowing[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!user) { setRows([]); setLoading(false); return; }
    setLoading(true);
    setError("");
    try {
      const path = view === "incoming" ? "/api/borrowings/incoming" : view === "sent" ? "/api/borrowings/sent" : "/api/borrowings/operations";
      setRows(await api<Borrowing[]>(path));
    } catch (e) { setError(e instanceof Error ? e.message : "Ödünç işlemleri yüklenemedi."); }
    finally { setLoading(false); }
  }, [user, view]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function action(id: number, actionName: string) {
    setError("");
    try { await api(`/api/borrowings/${id}/${actionName}`, { method: "POST" }); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : "İşlem tamamlanamadı."); }
  }

  if (!user) {
    return <Screen><Heading title="Ödünç İşlemleri" subtitle="Gelen isteklerini ve ödünç aldığın kitapları yönet." /><Empty message="Bu alanı kullanmak için giriş yapmalısın." /><ActionButton title="Giriş yap" onPress={() => router.push("/login")} /></Screen>;
  }

  return (
    <Screen>
      <Heading title="Ödünç İşlemleri" subtitle="Kitap taleplerini ve devam eden işlemlerini takip et." />
      <View style={styles.filters}>
        {([["incoming", "Gelen"], ["sent", "Gönderilen"], ["operations", "Devam eden"]] as [ViewKey, string][]).map(([key, label]) => (
          <Text key={key} onPress={() => setView(key)} style={[styles.filter, view === key && styles.activeFilter]}>{label}</Text>
        ))}
      </View>
      {loading ? <Loading /> : null}
      {error ? <ErrorText message={error} /> : null}
      {!loading && rows.length === 0 ? <Empty message="Bu kategoride bir ödünç işlemi bulunmuyor." /> : null}
      {rows.map(row => (
        <Card key={row.id}>
          <Text style={styles.book}>{row.bookTitle}</Text>
          <Text style={styles.person}>{view === "incoming" ? `İsteyen: ${row.borrowerFirstName} ${row.borrowerLastName}` : `Kitap sahibi: ${row.ownerFirstName} ${row.ownerLastName}`}</Text>
          <Text style={styles.status}>{row.statusLabel || row.status}</Text>
          {view === "incoming" && row.status === "PENDING" ? <View style={styles.actions}><ActionButton title="Kabul et" onPress={() => action(row.id, "accept")} /><ActionButton title="Reddet" secondary onPress={() => action(row.id, "reject")} /></View> : null}\n          {["ACCEPTED", "HANDOVER_PENDING", "BORROWED", "RETURN_PENDING", "RETURNED", "OVERDUE", "DISPUTED"].includes(row.status) ? <ActionButton title="Sohbeti aç" secondary onPress={() => router.push({ pathname: "/conversation/[borrowingId]", params: { borrowingId: String(row.id) } })} /> : null}
          {["ACCEPTED", "HANDOVER_PENDING"].includes(row.status) ? <ActionButton title="Teslimatı onayla" onPress={() => action(row.id, "confirm-handover")} /> : null}
          {["BORROWED", "OVERDUE"].includes(row.status) && row.borrowerId === user.id ? <ActionButton title="İade talebi oluştur" onPress={() => action(row.id, "request-return")} /> : null}
          {row.status === "RETURN_PENDING" && row.ownerId === user.id ? <ActionButton title="İadeyi onayla" onPress={() => action(row.id, "confirm-return")} /> : null}
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  filters: { flexDirection: "row", backgroundColor: theme.colors.primarySoft, borderRadius: 12, padding: 4, marginBottom: 18 },
  filter: { flex: 1, textAlign: "center", color: theme.colors.muted, paddingVertical: 10, fontSize: 11, fontWeight: "700", overflow: "hidden" },
  activeFilter: { color: theme.colors.primary, backgroundColor: theme.colors.surface, borderRadius: 9 },
  book: { color: theme.colors.primary, fontWeight: "800", fontSize: 16 },
  person: { color: theme.colors.muted, fontSize: 12, marginTop: 6 },
  status: { color: theme.colors.accent, fontWeight: "700", fontSize: 12, marginTop: 10 },
  actions: { gap: 6 }
});
