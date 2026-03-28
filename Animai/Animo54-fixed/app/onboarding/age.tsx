import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import DateTimePicker, {
  DateTimePickerAndroid,
} from "@react-native-community/datetimepicker";
import { OnboardingStepLayout } from "@/components/onboarding/OnboardingStepLayout";
import { ONBOARDING_THEME as T } from "@/components/onboarding/onboardingTheme";

const KEY_DOG_BIRTHDATE = "@animo54/dog_birthdate";
const KEY_DOG_AGE = "@animo54/dog_age";

export default function OnboardingAgeScreen() {
  const router = useRouter();
  const { dogName } = useLocalSearchParams<{ dogName: string }>();
  const name = dogName ?? "";

  const [selectedBirthdate, setSelectedBirthdate] = useState<Date | null>(null);
  const [pickerDate, setPickerDate] = useState<Date>(new Date());

  useEffect(() => {
    AsyncStorage.getItem(KEY_DOG_BIRTHDATE).then((raw) => {
      if (!raw) return;
      const parsed = new Date(raw);
      if (Number.isNaN(parsed.getTime())) return;
      setSelectedBirthdate(parsed);
      setPickerDate(parsed);
    });
  }, []);

  const displayedDate = useMemo(() => {
    if (!selectedBirthdate) return "Choisissez une date ci-dessous";
    return selectedBirthdate.toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  }, [selectedBirthdate]);

  const handlePickAndroidDate = () => {
    DateTimePickerAndroid.open({
      value: selectedBirthdate ?? pickerDate,
      mode: "date",
      is24Hour: true,
      maximumDate: new Date(),
      onChange: (_event, date) => {
        if (!date) return;
        setPickerDate(date);
        setSelectedBirthdate(date);
      },
    });
  };

  const handleContinue = async () => {
    if (!selectedBirthdate) return;
    const isoBirthdate = selectedBirthdate.toISOString();
    await AsyncStorage.setItem(KEY_DOG_BIRTHDATE, isoBirthdate);
    await AsyncStorage.setItem(
      KEY_DOG_AGE,
      selectedBirthdate.toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    );
    router.replace({
      pathname: "/onboarding/breed",
      params: { dogName: name },
    });
  };

  if (!name) {
    return (
      <OnboardingStepLayout
        stepProgress={{ current: 2, total: 15 }}
        hero="calendar"
        title="Prénom manquant"
        subtitle="Retournez une étape pour nous dire comment il s'appelle."
        onBack={() => router.back()}
        continueDisabled={false}
        continueLabel="Retour"
        onContinue={() => router.back()}
      >
        <View />
      </OnboardingStepLayout>
    );
  }

  return (
    <OnboardingStepLayout
      stepProgress={{ current: 2, total: 15 }}
      hero="calendar"
      title="Sa date de naissance ?"
      subtitle="Pour ajuster les conseils à son âge. Une estimation va très bien."
      reassuranceStyle="inline"
      reassurance="Pas la date exacte ? Choisissez une date proche — on s'adapte."
      onBack={() => router.back()}
      continueDisabled={!selectedBirthdate}
      continueLabel="Continuer"
      onContinue={handleContinue}
    >
      <View style={styles.pickerCard}>
        {Platform.OS === "ios" ? (
          <DateTimePicker
            value={selectedBirthdate ?? pickerDate}
            mode="date"
            display="spinner"
            maximumDate={new Date()}
            onChange={(_event, date) => {
              if (!date) return;
              setPickerDate(date);
              setSelectedBirthdate(date);
            }}
            style={styles.iosPicker}
          />
        ) : (
          <Pressable
            style={styles.androidPickerButton}
            onPress={handlePickAndroidDate}
          >
            <Text style={styles.androidPickerButtonText}>
              Ouvrir le calendrier
            </Text>
          </Pressable>
        )}
        <Text style={styles.selectedDateText}>{displayedDate}</Text>
      </View>
    </OnboardingStepLayout>
  );
}

const styles = StyleSheet.create({
  pickerCard: {
    width: "100%",
    backgroundColor: T.backgroundElevated,
    borderWidth: 1.5,
    borderColor: T.border,
    borderRadius: T.radiusLg,
    paddingVertical: 12,
    paddingHorizontal: 12,
    alignItems: "center",
  },
  iosPicker: {
    width: "100%",
    height: 196,
  },
  androidPickerButton: {
    width: "100%",
    backgroundColor: T.mintSoft,
    borderRadius: T.radiusMd,
    paddingVertical: 16,
    alignItems: "center",
    marginBottom: 12,
  },
  androidPickerButtonText: {
    color: T.mintDark,
    fontSize: 16,
    fontWeight: "700",
  },
  selectedDateText: {
    fontSize: 16,
    fontWeight: "700",
    color: T.text,
    marginBottom: 4,
    textAlign: "center",
  },
});
