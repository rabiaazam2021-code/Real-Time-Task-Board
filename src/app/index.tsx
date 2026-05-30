import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, Text, View, ScrollView, TextInput, 
  TouchableOpacity, SafeAreaView, StatusBar, Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Task Structure
interface Task {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'progress' | 'done';
  priority: 'High' | 'Medium' | 'Low';
}

// Storage Key Unique Name
const STORAGE_KEY = '@kanban_board_tasks';

export default function RealTimeTaskBoard() {
  const [taskTitle, setTaskTitle] = useState<string>('');
  const [taskDesc, setTaskDesc] = useState<string>('');
  const [priority, setPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');
  const [activeTab, setActiveTab] = useState<'todo' | 'progress' | 'done'>('todo');
  
  // Tasks state starts empty, loaded from storage dynamically
  const [tasks, setTasks] = useState<Task[]>([]);

  // 📥 1. LOAD KANBAN BOARD FROM STORAGE ON MOUNT
  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      const savedTasks = await AsyncStorage.getItem(STORAGE_KEY);
      if (savedTasks !== null) {
        setTasks(JSON.parse(savedTasks));
      } else {
        // Default seed setup for the first-time view
        const defaultData: Task[] = [
          { id: '1', title: 'Setup GitHub Repo', description: 'Initialize repository and push initial setup boilerplate.', status: 'done', priority: 'High' },
          { id: '2', title: 'Design Layout UI', description: 'Create clean dashboard tracking components in React Native.', status: 'progress', priority: 'Medium' },
          { id: '3', title: 'Connect local storage', description: 'Implement hooks logic using native AsyncStorage.', status: 'todo', priority: 'Low' },
        ];
        setTasks(defaultData);
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(defaultData));
      }
    } catch (error) {
      console.error("Failed to load tasks from local storage", error);
    }
  };

  // 💾 2. HELPER PIPELINE TO WRITE DATA TO HARD DRIVE
  const saveToStorage = async (updatedList: Task[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedList));
    } catch (error) {
      console.error("Failed to save tasks", error);
    }
  };

  // ➕ Add New Task Pipeline
  const handleAddTask = async () => {
    if (!taskTitle.trim() || !taskDesc.trim()) {
      Alert.alert("Missing Fields", "Please enter title and description for your assignment log.");
      return;
    }

    const newTask: Task = {
      id: Math.random().toString(36).substr(2, 9),
      title: taskTitle,
      description: taskDesc,
      status: 'todo',
      priority: priority
    };

    const updatedList = [newTask, ...tasks];
    setTasks(updatedList);
    await saveToStorage(updatedList); // Persistent write

    setTaskTitle('');
    setTaskDesc('');
    Alert.alert("Success", `Task logged successfully inside To-Do!`);
  };

  // 🔄 Update Task Status (Kanban Shift)
  const handleShiftStatus = async (id: string, currentStatus: 'todo' | 'progress' | 'done', direction: 'forward' | 'backward') => {
    let nextStatus: 'todo' | 'progress' | 'done' = currentStatus;

    if (direction === 'forward') {
      if (currentStatus === 'todo') nextStatus = 'progress';
      else if (currentStatus === 'progress') nextStatus = 'done';
    } else {
      if (currentStatus === 'done') nextStatus = 'progress';
      else if (currentStatus === 'progress') nextStatus = 'todo';
    }

    const updatedList = tasks.map(task => task.id === id ? { ...task, status: nextStatus } : task);
    setTasks(updatedList);
    await saveToStorage(updatedList); // Persistent rewrite after pipeline shift
  };

  // 🗑️ Delete Task Securely
  const handleDeleteTask = async (id: string) => {
    const updatedList = tasks.filter(task => task.id !== id);
    setTasks(updatedList);
    await saveToStorage(updatedList); // Persistent write after deletion
  };

  const filteredTasks = tasks.filter(task => task.status === activeTab);

  const getPriorityColor = (level: string) => {
    if (level === 'High') return '#FF3B30';
    if (level === 'Medium') return '#FF9500';
    return '#34C759';
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* HEADER SECTION */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Task Board</Text>
          <Text style={styles.headerSub}>Kanban Flow Workspace</Text>
        </View>
        <View style={styles.badgeCount}>
          <Text style={styles.badgeText}>{tasks.length} Active</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        
        {/* TASK CREATION FORM CONTAINER */}
        <View style={styles.cardForm}>
          <Text style={styles.sectionHeading}>Create Deployment Log</Text>
          <TextInput 
            placeholder="Task Title (e.g., API Endpoint Setup)" 
            style={styles.inputField}
            value={taskTitle}
            onChangeText={setTaskTitle}
          />
          <TextInput 
            placeholder="Task Summary details..." 
            style={[styles.inputField, { height: 60, paddingTop: 10 }]}
            multiline
            value={taskDesc}
            onChangeText={setTaskDesc}
          />

          {/* PRIORITY SELECTOR */}
          <View style={styles.priorityGroup}>
            {['Low', 'Medium', 'High'].map((level) => (
              <TouchableOpacity
                key={level}
                onPress={() => setPriority(level as any)}
                style={[
                  styles.priorityBtn, 
                  priority === level && { backgroundColor: getPriorityColor(level), borderColor: 'transparent' }
                ]}
              >
                <Text style={[styles.priorityBtnText, priority === level && { color: '#fff' }]}>{level}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={styles.submitBtn} onPress={handleAddTask}>
            <Text style={styles.submitBtnText}>Add to Board</Text>
          </TouchableOpacity>
        </View>

        {/* 📊 KANBAN COLUMN NAVIGATION BAR TABS */}
        <View style={styles.tabContainer}>
          {(['todo', 'progress', 'done'] as const).map((tab) => (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[styles.tabButton, activeTab === tab && styles.activeTabButton]}
            >
              <Text style={[styles.tabButtonText, activeTab === tab && styles.activeTabButtonText]}>
                {tab === 'todo' ? 'To-Do' : tab === 'progress' ? 'In Progress' : 'Done'}
              </Text>
              <View style={[styles.inlineCounter, activeTab === tab && { backgroundColor: '#fff' }]}>
                <Text style={[styles.counterText, activeTab === tab && { color: '#5D5FEF' }]}>
                  {tasks.filter(t => t.status === tab).length}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* 🗒️ DYNAMIC RENDERING TASK ITEMS LIST */}
        <View style={{ paddingHorizontal: 20, marginTop: 15 }}>
          {filteredTasks.map((item) => (
            <View key={item.id} style={styles.taskCard}>
              <View style={styles.taskTopRow}>
                <View style={[styles.priorityIndicator, { backgroundColor: getPriorityColor(item.priority) }]}>
                  <Text style={styles.priorityIndicatorText}>{item.priority}</Text>
                </View>
                <TouchableOpacity onPress={() => handleDeleteTask(item.id)}>
                  <Ionicons name="trash-outline" size={18} color="#FF3B30" />
                </TouchableOpacity>
              </View>

              <Text style={styles.taskTitleText}>{item.title}</Text>
              <Text style={styles.taskDescText}>{item.description}</Text>

              {/* ACTION TOGGLE SHIFT PIPELINES */}
              <View style={styles.actionRowPipeline}>
                {item.status !== 'todo' ? (
                  <TouchableOpacity 
                    style={styles.shiftBtn} 
                    onPress={() => handleShiftStatus(item.id, item.status, 'backward')}
                  >
                    <Ionicons name="arrow-back-outline" size={16} color="#5D5FEF" />
                    <Text style={styles.shiftBtnText}>Move Back</Text>
                  </TouchableOpacity>
                ) : <View />}

                {item.status !== 'done' ? (
                  <TouchableOpacity 
                    style={[styles.shiftBtn, { backgroundColor: '#5D5FEF' }]} 
                    onPress={() => handleShiftStatus(item.id, item.status, 'forward')}
                  >
                    <Text style={[styles.shiftBtnText, { color: '#fff' }]}>Push Next</Text>
                    <Ionicons name="arrow-forward-outline" size={16} color="#fff" style={{ marginLeft: 4 }} />
                  </TouchableOpacity>
                ) : (
                  <View style={styles.completedBadge}>
                    <Ionicons name="checkmark-circle" size={16} color="#34C759" />
                    <Text style={styles.completedBadgeText}>Finished</Text>
                  </View>
                )}
              </View>
            </View>
          ))}

          {filteredTasks.length === 0 && (
            <Text style={styles.emptyBoardState}>No task pipelines found in this column block.</Text>
          )}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F5F7' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 40, paddingBottom: 15 },
  headerTitle: { fontSize: 26, fontWeight: 'bold', color: '#111214' },
  headerSub: { fontSize: 13, color: '#6B778C', marginTop: 2 },
  badgeCount: { backgroundColor: '#EAEBF0', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  badgeText: { fontSize: 12, fontWeight: 'bold', color: '#42526E' },
  cardForm: { backgroundColor: '#fff', marginHorizontal: 20, padding: 20, borderRadius: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 2 },
  sectionHeading: { fontSize: 16, fontWeight: 'bold', marginBottom: 12, color: '#172B4D' },
  inputField: { backgroundColor: '#FAFBFC', borderWidth: 1, borderColor: '#DFE1E6', padding: 12, borderRadius: 8, fontSize: 14, marginBottom: 10, color: '#172B4D' },
  priorityGroup: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
  priorityBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 6, borderWidth: 1, borderColor: '#DFE1E6', marginHorizontal: 4 },
  priorityBtnText: { fontSize: 12, fontWeight: '600', color: '#6B778C' },
  submitBtn: { backgroundColor: '#0052CC', padding: 14, borderRadius: 8, alignItems: 'center' },
  submitBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  tabContainer: { flexDirection: 'row', marginHorizontal: 20, marginTop: 25, backgroundColor: '#EAEBF0', borderRadius: 10, padding: 4 },
  tabButton: { flex: 1, flexDirection: 'row', paddingVertical: 10, justifyContent: 'center', alignItems: 'center', borderRadius: 8 },
  activeTabButton: { backgroundColor: '#5D5FEF' },
  tabButtonText: { fontSize: 13, fontWeight: '700', color: '#42526E' },
  activeTabButtonText: { color: '#fff' },
  inlineCounter: { marginLeft: 6, backgroundColor: '#DFE1E6', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 10 },
  counterText: { fontSize: 11, fontWeight: 'bold', color: '#42526E' },
  taskCard: { backgroundColor: '#fff', padding: 16, borderRadius: 12, marginBottom: 12, borderLeftWidth: 4, borderColor: '#DFE1E6', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 },
  taskTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  priorityIndicator: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4 },
  priorityIndicatorText: { fontSize: 10, fontWeight: 'bold', color: '#fff' },
  taskTitleText: { fontSize: 16, fontWeight: 'bold', color: '#172B4D', marginBottom: 4 },
  taskDescText: { fontSize: 13, color: '#6B778C', lineHeight: 18, marginBottom: 15 },
  actionRowPipeline: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  shiftBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6, borderWidth: 1, borderColor: '#5D5FEF' },
  shiftBtnText: { fontSize: 12, fontWeight: '600', color: '#5D5FEF' },
  completedBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, backgroundColor: '#E3FCEF', borderRadius: 6 },
  completedBadgeText: { fontSize: 12, fontWeight: 'bold', color: '#14804A', marginLeft: 4 },
  emptyBoardState: { textAlign: 'center', color: '#6B778C', marginTop: 25, fontSize: 14, fontStyle: 'italic' }
});