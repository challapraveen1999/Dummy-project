import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    ScrollView,
    Dimensions,
    TouchableOpacity,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';

const screenWidth = Dimensions.get('window').width;
const today = new Date().toISOString().split('T')[0];

const DashboardScreen = () => {

    const [selectedDate, setSelectedDate] = useState(
        new Date().toISOString().split('T')[0]
    );

    const fullData = {
        '2026-03-17': {
            schedule: [
                {
                    id: '1',
                    time: '9:00 AM',
                    name: 'Sarah Jenkins',
                    type: 'Post-surgery check',
                },
            ],
            chart: [10, 20, 15, 30, 25, 18, 22],
        },

        '2026-03-18': {
            schedule: [
                {
                    id: '2',
                    time: '10:30 AM',
                    name: 'Michael Ross',
                    type: 'New Patient',
                },
                {
                    id: '3',
                    time: '11:15 AM',
                    name: 'Current Consultation',
                    type: 'Routine Check',
                    highlight: true,
                },
            ],
            chart: [20, 30, 25, 40, 60, 35, 45],
        },
        '2026-03-19': {
            schedule: [
                {
                    id: '2',
                    time: '10:30 AM',
                    name: 'Michael Ross',
                    type: 'New Patient',
                },
                {
                    id: '3',
                    time: '11:15 AM',
                    name: 'Current Consultation',
                    type: 'Routine Check',
                    highlight: true,
                },
                {
                    id: '4',
                    time: '11:15 AM',
                    name: 'Current Consultation',
                    type: 'Routine Check',
                    highlight: true,
                },
            ],
            chart: [20, 30, 25, 40, 60, 35, 45],
        },
    };

    const stats = {
        appointments: 24,
        newPatients: 8,
        completed: 15,
        urgent: 3,
    };

    const changeDate = (type) => {
        const current = new Date(selectedDate);

        if (type === 'prev') {
            current.setDate(current.getDate() - 1);
        } else {
            current.setDate(current.getDate() + 1);

            // ❌ Stop if future
            if (current.toISOString().split('T')[0] > today) {
                return;
            }
        }

        setSelectedDate(current.toISOString().split('T')[0]);
    };
    const currentData = fullData[selectedDate] || {
        schedule: [],
        chart: [0, 0, 0, 0, 0, 0, 0],
    };

    // ✅ Format Date
    const formatDate = (date) => {
        return new Date(date).toDateString();
    };

    const renderSchedule = ({ item }) => (
        <View
            style={[
                styles.scheduleCard,
                item.highlight && styles.highlightCard,
            ]}
        >
            <Text style={styles.time}>{item.time}</Text>
            <View>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.type}>{item.type}</Text>
            </View>
        </View>
    );

    return (
        <ScrollView style={styles.container}>

            <Text style={styles.welcome}>Welcome back,</Text>
            <Text style={styles.doctor}>Dr. John Smith</Text>

            <View style={styles.cardRow}>
                <View style={styles.card}>
                    <Text>Total Appointments</Text>
                    <Text style={styles.cardNumber}>{stats.appointments}</Text>
                </View>

                <View style={styles.card}>
                    <Text>New Patients</Text>
                    <Text style={styles.cardNumber}>{stats.newPatients}</Text>
                </View>
            </View>

            <View style={styles.cardRow}>
                <View style={styles.card}>
                    <Text>Completed</Text>
                    <Text style={styles.cardNumber}>{stats.completed}</Text>
                </View>

                <View style={styles.card}>
                    <Text>Urgent Tasks</Text>
                    <Text style={styles.cardNumber}>{stats.urgent}</Text>
                </View>
            </View>

            <Text style={styles.sectionTitle}>Daily Schedule</Text>


            <View style={styles.dateHeader}>
                <TouchableOpacity onPress={() => changeDate('prev')}>
                    <Text style={styles.arrow}>{'<'}</Text>
                </TouchableOpacity>

                <Text style={styles.dateText}>
                    {formatDate(selectedDate)}
                </Text>


                <TouchableOpacity
                    onPress={() => changeDate('next')}
                    disabled={selectedDate === today}
                >
                    <Text
                        style={[
                            styles.arrow,
                            selectedDate === today && { color: '#ccc' }
                        ]}
                    >
                        {'>'}
                    </Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={currentData.schedule}
                keyExtractor={(item) => item.id}
                renderItem={renderSchedule}
                scrollEnabled={false}
                ListEmptyComponent={
                    <Text style={styles.empty}>No Schedule Found</Text>
                }
            />

            <Text style={styles.sectionTitle}>
                Patient Activity Trends
            </Text>

            <LineChart
                data={{
                    labels: ['M', 'T', 'W', 'TH', 'F', 'S', 'S'],
                    datasets: [
                        {
                            data: currentData.chart,
                        },
                    ],
                }}
                width={screenWidth - 20}
                height={220}
                chartConfig={{
                    backgroundGradientFrom: '#fff',
                    backgroundGradientTo: '#fff',
                    decimalPlaces: 0,
                    color: () => `#3b82f6`,
                    labelColor: () => '#555',
                }}
                bezier
                style={styles.chart}
            />

        </ScrollView>
    );
};

export default DashboardScreen;
const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 12,
        backgroundColor: '#f5f7fb',
    },

    welcome: {
        fontSize: 14,
        color: '#777',
    },

    doctor: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 15,
    },

    cardRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },

    card: {
        width: '48%',
        backgroundColor: '#fff',
        padding: 15,
        borderRadius: 12,
        elevation: 4,
    },

    cardNumber: {
        fontSize: 22,
        fontWeight: 'bold',
        marginTop: 5,
    },

    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginVertical: 15,
    },

    dateHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
        backgroundColor: '#fff',
        paddingVertical: 10,
        borderRadius: 10,
        elevation: 2,
    },

    arrow: {
        fontSize: 20,
        fontWeight: 'bold',
        paddingHorizontal: 20,
        color: '#3b82f6',
    },

    dateText: {
        fontSize: 15,
        fontWeight: '600',
    },

    scheduleCard: {
        flexDirection: 'row',
        padding: 14,
        backgroundColor: '#fff',
        borderRadius: 12,
        marginBottom: 10,
        alignItems: 'center',
        elevation: 2,
    },

    highlightCard: {
        backgroundColor: '#e6f0ff',
        borderLeftWidth: 4,
        borderLeftColor: '#3b82f6',
    },

    time: {
        width: 90,
        color: '#555',
    },

    name: {
        fontWeight: 'bold',
    },

    type: {
        fontSize: 12,
        color: '#777',
    },

    empty: {
        textAlign: 'center',
        marginTop: 20,
        color: '#999',
    },

    chart: {
        marginTop: 10,
        borderRadius: 12,
    },
});