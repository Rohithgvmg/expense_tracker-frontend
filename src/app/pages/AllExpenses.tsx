import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KONG_ALB_URL = 'http://Expens-KongA-lDL96bXNwVth-2004450224.ap-south-1.elb.amazonaws.com';

const AllExpenses = ({ navigation }:{navigation:any}) => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchExpenses = async () => {
      try {
        const token = await AsyncStorage.getItem('accessToken');
        const response = await fetch(`${KONG_ALB_URL}/expense/v1/getExpense`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          const data = await response.json();
          const sortedData = data.sort((a:any, b:any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
          setExpenses(sortedData);
        } else if (response.status === 401) {
          navigation.replace('Login');
        }
      } catch (error) {
        console.error("Failed to fetch expenses:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchExpenses();
  }, []);

  const renderExpenseItem = ({ item }:{item:any}) => {
    const isDebit = item.transaction_type && item.transaction_type.toLowerCase() === 'debited';
    const amountColor = isDebit ? '#d9534f' : '#5cb85c';
    const prefix = isDebit ? '-' : '+';

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.merchantText}>{item.merchant || 'Unknown'}</Text>
          <Text style={[styles.amountText, { color: amountColor }]}>
            {prefix}₹{item.amount}
          </Text>
        </View>
        <View style={styles.cardFooter}>
          <Text style={styles.dateText}>
            {item.created_at ? new Date(item.created_at).toLocaleDateString() : 'N/A'}
          </Text>
          <Text style={styles.bankText}>{item.bank_name}</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {loading ? (
        <ActivityIndicator size="large" color="#0000ff" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={expenses}
          keyExtractor={(item, index) => item.id ? item.id.toString() : index.toString()}
          renderItem={renderExpenseItem}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={<Text style={styles.emptyText}>No expenses logged yet.</Text>}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f4f4' },
  listContainer: { padding: 15 },
  card: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 10, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between' },
  merchantText: { fontSize: 16, fontWeight: '600', color: '#333' },
  amountText: { fontSize: 16, fontWeight: 'bold' },
  dateText: { fontSize: 12, color: '#999' },
  bankText: { fontSize: 12, color: '#999', fontStyle: 'italic' },
  emptyText: { textAlign: 'center', marginTop: 50, color: '#666', fontSize: 16 }
});

export default AllExpenses;