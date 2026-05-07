// app/(auth)/sign-in.js

import { useState } from "react";
import { Link, router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { View, Text, ScrollView, Dimensions, Alert, Image } from "react-native";
import { images } from "../../constants";
import { CustomButton, FormField } from "../../components";
import { useGlobalContext } from "../../context/GlobalProvider";

// Import our new client helpers
import { loginUser, getSession } from "../../lib/apiClient";

const SignIn = () => {
  const { setUser, setIsLogged } = useGlobalContext();
  const [isSubmitting, setSubmitting] = useState(false);
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    setSubmitting(true);
    try {
      // 1) Perform the JWT login
      const token = await loginUser(email.trim(), password);
      if (!token) {
        Alert.alert("Login failed", "No token received from server.");
        return;
      }

      // 2) Fetch the user object using that token
      const currentUser = await getSession();
      if (!currentUser) {
        Alert.alert("Login failed", "Failed to validate session.");
        return;
      }

      // 3) Update context and navigate
      setIsLogged(true);
      setUser({ ...currentUser, userType: "member" });
      router.replace("/home");
    } catch (error) {
      console.error("SignIn error:", error);
      const msg =
        error.response?.data ||
        error.message ||
        "An unexpected error occurred.";
      Alert.alert("Login failed", msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView className="bg-primary h-full">
      <ScrollView>
        <View
          className="w-full flex justify-center h-full px-5 my-3"
          style={{
            minHeight: Dimensions.get("window").height - 100,
          }}
        >
          <Image
            source={images.logo}
            resizeMode="contain"
            className="w-full h-[200px]"
          />

          <Text className="text-2xl font-semibold text-white mt-10 font-psemibold">
            Shawke w Sekine sign in
          </Text>

          <FormField
            title="Email"
            value={email}
            onChangeText={setEmail}
            otherStyles="mt-7"
            keyboardType="email-address"
          />

          <FormField
            title="Password"
            value={password}
            onChangeText={setPassword}
            otherStyles="mt-7"
            secureTextEntry
          />

          <CustomButton
            title="Sign In"
            handlePress={handleLogin}
            containerStyles="mt-7"
            isLoading={isSubmitting}
          />

          <View className="flex justify-center pt-5 flex-row gap-2">
            <Text className="text-lg text-gray-100 font-pregular">
              Don't have an account?
            </Text>
            <Link
              href="/sign-up"
              className="text-lg font-psemibold text-secondary"
            >
              Signup
            </Link>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default SignIn;
