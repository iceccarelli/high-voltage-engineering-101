import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import styles from './styles'; // Assuming centralized styles are used

const UserProfileScreen = () => {
  const [email, setEmail] = useState('user@example.com');
  const [username, setUsername] = useState('User123');

  const handleSaveProfile = () => {
    alert('Profile saved!');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>User Profile</Text>
      
      <TextInput 
        value={username} 
        onChangeText={setUsername} 
        style={styles.input} 
        placeholder="Username"
      />
      
      <TextInput 
        value={email} 
        onChangeText={setEmail} 
        style={styles.input} 
        placeholder="Email"
      />

      <TouchableOpacity 
        style={styles.button} 
        onPress={handleSaveProfile}>
        <Text style={styles.buttonText}>Save Profile</Text>
      </TouchableOpacity>
    </View>
  );
};

export default UserProfileScreen;
