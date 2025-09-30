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
import DateTimePicker from "@react-native-community/datetimepicker";

export default function Signup() {
  const router = useRouter();
  const addUser = useSignupStore((s) => s.addUser);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSignup = () => {
    if (!name.trim() || !email.trim() || !password) {
      Alert.alert(
        "Incomplete form",
        "Please fill out name, email, and password!"
      );
      return;
    }

    addUser({
      id: Date.now().toString(),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
    });

    Alert.alert("Success", "Account created successfully.", [
      {
        text: "OK",
        onPress: () => router.replace("/"),
      },
    ]);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" backgroundColor="#0e3b4b" />

      <View style={styles.contentWrapper}>
        <Text style={styles.title}>Create Account</Text>
        <TextInput
          placeholder="Name"
          placeholderTextColor="#a2a7bd"
          keyboardType="default"
          autoCapitalize="words"
          style={styles.input}
          value={name}
          onChangeText={setName}
        />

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

        <TouchableOpacity
          style={styles.signupButton}
          activeOpacity={0.85}
          onPress={handleSignup}
        >
          <Text style={styles.signupText}>SIGN UP</Text>
        </TouchableOpacity>

        <Text style={styles.loginText}>
          Already have an account?{" "}
          <Link href="/" style={styles.linkText}>
            Login here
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
    minHeight: 52,
    borderRadius: 24,
    backgroundColor: "#3c4a69",
    paddingHorizontal: 18,
    color: "#eef1f6",
    marginBottom: 18,
    justifyContent: "center",
  },
  signupButton: {
    width: "70%",
    height: 56,
    backgroundColor: "#CA1551",
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
    marginTop: 25,
  },
  signupText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  loginText: {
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
