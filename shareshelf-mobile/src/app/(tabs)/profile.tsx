import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { Screen } from "../../components/Screen";
import { ActionButton, Card, Heading } from "../../components/UI";
import { theme } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";

export default function ProfileScreen() {
  const { user, logout } = useAuth();

  if (!user) {
    return (
      <Screen>
        <Heading title="Profilim" subtitle="Kitaplığını, paylaşımlarını ve hesap bilgilerini tek yerden yönet." />
        <Card><Text style={styles.message}>Profil bilgilerini görüntülemek ve kitap paylaşmak için hesabına giriş yap.</Text><ActionButton title="Giriş yap veya kayıt ol" onPress={() => router.push("/login")} /></Card>
      </Screen>
    );
  }

  return (
    <Screen>
      <Heading title="Profilim" subtitle="ShareShelf hesabın" />
      <Card>
        <View style={styles.avatar}><Text style={styles.avatarText}>{user.firstName.slice(0, 1).toLocaleUpperCase("tr-TR")}</Text></View>
        <Text style={styles.name}>{user.firstName} {user.lastName}</Text>
        <Text style={styles.email}>{user.email}</Text>
      </Card>
      <Card>
        <Text style={styles.section}>Hesap</Text>
        <ActionButton title="Kitap paylaşımı alanı" onPress={() => router.push("/(tabs)/shares")} secondary />
        <ActionButton title="Ödünç işlemlerim" onPress={() => router.push("/(tabs)/borrowings")} secondary />
        <ActionButton title="Çıkış yap" onPress={() => { logout(); router.replace("/(tabs)"); }} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: theme.colors.primarySoft, alignItems: "center", justifyContent: "center", alignSelf: "center", marginBottom: 12 },
  avatarText: { color: theme.colors.primary, fontSize: 25, fontWeight: "800" },
  name: { color: theme.colors.primary, textAlign: "center", fontWeight: "800", fontSize: 19 },
  email: { color: theme.colors.muted, textAlign: "center", marginTop: 5, fontSize: 13 },
  message: { color: theme.colors.muted, fontSize: 13, lineHeight: 20 },
  section: { color: theme.colors.primary, fontWeight: "800", fontSize: 16, marginBottom: 8 }
});
