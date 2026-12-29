import { useCallback, useEffect, useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { Screen } from "../../components/Screen";
import { ActionButton, Card, Empty, ErrorText, Field, Heading, Loading } from "../../components/UI";
import { theme } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { api, mediaUrl } from "../../services/api";
import { Book, BookShare } from "../../types";

export default function SharesScreen() {
  const { user } = useAuth();
  const [shares, setShares] = useState<BookShare[]>([]);\n  const [view, setView] = useState<"discover" | "mine">("discover");
  const [books, setBooks] = useState<Book[]>([]);
  const [selectedBook, setSelectedBook] = useState<number | null>(null);
  const [description, setDescription] = useState("");
  const [condition, setCondition] = useState("");
  const [showForm, setShowForm] = useState(false);\n  const [showBookForm, setShowBookForm] = useState(false);\n  const [newTitle, setNewTitle] = useState("");\n  const [newAuthor, setNewAuthor] = useState("");\n  const [newDescription, setNewDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await api<BookShare[]>(view === "mine" ? "/api/book-shares/mine" : "/api/book-shares");
      setShares(result);
      if (user) setBooks(await api<Book[]>("/api/books"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Paylaşımlar yüklenemedi.");
    } finally { setLoading(false); }
  }, [user, view]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function createBook() {\n    if (!user) { router.push("/login"); return; }\n    if (!newTitle.trim() || !newAuthor.trim() || !newDescription.trim()) { setError("Kitap adı, yazar ve açıklama zorunludur."); return; }\n    setSaving(true);\n    setError("");\n    try {\n      const book = await api<Book>("/api/books", { method: "POST", body: { title: newTitle.trim(), author: newAuthor.trim(), description: newDescription.trim() } });\n      setBooks(current => [book, ...current]);\n      setSelectedBook(book.id);\n      setShowBookForm(false);\n      setNewTitle("");\n      setNewAuthor("");\n      setNewDescription("");\n    } catch (e) { setError(e instanceof Error ? e.message : "Kitap kataloğa eklenemedi."); }\n    finally { setSaving(false); }\n  }\n\n  async function createShare() {
    if (!user) { router.push("/login"); return; }
    if (!selectedBook) { setError("Paylaşmak istediğin kitabı seç."); return; }
    setSaving(true);
    setError("");
    try {
      await api("/api/book-shares", { method: "POST", body: { bookId: selectedBook, shareType: "LOAN", description, conditionDescription: condition } });
      setShowForm(false);
      setSelectedBook(null);
      setDescription("");
      setCondition("");
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Paylaşım oluşturulamadı."); }
    finally { setSaving(false); }
  }

  return (
    <Screen>
      <Heading title="Kitap Paylaşımı" subtitle="Başkalarının okuyabilmesi için kitaplarını paylaş." />
      <View style={styles.filters}>\n        <Text onPress={() => setView("discover")} style={[styles.filter, view === "discover" && styles.activeFilter]}>Keşfet</Text>\n        <Text onPress={() => user ? setView("mine") : router.push("/login")} style={[styles.filter, view === "mine" && styles.activeFilter]}>Paylaşımlarım</Text>\n      </View>\n      {view === "mine" ? <ActionButton title={showForm ? "Paylaşım formunu kapat" : "＋ Yeni kitap paylaş"} onPress={() => user ? setShowForm(!showForm) : router.push("/login")} /> : null}
      {showForm ? (
        <Card>
          <Text style={styles.formTitle}>Kitap seç</Text>
          {books.length === 0 ? <Empty message="Önce kitap kataloğunda bir kitap bulunmalı." /> : null}
          {books.map(book => (
            <Pressable key={book.id} onPress={() => setSelectedBook(book.id)} style={[styles.bookChoice, selectedBook === book.id && styles.bookSelected]}>
              <Text style={styles.choiceTitle}>{book.title}</Text>
              <Text style={styles.choiceAuthor}>{book.author}</Text>
            </Pressable>
          ))}
          <ActionButton title={showBookForm ? "Yeni kitap formunu kapat" : "Kitap katalogda yok mu? Yeni kitap ekle"} onPress={() => setShowBookForm(!showBookForm)} secondary />\n          {showBookForm ? (\n            <>\n              <Text style={styles.formTitle}>Kataloğa yeni kitap ekle</Text>\n              <Field value={newTitle} onChangeText={setNewTitle} placeholder="Kitap adı" />\n              <Field value={newAuthor} onChangeText={setNewAuthor} placeholder="Yazar" />\n              <Field value={newDescription} onChangeText={setNewDescription} placeholder="Kitap açıklaması" />\n              <ActionButton title={saving ? "Ekleniyor..." : "Kitabı kataloğa ekle"} onPress={createBook} disabled={saving} />\n            </>\n          ) : null}\n          <Field value={condition} onChangeText={setCondition} placeholder="Kitabın durumu (isteğe bağlı)" />
          <Field value={description} onChangeText={setDescription} placeholder="Paylaşım açıklaması" />
          <ActionButton title={saving ? "Kaydediliyor..." : "Kitabımı paylaş"} onPress={createShare} disabled={saving || !selectedBook} />
        </Card>
      ) : null}
      {loading ? <Loading /> : null}
      {error ? <ErrorText message={error} /> : null}
      {!loading && shares.length === 0 ? <Empty message={view === "mine" ? "Henüz kitap paylaşımın bulunmuyor." : "Şu anda aktif kitap paylaşımı bulunmuyor."} /> : null}
      {shares.map(share => (
        <Card key={share.id}>
          <View style={styles.row}>
            {share.bookCoverImageUrl ? <Image source={{ uri: mediaUrl(share.bookCoverImageUrl) }} style={styles.cover} /> : <View style={styles.placeholder}><Text style={styles.placeholderText}>▤</Text></View>}
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{share.bookTitle}</Text>
              <Text style={styles.author}>{share.bookAuthor}</Text>
              <Text style={styles.owner}>{share.userFirstName} {share.userLastName}</Text>
            </View>
          </View>
          {share.conditionDescription ? <Text style={styles.detail}>Durum: {share.conditionDescription}</Text> : null}
          {share.description ? <Text style={styles.detail}>{share.description}</Text> : null}
          {user && user.id !== share.userId ? <ActionButton title="Ödünç alma isteği gönder" onPress={async () => {
            try { await api(`/api/borrowings/shares/${share.id}/request`, { method: "POST" }); setError(""); }
            catch (e) { setError(e instanceof Error ? e.message : "İstek gönderilemedi."); }
          }} /> : null}
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({\n  filters: { flexDirection: "row", backgroundColor: theme.colors.primarySoft, borderRadius: 12, padding: 4, marginBottom: 16 },\n  filter: { flex: 1, textAlign: "center", color: theme.colors.muted, paddingVertical: 10, fontSize: 12, fontWeight: "700" },\n  activeFilter: { color: theme.colors.primary, backgroundColor: theme.colors.surface, borderRadius: 9 },
  row: { flexDirection: "row", alignItems: "center" },
  cover: { width: 62, height: 82, borderRadius: 8, marginRight: 13 },
  placeholder: { width: 62, height: 82, borderRadius: 8, marginRight: 13, backgroundColor: theme.colors.primarySoft, alignItems: "center", justifyContent: "center" },
  placeholderText: { color: theme.colors.primary, fontSize: 24 },
  title: { color: theme.colors.text, fontWeight: "800", fontSize: 15 },
  author: { color: theme.colors.muted, fontSize: 12, marginTop: 4 },
  owner: { color: theme.colors.primary, fontSize: 11, fontWeight: "700", marginTop: 7 },
  detail: { color: theme.colors.muted, fontSize: 12, lineHeight: 18, marginTop: 10 },
  formTitle: { color: theme.colors.primary, fontWeight: "800", fontSize: 16, marginBottom: 10 },
  bookChoice: { borderWidth: 1, borderColor: theme.colors.border, borderRadius: 10, padding: 10, marginBottom: 8 },
  bookSelected: { borderColor: theme.colors.primary, backgroundColor: theme.colors.primarySoft },
  choiceTitle: { color: theme.colors.text, fontWeight: "700" },
  choiceAuthor: { color: theme.colors.muted, fontSize: 12, marginTop: 3 }
});
