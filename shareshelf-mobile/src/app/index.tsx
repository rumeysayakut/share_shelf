import { useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  Pressable,
  View
} from "react-native";
import { theme } from "../constants/theme";

const navigation = [
  { label: "Keşfet", symbol: "⌕" },
  { label: "Paylaş", symbol: "+" },
  { label: "Topluluk", symbol: "♧" },
  { label: "Ödünçler", symbol: "↔" },
  { label: "Profil", symbol: "♙" }
];

export default function HomeScreen() {
  const [activeTab, setActiveTab] = useState("Keşfet");
  const [search, setSearch] = useState("");

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.page}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          <View style={styles.header}>
            <Text style={styles.logo}>
              Share<Text style={styles.logoAccent}>Shelf</Text>
            </Text>
            <Pressable accessibilityRole="button" style={styles.avatar}>
              <Text style={styles.avatarText}>S</Text>
            </Pressable>
          </View>

          <View style={styles.hero}>
            <Text style={styles.eyebrow}>KİTAPSEVERLERİN BULUŞMA NOKTASI</Text>
            <Text style={styles.heroTitle}>
              Paylaş, keşfet,{"\n"}
              <Text style={styles.heroAccent}>birlikte oku.</Text>
            </Text>
            <Text style={styles.heroDescription}>
              Okuduğun kitaplara yeni okuyucular bul, yeni hikâyeler keşfet ve
              kitapların etrafında bir topluluğa katıl.
            </Text>
          </View>

          <View style={styles.searchBox}>
            <Text style={styles.searchSymbol}>⌕</Text>
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Kitap veya yazar ara"
              placeholderTextColor={theme.colors.muted}
              style={styles.searchInput}
              returnKeyType="search"
            />
          </View>

          <View style={styles.sectionHeading}>
            <View>
              <Text style={styles.sectionTitle}>Kitapları Keşfet</Text>
              <Text style={styles.sectionDescription}>
                Yeni bir hikâyeye yer aç.
              </Text>
            </View>
            <Text style={styles.sectionAction}>Tümünü gör</Text>
          </View>

          <View style={styles.noticeCard}>
            <View style={styles.noticeIcon}>
              <Text style={styles.noticeIconText}>▤</Text>
            </View>
            <Text style={styles.noticeTitle}>Kitaplar burada listelenecek</Text>
            <Text style={styles.noticeDescription}>
              Bu ekranı bir sonraki aşamada ShareShelf sunucusundaki gerçek
              kitap verilerine bağlayacağız.
            </Text>
          </View>

          <View style={styles.premiumCard}>
            <Text style={styles.premiumEyebrow}>SHARESHELF SEÇKİSİ</Text>
            <Text style={styles.premiumTitle}>Premium Koleksiyonlar</Text>
            <Text style={styles.premiumDescription}>
              Özenle hazırlanan dijital kitap seçkilerini keşfet.
            </Text>
            <Pressable style={styles.premiumLink}>
              <Text style={styles.premiumLinkText}>Koleksiyonları keşfet  →</Text>
            </Pressable>
          </View>
        </ScrollView>

        <View style={styles.bottomBar}>
          {navigation.map((item) => {
            const active = activeTab === item.label;
            return (
              <Pressable
                key={item.label}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => setActiveTab(item.label)}
                style={styles.navItem}
              >
                <Text style={[styles.navSymbol, active && styles.navSymbolActive]}>
                  {item.symbol}
                </Text>
                <Text style={[styles.navLabel, active && styles.navLabelActive]}>
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background
  },
  page: {
    flex: 1
  },
  content: {
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 28
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 38
  },
  logo: {
    color: theme.colors.primary,
    fontSize: 27,
    fontWeight: "800",
    letterSpacing: -1
  },
  logoAccent: {
    color: theme.colors.accent
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: theme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center"
  },
  avatarText: {
    color: theme.colors.primary,
    fontSize: 17,
    fontWeight: "700"
  },
  hero: {
    marginBottom: 24
  },
  eyebrow: {
    color: theme.colors.accent,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.3,
    marginBottom: 12
  },
  heroTitle: {
    color: theme.colors.primary,
    fontSize: 37,
    lineHeight: 44,
    fontWeight: "800",
    letterSpacing: -1.2
  },
  heroAccent: {
    color: theme.colors.accent
  },
  heroDescription: {
    color: theme.colors.muted,
    fontSize: 14,
    lineHeight: 22,
    marginTop: 12
  },
  searchBox: {
    height: 54,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.medium,
    marginBottom: 30
  },
  searchSymbol: {
    color: theme.colors.primary,
    fontSize: 25,
    marginRight: 10
  },
  searchInput: {
    flex: 1,
    color: theme.colors.text,
    fontSize: 14
  },
  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 15
  },
  sectionTitle: {
    color: theme.colors.primary,
    fontSize: 20,
    fontWeight: "800"
  },
  sectionDescription: {
    color: theme.colors.muted,
    fontSize: 12,
    marginTop: 4
  },
  sectionAction: {
    color: theme.colors.accent,
    fontSize: 12,
    fontWeight: "700"
  },
  noticeCard: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.large,
    padding: 22,
    alignItems: "center",
    marginBottom: 24
  },
  noticeIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: theme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 13
  },
  noticeIconText: {
    color: theme.colors.primary,
    fontSize: 25
  },
  noticeTitle: {
    color: theme.colors.text,
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 7
  },
  noticeDescription: {
    color: theme.colors.muted,
    fontSize: 12,
    lineHeight: 19,
    textAlign: "center"
  },
  premiumCard: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.large,
    padding: 23
  },
  premiumEyebrow: {
    color: "#E8C99A",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.4,
    marginBottom: 12
  },
  premiumTitle: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "800",
    marginBottom: 8
  },
  premiumDescription: {
    color: "#E8EEE9",
    fontSize: 13,
    lineHeight: 20
  },
  premiumLink: {
    alignSelf: "flex-start",
    marginTop: 17
  },
  premiumLinkText: {
    color: "#E8C99A",
    fontSize: 13,
    fontWeight: "700"
  },
  bottomBar: {
    flexDirection: "row",
    backgroundColor: theme.colors.surface,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingTop: 9,
    paddingBottom: 12
  },
  navItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  navSymbol: {
    color: theme.colors.muted,
    fontSize: 21,
    marginBottom: 3
  },
  navSymbolActive: {
    color: theme.colors.primary
  },
  navLabel: {
    color: theme.colors.muted,
    fontSize: 10,
    fontWeight: "500"
  },
  navLabelActive: {
    color: theme.colors.primary,
    fontWeight: "800"
  }
});
