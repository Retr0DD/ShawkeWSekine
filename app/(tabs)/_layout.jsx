import { StatusBar } from "expo-status-bar";
import { Redirect, Tabs } from "expo-router";
import { Image, Text, View } from "react-native";

import { icons } from "../../constants";
import { Loader } from "../../components";
import { useGlobalContext } from "../../context/GlobalProvider";

const TabIcon = ({ icon, color, name, focused }) => {
  return (
    <View className="flex items-center justify-center gap-2">
      <Image
        source={icon}
        resizeMode="contain"
        tintColor={color}
        className="w-6 h-6"
      />
      <Text
      numberOfLines={1}
      ellipsizeMode="tail"
        className={`${focused ? "font-psemibold" : "font-pregular"} text-xs`}
        style={{ color: color,width: 90, textAlign: 'center', }}
      >
        {name}
      </Text>
    </View>
  );
};

const TabLayout = () => {
  const { loading, isLogged } = useGlobalContext();

  if (!loading && !isLogged) return <Redirect href="/sign-in" />;

  return (
    <>
      <View style={styles.container}>
        <Tabs
          screenOptions={{
            tabBarActiveTintColor: "#ae9dda",
            tabBarInactiveTintColor: "#CDCDE0",
            tabBarShowLabel: false,
            tabBarStyle: styles.tabBarStyle,
            tabBarItemStyle: {
              paddingTop: 16,
              paddingBottom: 8,
            },
          }}
        >
          <Tabs.Screen
            name="home"
            options={{
              title: "Home",
              headerShown: false,
              tabBarIcon: ({ color, focused }) => (
                <TabIcon
                  icon={icons.home}
                  color={color}
                  name="Home"
                  focused={focused}
                />
              ),
            }}
          />

          {/* <Tabs.Screen
            name="search"
            options={{
              title: "Search",
              headerShown: false,
              tabBarIcon: ({ color, focused }) => (
                <TabIcon
                  icon={icons.search}
                  color={color}
                  name="Search"
                  focused={focused}
                />
              ),
            }}
          /> */}
          <Tabs.Screen
            name="create"
            options={{
              title: "Create",
              headerShown: false,
              tabBarIcon: ({ color, focused }) => (
                <TabIcon
                  icon={icons.plus}
                  color={color}
                  name="Create"
                  focused={focused}
                />
              ),
            }}
          />





          <Tabs.Screen
            name="profile"
            options={{
              title: "Profile",
              headerShown: false,
              tabBarIcon: ({ color, focused }) => (
                <TabIcon
                  icon={icons.profile}
                  color={color}
                  name="Profile"
                  focused={focused}
                />
              ),
            }}
          />
        </Tabs>

        <Loader isLoading={loading} />
        <StatusBar backgroundColor="transparent" style="light" />
      </View>
    </>
  );
};

const styles = {
  container: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "#232429",  // Background color of the entire screen
  },
  tabBarStyle: {
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    backgroundColor: "#707381",  // Semi-transparent background
    borderTopWidth: 0,
    borderTopColor: "#232533",
    height: 89,
  },
};

export default TabLayout;