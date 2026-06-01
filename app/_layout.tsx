import { LogBox, Platform, View } from "react-native";
import { Slot } from "expo-router";
import { Poppins_300Light, useFonts } from "@expo-google-fonts/poppins";
import { Inter_400Regular, Inter_300Light } from "@expo-google-fonts/inter";
import Head from "expo-router/head";

LogBox.ignoreLogs(["props.pointerEvents is deprecated. Use style.pointerEvents"]);

export default function HomeLayout() {
  useFonts({
    Poppins_300Light,
    Inter_400Regular,
    Inter_300Light,
  });
  return (
    <View style={{ flex: 1, backgroundColor: "#FAFAFB" }}>
      {Platform.OS === "web" && (
        <Head>
          <title>Appwrite + React Native</title>
        </Head>
      )}
      <Slot />
    </View>
  );
}
