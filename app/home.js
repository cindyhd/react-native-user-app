import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Modal,
  TextInput,
  Platform,
  StatusBar,
  Image,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState, useMemo } from "react";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Picker } from "@react-native-picker/picker";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system";
import { useSignupStore } from "../store/useSignupStore";

function formatDate(iso) {
  if (!iso) return "-";
  try {
    const date = new Date(iso);
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    }).format(date);
  } catch {
    return "-";
  }
}

function UserCard({ user, onEdit, onDelete }) {
  return (
    <View style={styles.card}>
      <View style={{ flex: 1 }}>
        <Text style={styles.cardName}>{user.name}</Text>
        <Text style={styles.cardEmail}>{user.email}</Text>
        {user.gender && (
          <Text style={styles.cardMeta}>{user.gender || "-"}</Text>
        )}
        {(user.birthPlace || user.birthDate) && (
          <Text style={styles.cardMeta}>
            {user.birthPlace || "-"},{" "}
            {user.birthDate ? formatDate(user.birthDate) : "-"}
          </Text>
        )}
      </View>
      <View style={styles.cardActions}>
        <TouchableOpacity
          style={[styles.smallBtn, { backgroundColor: "#2d936c" }]}
          onPress={() => onEdit(user)}
        >
          <Text style={styles.smallBtnText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.smallBtn, { backgroundColor: "#c0392b" }]}
          onPress={() => onDelete(user.id)}
        >
          <Text style={styles.smallBtnText}>Hapus</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function Home() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const isSuperAdmin = params?.superadmin === "1";
  const userId = params?.userId;

  const users = useSignupStore((s) => s.users);
  const updateUser = useSignupStore((s) => s.updateUser);
  const removeUser = useSignupStore((s) => s.removeUser);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [gender, setGender] = useState("");
  const [birthPlace, setBirthPlace] = useState("");
  const [birthDate, setBirthDate] = useState(new Date());
  const [showDate, setShowDate] = useState(false);

  const openEdit = (user) => {
    setEditingId(user.id);
    setName(user.name || "");
    setEmail(user.email || "");
    setGender(user.gender || "");
    setBirthPlace(user.birthPlace || "");
    setBirthDate(user.birthDate ? new Date(user.birthDate) : new Date());
    setModalVisible(true);
  };

  const saveEdit = () => {
    if (!editingId) return;
    updateUser(editingId, {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      gender: gender.trim(),
      birthPlace: birthPlace.trim(),
      birthDate: birthDate.toISOString(),
    });
    setModalVisible(false);
  };

  const doDelete = (id) => {
    removeUser(id);
  };

  if (isSuperAdmin) {
    return (
      <View
        style={[
          styles.container,
          { paddingHorizontal: 16, alignItems: "stretch" },
        ]}
      >
        <Text style={styles.title}>All Users</Text>

        <FlatList
          style={{ flex: 1 }}
          data={users}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <UserCard user={item} onEdit={openEdit} onDelete={doDelete} />
          )}
          ListEmptyComponent={
            <Text style={{ color: "#fff", textAlign: "center" }}>
              No users yet
            </Text>
          }
          contentContainerStyle={{ paddingBottom: 24 }}
        />

        <TouchableOpacity
          style={styles.secondaryButton}
          activeOpacity={0.85}
          onPress={() => router.replace("/")}
        >
          <Text style={styles.buttonText}>Logout</Text>
        </TouchableOpacity>

        <Modal
          visible={modalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Edit User</Text>
              <TextInput
                placeholder="Name"
                placeholderTextColor="#a2a7bd"
                style={styles.modalInput}
                value={name}
                onChangeText={setName}
              />
              <TextInput
                placeholder="Email"
                placeholderTextColor="#a2a7bd"
                autoCapitalize="none"
                keyboardType="email-address"
                style={styles.modalInput}
                value={email}
                onChangeText={setEmail}
              />

              <View style={styles.pickerWrapper}>
                <Text style={styles.pickerLabel}>Gender</Text>
                <Picker
                  selectedValue={gender}
                  onValueChange={setGender}
                  style={{ color: "#eef1f6" }}
                >
                  <Picker.Item label="Select gender" value="" color="#a2a7bd" />
                  <Picker.Item label="Male" value="Male" />
                  <Picker.Item label="Female" value="Female" />
                  <Picker.Item label="Other" value="Other" />
                </Picker>
              </View>

              <TextInput
                placeholder="Birth Place"
                placeholderTextColor="#a2a7bd"
                style={styles.modalInput}
                value={birthPlace}
                onChangeText={setBirthPlace}
              />

              <TouchableOpacity
                style={styles.modalInput}
                activeOpacity={0.7}
                onPress={() => setShowDate(true)}
              >
                <Text style={{ color: "#eef1f6" }}>
                  {formatDate(birthDate.toISOString())}
                </Text>
              </TouchableOpacity>
              {showDate && (
                <DateTimePicker
                  value={birthDate}
                  mode="date"
                  display={Platform.OS === "ios" ? "spinner" : "default"}
                  onChange={(e, d) => {
                    setShowDate(false);
                    if (d) setBirthDate(d);
                  }}
                />
              )}

              <View
                style={{ flexDirection: "row", justifyContent: "flex-end" }}
              >
                <TouchableOpacity
                  style={[
                    styles.smallBtn,
                    { backgroundColor: "#7f8c8d", marginRight: 8 },
                  ]}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.smallBtnText}>Batal</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.smallBtn, { backgroundColor: "#2d936c" }]}
                  onPress={saveEdit}
                >
                  <Text style={styles.smallBtnText}>Simpan</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    );
  }

  // Non-superadmin profile
  const currentUser = useMemo(
    () => users.find((u) => u.id === userId),
    [users, userId]
  );
  const [selfModalVisible, setSelfModalVisible] = useState(false);
  const [pName, setPName] = useState(currentUser?.name ?? "");
  const [pEmail, setPEmail] = useState(currentUser?.email ?? "");
  const [pPassword, setPPassword] = useState(currentUser?.password ?? "");
  const [pGender, setPGender] = useState(currentUser?.gender ?? "");
  const [pBirthPlace, setPBirthPlace] = useState(currentUser?.birthPlace ?? "");
  const [pBirthDate, setPBirthDate] = useState(
    currentUser?.birthDate ? new Date(currentUser.birthDate) : new Date()
  );
  const [pShowDate, setPShowDate] = useState(false);
  const [profileImage, setProfileImage] = useState(
    currentUser?.profileImage ?? null
  );

  const openSelfEdit = () => {
    if (!currentUser) return;
    setPName(currentUser.name || "");
    setPEmail(currentUser.email || "");
    setPPassword(currentUser.password || "");
    setPGender(currentUser.gender || "");
    setPBirthPlace(currentUser.birthPlace || "");
    setPBirthDate(
      currentUser.birthDate ? new Date(currentUser.birthDate) : new Date()
    );
    setProfileImage(currentUser.profileImage || null);
    setSelfModalVisible(true);
  };

  const saveProfile = () => {
    if (!currentUser) return;
    updateUser(currentUser.id, {
      name: pName.trim(),
      email: pEmail.trim().toLowerCase(),
      password: pPassword,
      gender: pGender.trim(),
      birthPlace: pBirthPlace.trim(),
      birthDate: pBirthDate.toISOString(),
      profileImage: profileImage,
    });
    setSelfModalVisible(false);
  };

  const pickImage = async (source) => {
    let result;

    if (source === "camera") {
      const permissionResult =
        await ImagePicker.requestCameraPermissionsAsync();
      if (permissionResult.granted === false) {
        Alert.alert(
          "Permission required",
          "Camera permission is needed to take photos"
        );
        return;
      }
      result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 1,
      });
    } else {
      const permissionResult =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (permissionResult.granted === false) {
        Alert.alert(
          "Permission required",
          "Gallery permission is needed to select photos"
        );
        return;
      }
      result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 1,
      });
    }

    if (!result.canceled) {
      const asset = result.assets[0];
      try {
        const uri = asset.uri;
        const extMatch = uri.match(/\.([a-zA-Z0-9]+)$/);
        const ext = extMatch ? `.${extMatch[1]}` : "";
        const filename = `profile_${currentUser?.id || "user"}_${Date.now()}${ext}`;
        const dest = `${FileSystem.documentDirectory}${filename}`;
        await FileSystem.copyAsync({ from: uri, to: dest });

        setProfileImage(dest);
        if (currentUser) {
          updateUser(currentUser.id, { profileImage: dest });
        }
      } catch (e) {
        Alert.alert("Error", "Failed to save image. Please try again.");
      }
    }
  };

  const showImagePicker = () => {
    Alert.alert("Select Photo", "Choose an option", [
      { text: "Camera", onPress: () => pickImage("camera") },
      { text: "Gallery", onPress: () => pickImage("gallery") },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Profile</Text>

      <View style={styles.profilePhotoContainer}>
        <TouchableOpacity
          style={styles.profilePhotoButton}
          onPress={showImagePicker}
        >
          {profileImage ? (
            <Image source={{ uri: profileImage }} style={styles.profilePhoto} />
          ) : (
            <View style={styles.profilePhotoPlaceholder}>
              <Text style={styles.profilePhotoText}>+</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardName}>{currentUser?.name ?? "-"}</Text>
          <Text style={styles.cardEmail}>{currentUser?.email ?? "-"}</Text>
          {currentUser.gender && (
            <Text style={styles.cardMeta}>{currentUser.gender || "-"}</Text>
          )}
          {(currentUser.birthPlace || currentUser.birthDate) && (
            <Text style={styles.cardMeta}>
              {currentUser.birthPlace || "-"},{" "}
              {currentUser.birthDate ? formatDate(currentUser.birthDate) : "-"}
            </Text>
          )}
        </View>
        <TouchableOpacity
          style={[styles.smallBtn, { backgroundColor: "#2d936c" }]}
          onPress={openSelfEdit}
        >
          <Text style={styles.smallBtnText}>Edit</Text>
        </TouchableOpacity>
      </View>

      <View style={{ flex: 1, paddingTop: 20 }} />

      <TouchableOpacity
        style={styles.secondaryButton}
        activeOpacity={0.85}
        onPress={() => router.replace("/")}
      >
        <Text style={styles.buttonText}>Logout</Text>
      </TouchableOpacity>

      <Modal
        visible={selfModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setSelfModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Edit Profile</Text>
            <TextInput
              placeholder="Name"
              placeholderTextColor="#a2a7bd"
              style={styles.modalInput}
              value={pName}
              onChangeText={setPName}
            />
            <TextInput
              placeholder="Email"
              placeholderTextColor="#a2a7bd"
              autoCapitalize="none"
              keyboardType="email-address"
              style={styles.modalInput}
              value={pEmail}
              onChangeText={setPEmail}
            />
            <TextInput
              placeholder="Password"
              placeholderTextColor="#a2a7bd"
              secureTextEntry
              style={styles.modalInput}
              value={pPassword}
              onChangeText={setPPassword}
            />

            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={pGender}
                onValueChange={setPGender}
                style={{ color: "#eef1f6" }}
              >
                <Picker.Item label="Select gender" value="" color="#a2a7bd" />
                <Picker.Item label="Male" value="Male" />
                <Picker.Item label="Female" value="Female" />
                <Picker.Item label="Other" value="Other" />
              </Picker>
            </View>

            <TextInput
              placeholder="Birth Place"
              placeholderTextColor="#a2a7bd"
              style={styles.modalInput}
              value={pBirthPlace}
              onChangeText={setPBirthPlace}
            />

            <TouchableOpacity
              style={styles.modalInput}
              activeOpacity={0.7}
              onPress={() => setPShowDate(true)}
            >
              <Text style={{ color: "#eef1f6" }}>
                {formatDate(pBirthDate.toISOString())}
              </Text>
            </TouchableOpacity>
            {pShowDate && (
              <DateTimePicker
                value={pBirthDate}
                mode="date"
                display={Platform.OS === "ios" ? "spinner" : "default"}
                onChange={(e, d) => {
                  setPShowDate(false);
                  if (d) setPBirthDate(d);
                }}
              />
            )}

            <View style={{ flexDirection: "row", justifyContent: "flex-end" }}>
              <TouchableOpacity
                style={[
                  styles.smallBtn,
                  { backgroundColor: "#7f8c8d", marginRight: 8 },
                ]}
                onPress={() => setSelfModalVisible(false)}
              >
                <Text style={styles.smallBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.smallBtn, { backgroundColor: "#2d936c" }]}
                onPress={saveProfile}
              >
                <Text style={styles.smallBtnText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    backgroundColor: "#48B3AF",
    paddingHorizontal: 16,
    alignItems: "stretch",
    paddingTop: StatusBar.currentHeight,
  },
  title: {
    fontSize: 32,
    fontWeight: "800",
    color: "#ffffff",
    marginBottom: 24,
    marginTop: 24,
    textAlign: "center",
  },
  profilePhotoContainer: {
    alignItems: "center",
    marginBottom: 24,
  },
  profilePhotoButton: {
    width: 100,
    height: 100,
    borderRadius: 50,
    overflow: "hidden",
  },
  profilePhoto: {
    width: "100%",
    height: "100%",
  },
  profilePhotoPlaceholder: {
    width: "100%",
    height: "100%",
    backgroundColor: "#3c4a69",
    justifyContent: "center",
    alignItems: "center",
  },
  profilePhotoText: {
    color: "#eef1f6",
    fontSize: 32,
    fontWeight: "300",
  },
  button: {
    paddingHorizontal: 24,
    height: 48,
    backgroundColor: "#CA1551",
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryButton: {
    paddingHorizontal: 24,
    height: 48,
    backgroundColor: "#CA1551",
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
    marginBottom: 28,
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: "#3c4a69",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  cardName: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 4,
  },
  cardEmail: {
    color: "#d7deea",
    fontSize: 14,
  },
  cardMeta: {
    color: "#d7deea",
    fontSize: 13,
  },
  cardActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  smallBtn: {
    paddingHorizontal: 12,
    height: 36,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
  smallBtnText: {
    color: "#fff",
    fontWeight: "700",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  modalContent: {
    width: "100%",
    backgroundColor: "#2b2b2b",
    borderRadius: 12,
    padding: 16,
  },
  modalTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 12,
  },
  modalInput: {
    width: "100%",
    height: 48,
    borderRadius: 10,
    backgroundColor: "#3c4a69",
    paddingHorizontal: 12,
    color: "#eef1f6",
    marginBottom: 12,
    justifyContent: "center",
  },
  pickerWrapper: {
    backgroundColor: "#3c4a69",
    borderRadius: 10,
    marginBottom: 12,
  },
  pickerLabel: {
    color: "#eef1f6",
    paddingHorizontal: 12,
    paddingTop: 8,
  },
});
