import { useEffect, useState } from "react";
import { router } from "expo-router";
import { StyleSheet, Text } from "react-native";
import { Screen } from "../components/Screen";
import { ActionButton, ErrorText, Field, Heading } from "../components/UI";
import { theme } from "../constants/theme";
import { useAuth } from "../context/AuthContext";

export default function LoginScreen() {
  const { login, register, user } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    setError("");
    setBusy(true);
    try {
      if (mode === "login") await login(email.trim(), password);
      else await register(firstName.trim(), lastName.trim(), email.trim(), password);
      router.replace("/(tabs)/profile");
    } catch (e) {
      setError(e instanceof Error ? e.message : "İşlem tamamlanamadı.");
    } finally { setBusy(false); }
  }

  useEffect(() => { if (user) router.replace("/(tabs)/profile"); }, [user]);

  return (
    <Screen>
      <Text style={styles.logo}>Share<Text style={styles.accent}>Shelf</Text></Text>
      <Heading title={mode === "login" ? "Tekrar hoş geldin" : "ShareShelf'e katıl"} subtitle={mode === "login" ? "Hesabına giriş yap." : "Kitap paylaşmaya başlamak için hesabını oluştur."} />
      {mode === "register" ? <>
        <Field value={firstName} onChangeText={setFirstName} placeholder="Adın" />
        <Field value={lastName} onChangeText={setLastName} placeholder="Soyadın" />
      </> : null}
      <Field value={email} onChangeText={setEmail} placeholder="E-posta adresin" keyboardType="email-address" />
      <Field value={password} onChangeText={setPassword} placeholder="Şifren" secureTextEntry />
      {error ? <ErrorText message={error} /> : null}
      <ActionButton title={busy ? "Lütfen bekle..." : mode === "login" ? "Giriş yap" : "Kayıt ol"} onPress={submit} disabled={busy || !email || !password || (mode === "register" && (!firstName || !lastName))} />
      <ActionButton title={mode === "login" ? "Hesabın yok mu? Kayıt ol" : "Zaten hesabın var mı? Giriş yap"} onPress={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }} secondary />
      <ActionButton title="Keşfetmeye dön" onPress={() => router.replace("/(tabs)")} secondary />
    </Screen>
  );
}

const styles = StyleSheet.create({ logo: { color: theme.colors.primary, fontSize: 28, fontWeight: "900", marginBottom: 38 }, accent: { color: theme.colors.accent } });
