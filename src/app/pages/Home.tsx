import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  NativeModules, 
  NativeEventEmitter, 
  Platform, 
  PermissionsAndroid,
  TouchableOpacity
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { SmsListener } = NativeModules;
const smsEventEmitter = new NativeEventEmitter(SmsListener);

const KONG_ALB_URL = 'http://Expens-KongA-lDL96bXNwVth-2004450224.ap-south-1.elb.amazonaws.com';

interface ExpenseType{
  amount: number,
  bank_name: string,
  currency: string,
  merchant: string,
  transaction_type: string,
  user_id: string

}

const Home = ({ navigation }:{navigation:any}) => {
  const [latestMessage, setLatestMessage] = useState("Waiting for bank SMS...");
  const [parsedExpense, setParsedExpense] = useState<ExpenseType | null>(null); 

  useEffect(() => {
    let smsSubscription:any = null;

    const setupSmsListener = async () => {
      if (Platform.OS === 'android') {
        try {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.RECEIVE_SMS,
            {
              title: 'SMS Permission',
              message: 'This expense tracker needs access to your SMS to automatically log bank transactions.',
              buttonNeutral: 'Ask Me Later',
              buttonNegative: 'Cancel',
              buttonPositive: 'OK',
            },
          );

          if (granted === PermissionsAndroid.RESULTS.GRANTED) {
            SmsListener.startListening();

            smsSubscription = smsEventEmitter.addListener('onSmsReceived', async (event) => {
              setLatestMessage(`Processing SMS...`);
              
              try {
                const token = await AsyncStorage.getItem('accessToken');
                if (!token) return;

                const response = await fetch(`${KONG_ALB_URL}/v1/ds/message/`, {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                  },
                  body: JSON.stringify({ message: event.message })
                });

                if (response.ok) {
                  const data = await response.json();
                  setLatestMessage("Expense successfully captured!");
                  setParsedExpense(data); 
                } else if (response.status === 401) {
                  navigation.replace('Login');
                }
              } catch (error) {
                console.error('Error sending SMS to backend:', error);
                setLatestMessage("Failed to process expense.");
              }
            });
          }
        } catch (err) {
          console.warn('Error requesting SMS permission:', err);
        }
      }
    };

    setupSmsListener();

    return () => {
      if (smsSubscription) smsSubscription.remove();
      if (Platform.OS === 'android') SmsListener.stopListening();
    };
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <Text style={styles.headerTitle}>Expense Tracker</Text>
        <Text style={styles.statusText}>{latestMessage}</Text>
      </View>

      <View style={styles.content}>
        {parsedExpense ? (
          <View style={styles.successCard}>
            <Text style={styles.newLabel}> New Transaction Detected</Text>
            <Text style={styles.amount}>₹{parsedExpense.amount}</Text>
            <Text style={styles.merchant}>{parsedExpense.merchant}</Text>
            <Text style={styles.details}>Bank: {parsedExpense.bank_name} | Type: {parsedExpense.transaction_type}</Text>
          </View>
        ) : (
          <View style={styles.waitingCard}>
            <Text style={styles.waitingText}>Send a test SMS to see the magic happen...</Text>
          </View>
        )}

        <TouchableOpacity 
          style={styles.button} 
          onPress={() => navigation.navigate('AllExpenses',{name:'AllExpenses'})}
        >   
          <Text style={styles.buttonText}>View All Expenses</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f4f4' },
  headerContainer: { padding: 20, backgroundColor: '#fff', elevation: 3 },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#333' },
  statusText: { fontSize: 14, color: '#666', marginTop: 5 },
  content: { flex: 1, padding: 20, justifyContent: 'center' },
  successCard: { backgroundColor: '#dff0d8', padding: 20, borderRadius: 12, alignItems: 'center', elevation: 4 },
  newLabel: { color: '#3c763d', fontWeight: 'bold', marginBottom: 10 },
  amount: { fontSize: 36, fontWeight: 'bold', color: '#d9534f', marginVertical: 10 },
  merchant: { fontSize: 20, fontWeight: '600', color: '#333' },
  details: { fontSize: 14, color: '#555', marginTop: 10 },
  waitingCard: { padding: 30, alignItems: 'center', borderStyle: 'dashed', borderWidth: 2, borderColor: '#ccc', borderRadius: 12 },
  waitingText: { color: '#888', textAlign: 'center' },
  button: { backgroundColor: '#007bff', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 30 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});

export default Home;