import { supabase } from "@/utils/supabase";
import * as Notification from "expo-notifications";
import React, { useEffect } from "react";
import { Alert, Button, StyleSheet, Text, View } from "react-native";

Notification.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

async function sendNotification(success: boolean) {
  await Notification.scheduleNotificationAsync({
    content: {
      title: success ? "User Added ✅" : "Insert Failed ❌",
      body: success
        ? "A new user record was successfully inserted."
        : "Failed to insert user record.",
    },
    trigger: null,
  });
}

const Index = () => {
  useEffect(() => {
    const channel = supabase
      .channel("users-change")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "users" },
        (payload) => {
          sendNotification(true);
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const addData = async () => {
    try {
      const { error } = await supabase.from("users").insert([
        {
          first: "Napoleon",
          last: "Bonaparte",
          birth: 1769,
        },
      ]);

      if (error) {
        sendNotification(false);
      } else {
        sendNotification(true);
      }

      Alert.alert("Success", "Data successfully added");
    } catch (error: any) {
      Alert.alert("Error", error?.message ?? "Failed to add data");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Supabase connection test</Text>
      <Button title="Add Data" onPress={addData} />
    </View>
  );
};

export default Index;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: "#f5f7fb",
  },
  title: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 16,
    color: "#1f2937",
  },
});
