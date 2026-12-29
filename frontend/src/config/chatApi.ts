import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_URL } from "./api";

export async function chatApi(
  path: string,
  body?: object
) {
  const token = await AsyncStorage.getItem("token");

  if (!token) {
    throw new Error("Please log in again.");
  }

  const response = await fetch(
    `${API_URL}/api/chat/${path}`,
    {
      method: body ? "POST" : "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Chat request failed");
  }

  return data;
}