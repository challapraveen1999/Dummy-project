import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    Modal,
    StyleSheet,
} from 'react-native';
import RNFS from 'react-native-fs';
import FileViewer from 'react-native-file-viewer';
import Icon from 'react-native-vector-icons/MaterialIcons';
import Colorcodes from '../Helper/ColorCodes.json'

const ReportListScreen = ({ navigation }) => {
    const [files, setFiles] = useState([]);
    const [deleteModal, setDeleteModal] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);

    const loadFiles = async () => {
        try {
            const path = RNFS.DocumentDirectoryPath;
            const allFiles = await RNFS.readDir(path);

            const reports = allFiles
                .filter(file => file.name.startsWith('Token_Report_') && file.name.endsWith('.xlsx'))
                .map(file => ({
                    ...file,
                    date: new Date(file.mtime),
                }))
                .sort((a, b) => b.date - a.date);

            setFiles(reports);
        } catch (err) {
            console.log('Load files error', err);
        }
    };

    useEffect(() => {
        loadFiles();
    }, []);

    const openFile = async (path) => {
        try {
            await FileViewer.open(path);
        } catch (e) {
            console.log('Open file error', e);
        }
    };

    const confirmDelete = async () => {
        try {
            await RNFS.unlink(selectedFile.path);
            setDeleteModal(false);
            setSelectedFile(null);
            loadFiles();
        } catch (e) {
            console.log('Delete error', e);
        }
    };

    const formatDate = (date) => new Date(date).toLocaleString();

    return (
        <View style={styles.container}>

            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Icon name="keyboard-backspace" size={22} />
                </TouchableOpacity>
                <Text style={styles.title}>Downloaded Reports</Text>
            </View>

            {/* List */}
            <FlatList
                data={files}
                keyExtractor={(item) => item.path}
                renderItem={({ item }) => (
                    <View style={styles.row}>
                        <TouchableOpacity
                            style={{ flex: 1 }}
                            onPress={() => openFile(item.path)}
                        >
                            <Text style={styles.fileName}>{item.name}</Text>
                            <Text style={styles.date}>{formatDate(item.date)}</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => {
                                setSelectedFile(item);
                                setDeleteModal(true);
                            }}
                            style={{ padding: 12 }}
                        >
                            <Icon name="delete" size={28} color="red" />
                        </TouchableOpacity>
                    </View>
                )}
            />

            {files.length === 0 && (
                <Text style={{ textAlign: 'center', marginTop: 50 }}>
                    No reports found
                </Text>
            )}

            {/* Delete Modal */}
            <Modal visible={deleteModal} transparent animationType="fade">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalBox}>
                        <Text style={styles.modalTitle}>Delete Report</Text>
                        <Text style={styles.modalText}>
                            Are you sure you want to delete:
                            {'\n'}
                            {selectedFile?.name}
                        </Text>

                        <View style={styles.modalActions}>
                            <TouchableOpacity onPress={() => setDeleteModal(false)}>
                                <Text style={styles.cancel}>Cancel</Text>
                            </TouchableOpacity>

                            <TouchableOpacity onPress={confirmDelete}>
                                <Text style={styles.delete}>Delete</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

        </View>
    );
};

export default ReportListScreen;
const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 15,
        backgroundColor: Colorcodes.White,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    backBtn: {
        color: 'blue',
        fontSize: 16,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        marginLeft: 15,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderColor: Colorcodes.InputBorder,
    },
    fileName: {
        fontWeight: '600',
    },
    date: {
        fontSize: 12,
        color: Colorcodes.Gray,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: Colorcodes.lightBlack,
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalBox: {
        width: '80%',
        backgroundColor: Colorcodes.White,
        borderRadius: 10,
        padding: 20,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    modalText: {
        marginTop: 10,
        color: Colorcodes.Gray,
    },
    modalActions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginTop: 20,
    },
    cancel: {
        fontSize: 16,
        marginRight: 20,
        color: Colorcodes.Gray,
    },
    delete: {
        fontSize: 16,
        color: Colorcodes.Red,
        fontWeight: 'bold',
    },
});
