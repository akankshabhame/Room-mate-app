
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_URL } from "./api";

export async function discoveryApi(
  path: string,
  body?: object | FormData
) {
  const token = await AsyncStorage.getItem("token");

  if (!token) {
    throw new Error("Please log in again.");
  }

  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;

  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
  };

  if (!isFormData) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${API_URL}/api/discovery/${path}`, {
    method: body ? "POST" : "GET",
    headers,
    ...(body
      ? {
          body: isFormData
            ? body
            : JSON.stringify(body),
        }
      : {}),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
}
