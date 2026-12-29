import React from "react";
import { View, Text, TextInput } from "react-native";
import { formStyles as s } from "./FormStyles";

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  numeric?: boolean;
  multiline?: boolean;
};

export default function FormField({
  label,
  value,
  onChange,
  placeholder,
  numeric = false,
  multiline = false,
}: Props) {
  return (
    <View>
      <Text style={s.label}>{label}</Text>

      <TextInput
        style={[s.input, multiline && s.multiline]}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor="#858BA3"
        keyboardType={numeric ? "numeric" : "default"}
        multiline={multiline}
      />
    </View>
  );
}