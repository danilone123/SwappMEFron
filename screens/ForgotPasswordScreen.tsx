import React, { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import axios from 'axios';
import { executeValidations } from '../utils/Utils';
import { updateUserPassword } from '../hooks/createUserHook';

type ValidationResult = { valid: boolean; description: string };
type ForgotPasswordFormProps = { navigation: any };

const ForgetPasswordForm: React.FC<ForgotPasswordFormProps> = ({ navigation }) => {
  const updatePasswordMutation = updateUserPassword();
  const [email, setEmail] = useState('');
  const [validations, setValidations] = useState<Record<string, ValidationResult>>({});
  const isSubmitting = updatePasswordMutation.isPending;

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
      return;
    }

    navigation.navigate('Login');
  };

  const submit = useCallback(async () => {
    const results = executeValidations({
      email: [
        { value: email, type: 'regex', regex: /^[^\s]+$/, description: 'Este campo no acepta espacios.' },
        { value: email, type: 'empty', description: 'Ingresa tu correo o nombre de usuario.' },
      ],
    });
    setValidations(results);
    if (Object.keys(results).length) return;

    try {
      const response = await updatePasswordMutation.mutateAsync({ username: email.trim() });
      if (response.status === 200) {
        Alert.alert('Código enviado', 'Revisa tu correo e ingresa el código para restablecer tu contraseña.', [
          { text: 'Continuar', onPress: () => navigation.navigate('ResetPassword', { email: email.trim() }) },
        ]);
      }
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message ?? 'No pudimos enviar el código. Inténtalo de nuevo.'
        : 'No pudimos enviar el código. Inténtalo de nuevo.';
      Alert.alert('Algo salió mal', message);
    }
  }, [email, navigation, updatePasswordMutation]);

  const errorMessage = useMemo(() => {
    const validation = validations.email;
    return validation && !validation.valid ? validation.description : null;
  }, [validations]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView style={styles.keyboardAvoidingView} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFEFA" />
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <TouchableOpacity style={styles.backButton} onPress={handleBack} accessibilityRole="button" accessibilityLabel="Volver a iniciar sesión">
            <Feather name="arrow-left" size={21} color="#112A2A" />
          </TouchableOpacity>

          <View style={styles.brandRow} accessibilityRole="header">
          <View style={styles.brandMark}><Text style={styles.brandMarkText}>↔</Text></View>
          <Text style={styles.brandText}>swapp<Text style={styles.brandAccent}>me</Text></Text>
        </View>

          <View style={styles.heroCard} accessible accessibilityLabel="Recuperación de contraseña">
          <View style={styles.heroOrbOne} /><View style={styles.heroOrbTwo} />
          <Text style={styles.heroIcon}>✦</Text>
          <Text style={styles.heroCopy}>Te ayudamos{`\n`}a volver a entrar.</Text>
        </View>

          <Text style={styles.title}>Recupera tu{`\n`}contraseña.</Text>
          <Text style={styles.subtitle}>Te enviaremos un código de verificación para que puedas crear una nueva contraseña.</Text>

          <View style={styles.fieldGroup}>
          <Text style={styles.label}>EMAIL O NOMBRE DE USUARIO</Text>
          <View style={[styles.inputShell, !!errorMessage && styles.inputShellError]}>
            <Feather name="mail" size={18} color="#71807A" />
            <TextInput
              style={styles.input}
              placeholder="tu@email.com"
              placeholderTextColor="#8A9791"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              value={email}
              onChangeText={text => { setEmail(text); if (errorMessage) setValidations({}); }}
              editable={!isSubmitting}
              accessibilityLabel="Correo electrónico o nombre de usuario"
              returnKeyType="go"
              onSubmitEditing={submit}
            />
          </View>
          {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}
        </View>

          <TouchableOpacity style={[styles.primaryButton, isSubmitting && styles.primaryButtonDisabled]} onPress={submit} disabled={isSubmitting} accessibilityRole="button" accessibilityLabel="Enviar código">
          {isSubmitting ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.primaryButtonText}>Enviar código</Text>}
        </TouchableOpacity>

          <Text style={styles.helperText}>El código llegará al correo asociado a tu cuenta.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ForgetPasswordForm;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFEFA' },
  keyboardAvoidingView: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: 24, paddingTop: Platform.OS === 'android' ? 18 : 10, paddingBottom: 34 },
  backButton: { alignItems: 'center', height: 44, justifyContent: 'center', marginLeft: -10, width: 44 },
  brandRow: { alignItems: 'center', flexDirection: 'row', marginBottom: 20, marginTop: 2 },
  brandMark: { alignItems: 'center', backgroundColor: '#FF705E', borderRadius: 10, height: 32, justifyContent: 'center', marginRight: 8, width: 32 },
  brandMarkText: { color: '#FFFFFF', fontSize: 19, fontWeight: '700', lineHeight: 22 },
  brandText: { color: '#112A2A', fontSize: 24, fontWeight: '700', letterSpacing: -1.1 }, brandAccent: { color: '#FF705E' },
  heroCard: { backgroundColor: '#C9F3DF', borderRadius: 22, height: 134, justifyContent: 'space-between', marginBottom: 29, overflow: 'hidden', padding: 19 },
  heroOrbOne: { backgroundColor: '#B0E8D0', borderRadius: 60, height: 120, opacity: .75, position: 'absolute', right: -31, top: -38, width: 120 },
  heroOrbTwo: { backgroundColor: '#DDF9EA', borderRadius: 45, bottom: -40, height: 88, left: 67, position: 'absolute', width: 88 },
  heroIcon: { color: '#3E7968', fontSize: 33, fontWeight: '700' }, heroCopy: { color: '#112A2A', fontSize: 19, fontWeight: '700', letterSpacing: -.5, lineHeight: 22, textAlign: 'right' },
  title: { color: '#112A2A', fontSize: 34, fontWeight: '700', letterSpacing: -1.35, lineHeight: 36 },
  subtitle: { color: '#64736D', fontSize: 15, lineHeight: 21, marginBottom: 28, marginTop: 11 },
  fieldGroup: { marginBottom: 18 }, label: { color: '#65746D', fontSize: 11, fontWeight: '700', letterSpacing: 1.05, marginBottom: 7 },
  inputShell: { alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: '#DCE5DF', borderRadius: 13, borderWidth: 1, flexDirection: 'row', height: 54, paddingHorizontal: 15 }, inputShellError: { borderColor: '#B84235' },
  input: { color: '#112A2A', flex: 1, fontSize: 16, height: '100%', marginLeft: 10, paddingVertical: 0 }, errorText: { color: '#B84235', fontSize: 12, marginTop: 7 },
  primaryButton: { alignItems: 'center', backgroundColor: '#FF705E', borderRadius: 13, elevation: 2, height: 54, justifyContent: 'center', shadowColor: '#C64E3D', shadowOffset: { width: 0, height: 5 }, shadowOpacity: .24, shadowRadius: 6 }, primaryButtonDisabled: { opacity: .68 }, primaryButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  helperText: { color: '#74827C', fontSize: 12, lineHeight: 18, marginTop: 17, textAlign: 'center' },
});
