import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { theme } from "../constants/theme";

export function Heading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.heading}>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

export function Card({ children }: { children: ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

export function ActionButton({ title, onPress, secondary = false, disabled = false }: {
  title: string; onPress: () => void; secondary?: boolean; disabled?: boolean;
}) {
  return (
    <Pressable onPress={onPress} disabled={disabled} style={[styles.button, secondary && styles.secondary, disabled && styles.disabled]}>
      <Text style={[styles.buttonText, secondary && styles.secondaryText]}>{title}</Text>
    </Pressable>
  );
}

export function Field({ value, onChangeText, placeholder, secureTextEntry = false, keyboardType }: {
  value: string; onChangeText: (value: string) => void; placeholder: string; secureTextEntry?: boolean; keyboardType?: "default" | "email-address";
}) {
  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={theme.colors.muted}
      secureTextEntry={secureTextEntry}
      keyboardType={keyboardType}
      autoCapitalize={keyboardType === "email-address" ? "none" : "sentences"}
      style={styles.input}
    />
  );
}

export function Loading() {
  return <ActivityIndicator color={theme.colors.primary} size="large" style={{ marginTop: 28 }} />;
}

export function Empty({ message }: { message: string }) {
  return <Card><Text style={styles.empty}>{message}</Text></Card>;
}

export function ErrorText({ message }: { message: string }) {
  return <Text style={styles.error}>{message}</Text>;
}

const styles = StyleSheet.create({
  heading: { marginBottom: 20 },
  title: { color: theme.colors.primary, fontSize: 27, fontWeight: "800" },
  subtitle: { color: theme.colors.muted, fontSize: 13, marginTop: 6, lineHeight: 20 },
  card: { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderWidth: 1, borderRadius: 18, padding: 16, marginBottom: 12 },
  button: { backgroundColor: theme.colors.primary, paddingVertical: 13, paddingHorizontal: 18, borderRadius: 12, alignItems: "center", marginTop: 10 },
  secondary: { backgroundColor: theme.colors.primarySoft },
  buttonText: { color: "#FFFFFF", fontWeight: "700", fontSize: 14 },
  secondaryText: { color: theme.colors.primary },
  disabled: { opacity: 0.5 },
  input: { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13, fontSize: 14, color: theme.colors.text, marginBottom: 12 },
  empty: { color: theme.colors.muted, textAlign: "center", lineHeight: 21, paddingVertical: 10 },
  error: { color: theme.colors.danger, fontSize: 13, lineHeight: 19, marginBottom: 10 }
});
