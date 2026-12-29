import { StyleSheet } from "react-native";

export const formStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0B1020",
  },
  scroll: {
    paddingHorizontal: 24,
    paddingTop: 55,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
    marginBottom: 10,
  },
  heading: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "700",
    flex: 1,
  },
  subtitle: {
    color: "#9299AC",
    fontSize: 14,
    marginBottom: 20,
  },
  label: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
    marginTop: 15,
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#171E33",
    borderWidth: 1,
    borderColor: "#303954",
    borderRadius: 12,
    minHeight: 52,
    paddingHorizontal: 15,
    color: "#FFFFFF",
    fontSize: 15,
  },
  multiline: {
    minHeight: 90,
    textAlignVertical: "top",
    paddingTop: 14,
  },
  options: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#303954",
    backgroundColor: "#171E33",
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  selected: {
    backgroundColor: "#7465F5",
    borderColor: "#9588FF",
  },
  chipText: {
    color: "#A5ABC0",
    fontSize: 14,
  },
  button: {
    backgroundColor: "#7465F5",
    borderRadius: 14,
    minHeight: 55,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 30,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
});