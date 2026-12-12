import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Keyboard, KeyboardAvoidingView, Platform, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { loginUser } from '../hooks/loginHook';
import { saveTokens, saveUser } from '../servicesSecure/authStorage';
import { savePushToken } from '../services/CreateUserService';
import { registerForPushNotifications } from '../utils/PushNotification';

export type LoginScreenProps = { setIsLoggedIn: React.Dispatch<React.SetStateAction<boolean>>; navigation: any };

const LoginScreen = ({ setIsLoggedIn, navigation }: LoginScreenProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);
  const passwordFocused = useRef(false);
  const loginMutation = loginUser();
  const isSubmitting = loginMutation.isPending;

  useEffect(() => {
    const subscription = Keyboard.addListener('keyboardDidShow', () => {
      if (passwordFocused.current) {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }
    });
    return () => subscription.remove();
  }, []);

  const handleLogin = () => {
    if (!email.trim() || !password) {
      Alert.alert('Completa tus datos', 'Ingresa tu correo y contraseña para continuar.');
      return;
    }
    loginMutation.mutate({ userName: email.trim(), password }, {
      onSuccess: async response => {
        await saveTokens(response.jwtToken, response.refreshToken);
        await saveUser(response.user);
        try {
          const pushToken = await registerForPushNotifications();
          if (pushToken) await savePushToken(pushToken);
        } catch (error) {
          // Push registration must not block a successful sign-in.
          console.warn('Unable to register push notifications:', error);
        }
        setIsLoggedIn(true);
      },
      onError: () => Alert.alert('No pudimos iniciar sesión', 'Revisa tus datos e inténtalo nuevamente.'),
    });
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFEFA" />
      <ScrollView
        ref={scrollViewRef}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        onLayout={() => {
          if (passwordFocused.current) {
            scrollViewRef.current?.scrollToEnd({ animated: true });
          }
        }}
      >
        <View style={styles.brandRow} accessibilityRole="header">
          <View style={styles.brandMark}><Text style={styles.brandMarkText}>↔</Text></View>
          <Text style={styles.brandText}>swapp<Text style={styles.brandAccent}>me</Text></Text>
        </View>

        <View style={styles.heroCard} accessible accessibilityLabel="Intercambia lo que ya no usas">
          <View style={styles.heroOrbOne} /><View style={styles.heroOrbTwo} />
          <Text style={styles.heroSwap}>↔</Text>
          <Text style={styles.heroCopy}>Ya no usas?{`\n`}necesitas algo?{`\n`}aburrido? {`\n`} ENTONCES swaaaaaap.</Text>
        </View>

        <View style={styles.heading}>
          <Text style={styles.title}>Qué bueno{`\n`}verte de nuevo.</Text>
          <Text style={styles.subtitle}>Inicia sesión para seguir intercambiando.</Text>
        </View>

        <Field label="EMAIL" icon="mail">
          <TextInput style={styles.input} placeholder="tu@email.com" placeholderTextColor="#8A9791" keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" value={email} onChangeText={setEmail} editable={!isSubmitting} accessibilityLabel="Correo electrónico" returnKeyType="next" />
        </Field>
        <Field label="CONTRASEÑA" icon="lock">
          <TextInput style={styles.input} placeholder="Tu contraseña" placeholderTextColor="#8A9791" secureTextEntry={!isPasswordVisible} autoComplete="password" textContentType="password" value={password} onChangeText={setPassword} editable={!isSubmitting} accessibilityLabel="Contraseña" returnKeyType="go" onSubmitEditing={handleLogin} onFocus={() => { passwordFocused.current = true; scrollViewRef.current?.scrollToEnd({ animated: true }); }} onBlur={() => { passwordFocused.current = false; }} />
          <TouchableOpacity onPress={() => setIsPasswordVisible(value => !value)} accessibilityRole="button" accessibilityLabel={isPasswordVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'} hitSlop={10} disabled={isSubmitting}>
            <Feather name={isPasswordVisible ? 'eye-off' : 'eye'} size={19} color="#53625C" />
          </TouchableOpacity>
        </Field>

        <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')} style={styles.forgotButton} accessibilityRole="button">
          <Text style={styles.forgotText}>Olvidé mi contraseña</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.primaryButton, isSubmitting && styles.primaryButtonDisabled]} onPress={handleLogin} disabled={isSubmitting} accessibilityRole="button" accessibilityLabel="Iniciar sesión">
          {isSubmitting ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.primaryButtonText}>Iniciar sesión</Text>}
        </TouchableOpacity>
        <View style={styles.footer}>
          <Text style={styles.footerText}>¿Aún no tienes cuenta?</Text>
          <TouchableOpacity onPress={() => navigation.navigate('CreateUser')} disabled={isSubmitting}><Text style={styles.createAccountText}>Crear cuenta</Text></TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const Field = ({ label, icon, children }: { label: string; icon: React.ComponentProps<typeof Feather>['name']; children: React.ReactNode }) => (
  <View style={styles.fieldGroup}>
    <Text style={styles.label}>{label}</Text>
    <View style={styles.inputShell}><Feather name={icon} size={18} color="#71807A" />{children}</View>
  </View>
);

