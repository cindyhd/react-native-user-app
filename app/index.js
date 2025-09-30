import {
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
} from "react-native";
import { Link, useRouter } from "expo-router";
import { useState } from "react";
import { useSignupStore } from "../store/useSignupStore";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = () => {
    const normalizedEmail = email.trim().toLowerCase();

    if (normalizedEmail === "superadmin@example.com" && password === "admin") {
      router.replace({ pathname: "/home", params: { superadmin: "1" } });
      return;
    }

    const users = useSignupStore.getState().users;
    const user = users.find((u) => u.email === normalizedEmail);

    if (!user) {
      Alert.alert("Account not created yet.");
      return;
    }

    if (user.password !== password) {
      Alert.alert("Login failed: Incorrect email or password.");
      return;
    }

    router.replace({ pathname: "/home", params: { userId: user.id } });
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" backgroundColor="#0e3b4b" />

      <View style={styles.contentWrapper}>
        <Text style={styles.title}>Sign In to UApp</Text>

        <TextInput
          placeholder="Email"
          placeholderTextColor="#a2a7bd"
          keyboardType="email-address"
          autoCapitalize="none"
          style={styles.input}
          value={email}
          onChangeText={setEmail}
        />

        <TextInput
          placeholder="Password"
          placeholderTextColor="#a2a7bd"
          secureTextEntry
          style={styles.input}
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity onPress={() => {}} activeOpacity={0.7}>
          <Text style={styles.forgotText}>Forgot Password?</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.loginButton}
          activeOpacity={0.85}
          onPress={handleLogin}
        >
          <Text style={styles.loginText}>LOGIN</Text>
        </TouchableOpacity>

        <Text style={styles.signupText}>
          Create an account?{" "}
          <Link href="/signup" style={styles.linkText}>
            Sign Up
          </Link>
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#48B3AF",
    alignItems: "center",
    justifyContent: "center",
    paddingTop: StatusBar.currentHeight,
  },
  contentWrapper: {
    width: "86%",
    alignItems: "center",
  },
  title: {
    fontWeight: "800",
    fontSize: 30,
    color: "#CA1551",
    marginBottom: 50,
  },
  input: {
    width: "100%",
    height: 52,
    borderRadius: 24,
    backgroundColor: "#3c4a69",
    paddingHorizontal: 18,
    color: "#eef1f6",
    marginBottom: 18,
  },
  forgotText: {
    color: "#d7deea",
    fontSize: 14,
    marginTop: 4,
    marginBottom: 18,
    textAlign: "center",
  },
  loginButton: {
    width: "70%",
    height: 56,
    backgroundColor: "#CA1551",
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
    marginTop: 25,
  },
  loginText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  signupText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "600",
  },
  linkText: {
    marginLeft: 20,
    color: "#CA1551",
    textDecorationLine: "underline",
    fontWeight: "600",
  },
});
