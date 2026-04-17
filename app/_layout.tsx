import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React, { createContext, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  Platform,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View
} from 'react-native';

const THEME = {
  PRIMARY_PURPLE: '#6A0DAD',
  BACKGROUND_BLACK: '#0A0A0A',
  MODAL_GRAY: '#1A1A1A',
};

// --- CONTEXTO AGORA TEM A FUNÇÃO DE LOGOUT ---
export const AuthContext = createContext({ 
  isCompany: false, 
  isAdmin: false, 
  userId: 0, 
  logout: () => {} 
});

export default function TabLayout() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isCompanyToggle, setIsCompanyToggle] = useState(false);
  
  const [userSession, setUserSession] = useState({ isCompany: false, isAdmin: false, userId: 0 });

  const handleLogin = () => {
    if (!email || !password) return;
    setIsLoading(true);
    
    setTimeout(() => {
      const isUserAdmin = email.toLowerCase() === 'admin@wheretogo.com';
      
      setUserSession({
        isCompany: isCompanyToggle || isUserAdmin, 
        isAdmin: isUserAdmin,
        userId: isUserAdmin ? 999 : (isCompanyToggle ? 1 : 2)
      });

      setIsLoggedIn(true);
      setIsLoading(false);
    }, 800);
  };

  // --- FUNÇÃO QUE DESLOGA DE VERDADE ---
  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserSession({ isCompany: false, isAdmin: false, userId: 0 });
    setEmail('');
    setPassword('');
  };

  if (!isLoggedIn) {
    return (
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.loginContainer}>
          <StatusBar barStyle="light-content" />
          <View style={styles.loginHeader}>
            <Ionicons name="flame" size={60} color={THEME.PRIMARY_PURPLE} />
            <Text style={styles.appTitle}>Where to Go</Text>
          </View>

          <View style={styles.formContainer}>
            <TextInput style={styles.loginInput} placeholder="Email" placeholderTextColor="#666" value={email} onChangeText={setEmail} autoCapitalize="none" />
            <TextInput style={styles.loginInput} placeholder="Senha" placeholderTextColor="#666" value={password} onChangeText={setPassword} secureTextEntry />

            <View style={styles.switchContainer}>
              <Text style={styles.switchLabel}>Sou Empresa</Text>
              <Switch trackColor={{ false: "#333", true: THEME.PRIMARY_PURPLE }} onValueChange={() => setIsCompanyToggle(!isCompanyToggle)} value={isCompanyToggle} />
            </View>

            <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
              {isLoading ? <ActivityIndicator color="white" /> : <Text style={styles.loginButtonText}>ENTRAR</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </TouchableWithoutFeedback>
    );
  }

  return (
    // Passando a função handleLogout pelo Provider
    <AuthContext.Provider value={{ ...userSession, logout: handleLogout }}>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: '#FFFFFF',
          tabBarInactiveTintColor: '#B085D6',
          tabBarStyle: { backgroundColor: '#171718ff', height: Platform.OS === 'ios' ? 90 : 70, borderTopWidth: 0 },
          headerShown: false, tabBarShowLabel: false,
        }}>
        <Tabs.Screen name="index" options={{ tabBarIcon: ({ color }) => <Ionicons name="map" size={28} color={color} /> }} />
        <Tabs.Screen name="list" options={{ tabBarIcon: ({ color }) => <Ionicons name="list" size={30} color={color} /> }} />
        <Tabs.Screen name="explore" options={{ tabBarIcon: ({ color }) => <Ionicons name="compass" size={32} color={color} /> }} />
        <Tabs.Screen name="settings" options={{ tabBarIcon: ({ color }) => <Ionicons name="settings" size={28} color={color} /> }} />
      </Tabs>
    </AuthContext.Provider>
  );
}

const styles = StyleSheet.create({
  loginContainer: { flex: 1, backgroundColor: THEME.BACKGROUND_BLACK, justifyContent: 'center', padding: 25 },
  loginHeader: { alignItems: 'center', marginBottom: 40 },
  appTitle: { fontSize: 32, fontWeight: 'bold', color: 'white', marginTop: 10 },
  formContainer: { backgroundColor: THEME.MODAL_GRAY, padding: 25, borderRadius: 20, borderWidth: 1, borderColor: '#333' },
  loginInput: { backgroundColor: '#000', color: 'white', padding: 15, borderRadius: 10, marginBottom: 15, borderWidth: 1, borderColor: '#333' },
  switchContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  switchLabel: { color: 'white', fontWeight: 'bold' },
  loginButton: { backgroundColor: THEME.PRIMARY_PURPLE, padding: 15, borderRadius: 10, alignItems: 'center' },
  loginButtonText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
});