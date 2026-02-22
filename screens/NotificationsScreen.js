import React, { useState } from 'react';
import { View, Text, Switch, TouchableOpacity, FlatList, Modal, Picker } from 'react-native';
import styles from './styles'; // Assuming centralized styles are used

const notifications = [
  { id: '1', message: 'Voltage sensor reading too high', time: '10:30 AM', importance: 'Normal' },
  { id: '2', message: 'Circuit breaker status changed', time: '10:45 AM', importance: 'Normal' },
  { id: '3', message: 'Power transformer overload detected', time: '11:00 AM', importance: 'Normal' },
  { id: '4', message: 'High temperature detected in transformer', time: '11:15 AM', importance: 'Normal' },
  { id: '5', message: 'Equipment failure detected in power panel', time: '11:30 AM', importance: 'Normal' },
  { id: '6', message: 'Voltage regulation issue detected', time: '12:00 PM', importance: 'Normal' },
  { id: '7', message: 'Surge arrestor malfunction detected', time: '12:15 PM', importance: 'Normal' },
  { id: '8', message: 'Arc flash detected in breaker panel', time: '12:30 PM', importance: 'Normal' },
  { id: '9', message: 'Ground fault detected in substation', time: '01:00 PM', importance: 'Normal' },
  { id: '10', message: 'Low battery in backup system', time: '01:15 PM', importance: 'Normal' },
  { id: '11', message: 'Leakage current detected in system', time: '01:45 PM', importance: 'Normal' },
  { id: '12', message: 'Power distribution panel failure', time: '02:00 PM', importance: 'Normal' },
  { id: '13', message: 'Capacitor bank failure detected', time: '02:15 PM', importance: 'Normal' },
  { id: '14', message: 'Smart meter data reading error', time: '02:30 PM', importance: 'Normal' },
  { id: '15', message: 'Fault detected in high-voltage cable', time: '03:00 PM', importance: 'Normal' },
  { id: '16', message: 'Gas insulated switchgear malfunction', time: '03:15 PM', importance: 'Normal' },
  { id: '17', message: 'Overcurrent detected in substation', time: '03:30 PM', importance: 'Normal' },
  { id: '18', message: 'GPS sensor failure detected', time: '04:00 PM', importance: 'Normal' },
  { id: '19', message: 'Voltage dip detected in transmission line', time: '04:15 PM', importance: 'Normal' },
  { id: '20', message: 'Breaker trip event logged', time: '04:30 PM', importance: 'Normal' },
  { id: '21', message: 'System overload detected in grid', time: '05:00 PM', importance: 'Normal' },
  { id: '22', message: 'Lightning strike near high-voltage equipment', time: '05:15 PM', importance: 'Normal' },
  { id: '23', message: 'Undervoltage detected in feeder', time: '05:30 PM', importance: 'Normal' },
  { id: '24', message: 'Overfrequency event detected', time: '06:00 PM', importance: 'Normal' },
  { id: '25', message: 'Temperature rise detected in distribution transformer', time: '06:15 PM', importance: 'Normal' },
  { id: '26', message: 'Backup power source failure', time: '06:30 PM', importance: 'Normal' },
  { id: '27', message: 'Differential protection trip detected', time: '07:00 PM', importance: 'Normal' },
  { id: '28', message: 'Substation circuit breaker needs maintenance', time: '07:15 PM', importance: 'Normal' },
  { id: '29', message: 'High harmonic distortion detected', time: '07:30 PM', importance: 'Normal' },
  { id: '30', message: 'Power quality issues detected in the grid', time: '08:00 PM', importance: 'Normal' },
];

const NotificationsScreen = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [importance, setImportance] = useState({}); // Tracking importance for each notification

  const toggleImportance = (id) => {
    setImportance((prev) => ({
      ...prev,
      [id]: prev[id] === 'Normal' ? 'Important' : 'Normal',
    }));
  };

  const showDetailsPopup = (item) => {
    setSelectedNotification(item);
    setIsModalVisible(true);
  };

  const closeModal = () => {
    setIsModalVisible(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Notifications</Text>

      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{item.message}</Text>
            <Text style={styles.cardDescription}>Time: {item.time}</Text>

            {/* Switch for Importance */}
            <View style={styles.cardDescription}>
              <Text>Priority:</Text>
              <Switch
                value={importance[item.id] === 'Important'}
                onValueChange={() => toggleImportance(item.id)}
              />
            </View>

            {/* View Details Button */}
            <TouchableOpacity
              style={styles.cardButton}
              onPress={() => showDetailsPopup(item)}
            >
              <Text style={styles.cardButtonText}>View Details</Text>
            </TouchableOpacity>
          </View>
        )}
      />

      {/* Modal to show timestamp and importance */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isModalVisible}
        onRequestClose={closeModal}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            {selectedNotification && (
              <View>
                <Text style={styles.modalTitle}>{selectedNotification.message}</Text>
                <Text style={styles.modalText}>Timestamp: {selectedNotification.time}</Text>
                <Text style={styles.modalText}>Priority: {importance[selectedNotification.id] || 'Normal'}</Text>

                {/* Realistic Date Dropdown (Picker) */}
                <Text style={styles.modalText}>Select new time that Human Action will follow:</Text>
                <Picker
                  selectedValue={selectedNotification.time}
                  style={styles.input}
                  onValueChange={(itemValue) =>
                    setSelectedNotification({ ...selectedNotification, time: itemValue })
                  }>
                  <Picker.Item label="10:30 AM" value="10:30 AM" />
                  <Picker.Item label="10:45 AM" value="10:45 AM" />
                  <Picker.Item label="11:00 AM" value="11:00 AM" />
                  <Picker.Item label="12:00 PM" value="12:00 PM" />
                  <Picker.Item label="1:00 PM" value="1:00 PM" />
                  <Picker.Item label="2:00 PM" value="2:00 PM" />
                  <Picker.Item label="3:00 PM" value="3:00 PM" />
                  <Picker.Item label="4:00 PM" value="4:00 PM" />
                </Picker>
              </View>
            )}

            <TouchableOpacity onPress={closeModal} style={styles.modalButton}>
              <Text style={styles.modalButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default NotificationsScreen;