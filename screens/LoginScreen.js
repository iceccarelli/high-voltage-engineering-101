// LoginScreen.js
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import styles from './styles'; // Use relative path to styles.js


const LoginScreen = ({ navigation }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false); // Loading state for better UX

  // Mock credentials for initial testing
  const mockUsername = 'user';
  const mockPassword = 'password';

  const handleLogin = () => {
    setLoading(true); // Show the loading indicator
    setTimeout(() => {
      // Simulating API call delay
      if (username === mockUsername && password === mockPassword) {
        setLoading(false);
        Alert.alert('Login Successful');
        navigation.navigate('Dashboard');
      } else {
        setLoading(false);
        Alert.alert('Invalid Credentials');
      }
    }, 1500); // Simulating a delay for the login process
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome Back!</Text>
      <TextInput
        placeholder="Username"
        value={username}
        onChangeText={setUsername}
        style={styles.input}
        placeholderTextColor="#aaa"
      />
      <TextInput
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={styles.input}
        placeholderTextColor="#aaa"
      />
      
      {/* Conditional rendering of the login button or a loading spinner */}
      {loading ? (
        <ActivityIndicator size="large" color="#0000ff" />
      ) : (
        <TouchableOpacity style={styles.button} onPress={handleLogin}>
          <Text style={styles.buttonText}>Login</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity style={styles.signupContainer} onPress={() => Alert.alert('Redirect to Sign Up')}>
        <Text style={styles.signupText}>Don't have an account? Sign Up</Text>
      </TouchableOpacity>
    </View>
  );
};

export default LoginScreen;