export default LoginScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFEFA' },
  content: { flexGrow: 1, paddingHorizontal: 24, paddingTop: Platform.OS === 'android' ? 28 : 18, paddingBottom: 32 },
  brandRow: { alignItems: 'center', flexDirection: 'row', marginBottom: 24 },
  brandMark: { alignItems: 'center', backgroundColor: '#FF705E', borderRadius: 10, height: 32, justifyContent: 'center', marginRight: 8, width: 32 },
  brandMarkText: { color: '#FFFFFF', fontSize: 19, fontWeight: '700', lineHeight: 22 },
  brandText: { color: '#112A2A', fontSize: 24, fontWeight: '700', letterSpacing: -1.1 }, brandAccent: { color: '#FF705E' },
  heroCard: { backgroundColor: '#C9F3DF', borderRadius: 22, height: 152, justifyContent: 'space-between', marginBottom: 30, overflow: 'hidden', padding: 19 },
  heroOrbOne: { backgroundColor: '#B0E8D0', borderRadius: 60, height: 120, opacity: .75, position: 'absolute', right: -31, top: -35, width: 120 },
  heroOrbTwo: { backgroundColor: '#DDF9EA', borderRadius: 45, bottom: -42, height: 88, left: 67, position: 'absolute', width: 88 },
  heroSwap: { color: '#3E7968', fontSize: 40, fontWeight: '600', lineHeight: 42 }, heroCopy: { color: '#112A2A', fontSize: 17, fontWeight: '700', letterSpacing: -.45, lineHeight: 20, textAlign: 'right' },
  heading: { marginBottom: 27 }, title: { color: '#112A2A', fontSize: 34, fontWeight: '700', letterSpacing: -1.35, lineHeight: 36 }, subtitle: { color: '#64736D', fontSize: 15, lineHeight: 21, marginTop: 9 },
  fieldGroup: { marginBottom: 16 }, label: { color: '#65746D', fontSize: 11, fontWeight: '700', letterSpacing: 1.15, marginBottom: 7 },
  inputShell: { alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: '#DCE5DF', borderRadius: 13, borderWidth: 1, flexDirection: 'row', height: 54, paddingHorizontal: 15 },
  input: { color: '#112A2A', flex: 1, fontSize: 16, height: '100%', marginLeft: 10, paddingVertical: 0 },
  forgotButton: { alignSelf: 'flex-end', justifyContent: 'center', marginTop: -7, minHeight: 44, paddingHorizontal: 3 }, forgotText: { color: '#D65343', fontSize: 14, fontWeight: '600' },
  primaryButton: { alignItems: 'center', backgroundColor: '#FF705E', borderRadius: 13, elevation: 2, height: 54, justifyContent: 'center', marginTop: 11, shadowColor: '#C64E3D', shadowOffset: { width: 0, height: 5 }, shadowOpacity: .24, shadowRadius: 6 }, primaryButtonDisabled: { opacity: .68 }, primaryButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  footer: { alignItems: 'center', flexDirection: 'row', justifyContent: 'center', marginTop: 27 }, footerText: { color: '#64736D', fontSize: 14 }, createAccountText: { color: '#D65343', fontSize: 14, fontWeight: '700', marginLeft: 5 },
});
