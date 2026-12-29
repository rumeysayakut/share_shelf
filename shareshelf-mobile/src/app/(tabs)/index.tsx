import { useEffect, useMemo, useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { Screen } from "../../components/Screen";
import { Card, Empty, ErrorText, Field, Heading, Loading } from "../../components/UI";
import { theme } from "../../constants/theme";
import { api, mediaUrl } from "../../services/api";
import { Book } from "../../types";

export default function DiscoverScreen() {
  const [books, setBooks] = useState<Book[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadBooks() {
    setLoading(true);
    setError("");
    try { setBooks(await api<Book[]>("/api/books")); }
    catch (e) { setError(e instanceof Error ? e.message : "Kitaplar yüklenemedi."); }
    finally { setLoading(false); }
  }

  useEffect(() => { loadBooks(); }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("tr-TR");
    if (!query) return books;
    return books.filter(book => `${book.title} ${book.author}`.toLocaleLowerCase("tr-TR").includes(query));
  }, [books, search]);

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.logo}>Share<Text style={styles.accent}>Shelf</Text></Text>
        <Pressable onPress={() => router.push("/login")} style={styles.loginPill}><Text style={styles.loginText}>Giriş yap</Text></Pressable>
      </View>
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>KİTAPSEVERLERİN BULUŞMA NOKTASI</Text>
        <Text style={styles.heroTitle}>Paylaş, keşfet,{"\n"}<Text style={styles.accent}>birlikte oku.</Text></Text>
        <Text style={styles.heroText}>Okuduğun kitaplara yeni okuyucular bul, yeni hikâyeler keşfet.</Text>
      </View>
      <Field value={search} onChangeText={setSearch} placeholder="Kitap veya yazar ara" />
      <Heading title="Kitapları Keşfet" subtitle="ShareShelf kitaplığındaki kitaplar" />
      {loading ? <Loading /> : null}
      {error ? <ErrorText message={error} /> : null}
      {!loading && !error && filtered.length === 0 ? <Empty message={books.length === 0 ? "Henüz listelenecek kitap bulunmuyor." : "Aramana uygun kitap bulunamadı."} /> : null}
      {filtered.map(book => (
        <Card key={book.id}>
          <View style={styles.bookRow}>
            {book.coverImageUrl ? <Image source={{ uri: mediaUrl(book.coverImageUrl) }} style={styles.cover} /> : <View style={styles.coverPlaceholder}><Text style={styles.coverSymbol}>▤</Text></View>}
            <View style={styles.bookInfo}>
              <Text style={styles.bookTitle}>{book.title}</Text>
              <Text style={styles.bookAuthor}>{book.author}</Text>
              {book.publicationYear ? <Text style={styles.bookMeta}>{book.publicationYear}</Text> : null}
            </View>
          </View>
          {book.description ? <Text style={styles.description} numberOfLines={3}>{book.description}</Text> : null}
        </Card>
      ))}
      <Pressable style={styles.premium} onPress={() => router.push("/(tabs)/premium")}>
        <Text style={styles.premiumEyebrow}>SHARESHELF SEÇKİSİ</Text>
        <Text style={styles.premiumTitle}>Premium Koleksiyonlar</Text>
        <Text style={styles.premiumText}>Özenle hazırlanan dijital kitap seçkilerini keşfet.</Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 28 },
  logo: { color: theme.colors.primary, fontSize: 27, fontWeight: "900", letterSpacing: -1 },
  accent: { color: theme.colors.accent },
  loginPill: { paddingHorizontal: 15, paddingVertical: 9, borderRadius: 20, backgroundColor: theme.colors.primarySoft },
  loginText: { color: theme.colors.primary, fontWeight: "700", fontSize: 12 },
  hero: { marginBottom: 22 },
  eyebrow: { color: theme.colors.accent, fontSize: 10, fontWeight: "800", letterSpacing: 1.2, marginBottom: 10 },
  heroTitle: { color: theme.colors.primary, fontSize: 36, lineHeight: 43, fontWeight: "900", letterSpacing: -1 },
  heroText: { color: theme.colors.muted, fontSize: 14, lineHeight: 21, marginTop: 10 },
  bookRow: { flexDirection: "row", alignItems: "center" },
  cover: { width: 66, height: 88, borderRadius: 8, backgroundColor: theme.colors.primarySoft },
  coverPlaceholder: { width: 66, height: 88, borderRadius: 8, backgroundColor: theme.colors.primarySoft, alignItems: "center", justifyContent: "center" },
  coverSymbol: { color: theme.colors.primary, fontSize: 26 },
  bookInfo: { flex: 1, marginLeft: 13 },
  bookTitle: { color: theme.colors.text, fontWeight: "800", fontSize: 15, marginBottom: 5 },
  bookAuthor: { color: theme.colors.muted, fontSize: 13 },
  bookMeta: { color: theme.colors.muted, fontSize: 11, marginTop: 7 },
  description: { color: theme.colors.muted, fontSize: 12, lineHeight: 18, marginTop: 12 },
  premium: { backgroundColor: theme.colors.primary, borderRadius: 18, padding: 20, marginTop: 10 },
  premiumEyebrow: { color: "#E8C99A", fontWeight: "800", fontSize: 10, letterSpacing: 1.3, marginBottom: 10 },
  premiumTitle: { color: "#FFFFFF", fontSize: 20, fontWeight: "800" },
  premiumText: { color: "#E8EEE9", fontSize: 13, lineHeight: 20, marginTop: 8 },
  premiumLink: { color: "#E8C99A", fontSize: 12, fontWeight: "800", marginTop: 14 }
});
