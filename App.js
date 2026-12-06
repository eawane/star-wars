import 'react-native-gesture-handler';
import React, { useState, useEffect } from 'react';

import {
  Platform,
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TextInput,
  TouchableOpacity,
  Modal,
  Image,
} from 'react-native';

import {
  NavigationContainer,
  useIsFocused,
} from '@react-navigation/native';

import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

const Tab = createBottomTabNavigator();
const Drawer = createDrawerNavigator();

const API_URL = 'https://swapi.py4e.com/api/';

// Image is mounted only when the screen is focused.
function LazyImage() {
  const isFocused = useIsFocused();

  if (!isFocused) {
    return null;
  }

  return (
    <Image
      source={require('./assets/star-wars.jpg')}
      style={styles.headerImage}
      resizeMode="cover"
      accessibilityLabel="Star Wars"
    />
  );
}

function Screen({ route }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchText, setSearchText] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [submittedText, setSubmittedText] = useState('');

  const type = route.name;

  // Display search text in modal.
  const handleSearch = () => {
    setSubmittedText(searchText);
    setModalVisible(true);
  };

  useEffect(() => {
    let active = true;

    async function loadData() {
      setLoading(true);
      setError('');

      const endpoint =
        type === 'Planets'
          ? 'planets/'
          : type === 'Films'
          ? 'films/'
          : 'starships/';

      try {
        const response = await fetch(API_URL + endpoint);

        if (!response.ok) {
          throw new Error('Failed to load data');
        }

        const data = await response.json();

        if (active) {
          setItems(data.results || []);
        }
      } catch (err) {
        if (active) {
          setError('Unable to load data. Please try again.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      active = false;
    };
  }, [type]);

  function renderItem({ item }) {
    if (type === 'Planets') {
      return (
        <View style={styles.card}>
          <Text style={styles.title}>{item.name}</Text>

          <Text style={styles.info}>
            Climate: {item.climate}
          </Text>

          <Text style={styles.info}>
            Terrain: {item.terrain}
          </Text>

          <Text style={styles.info}>
            Population: {item.population}
          </Text>
        </View>
      );
    }

    if (type === 'Films') {
      return (
        <View style={styles.card}>
          <Text style={styles.title}>{item.title}</Text>

          <Text style={styles.info}>
            Episode: {item.episode_id}
          </Text>

          <Text style={styles.info}>
            Director: {item.director}
          </Text>

          <Text style={styles.info}>
            Release Date: {item.release_date}
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.card}>
        <Text style={styles.title}>{item.name}</Text>

        <Text style={styles.info}>
          Model: {item.model}
        </Text>

        <Text style={styles.info}>
          Manufacturer: {item.manufacturer}
        </Text>

        <Text style={styles.info}>
          Passengers: {item.passengers}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>

      {/* Lazy-loaded Star Wars header image */}
      <LazyImage />

      <Text style={styles.heading}>{type}</Text>

      {/* Search input */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Enter search term"
          placeholderTextColor="#777777"
          value={searchText}
          onChangeText={setSearchText}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
        />

        <TouchableOpacity
          style={styles.searchButton}
          onPress={handleSearch}
        >
          <Text style={styles.searchButtonText}>
            Search
          </Text>
        </TouchableOpacity>
      </View>

      {/* Search modal */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              Search Term
            </Text>

            <Text style={styles.modalText}>
              You entered: {submittedText}
            </Text>

            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.closeButtonText}>
                Close
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Display API results */}
      {loading ? (
        <ActivityIndicator
          size="large"
          color="#FFE81F"
          style={styles.loader}
        />
      ) : error ? (
        <Text style={styles.error}>{error}</Text>
      ) : (
        <FlatList
          data={items}
          renderItem={renderItem}
          keyExtractor={(item, index) =>
            item.url || index.toString()
          }
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );
}

// Bottom tab navigation.
function TabNavigation() {
  return (
    <Tab.Navigator
      screenOptions={{
        lazy: true,
        tabBarActiveTintColor: '#B59D00',
        tabBarInactiveTintColor: '#777777',
        tabBarIcon: ({ color }) => (
          <Text style={{ color, fontSize: 20 }}>
            ★
          </Text>
        ),
      }}
    >
      <Tab.Screen name="Planets" component={Screen} />
      <Tab.Screen name="Films" component={Screen} />
      <Tab.Screen name="Spaceships" component={Screen} />
    </Tab.Navigator>
  );
}

// Drawer navigation.
function DrawerNavigation() {
  return (
    <Drawer.Navigator
      screenOptions={{
        lazy: true,
        drawerActiveTintColor: '#B59D00',
      }}
    >
      <Drawer.Screen name="Planets" component={Screen} />
      <Drawer.Screen name="Films" component={Screen} />
      <Drawer.Screen name="Spaceships" component={Screen} />
    </Drawer.Navigator>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <NavigationContainer>
          {Platform.OS === 'android' ? (
            <DrawerNavigation />
          ) : (
            <TabNavigation />
          )}
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#101827',
    padding: 10,
  },

  headerImage: {
    width: '100%',
    height: 150,
    borderRadius: 8,
    marginBottom: 12,
  },

  heading: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFE81F',
    textAlign: 'center',
    marginBottom: 10,
  },

  card: {
    backgroundColor: '#304A63',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },

  title: {
    color: '#FFE81F',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },

  info: {
    color: '#FFFFFF',
    fontSize: 14,
  },

  searchContainer: {
    flexDirection: 'row',
    marginBottom: 12,
  },

  searchInput: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 6,
    padding: 10,
    marginRight: 8,
    color: '#000000',
  },

  searchButton: {
    backgroundColor: '#FFE81F',
    paddingHorizontal: 15,
    justifyContent: 'center',
    borderRadius: 6,
  },

  searchButtonText: {
    color: '#000000',
    fontWeight: 'bold',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  modalContent: {
    width: '80%',
    backgroundColor: '#304A63',
    borderRadius: 10,
    padding: 25,
    alignItems: 'center',
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFE81F',
    marginBottom: 10,
  },

  modalText: {
    color: '#FFFFFF',
    fontSize: 16,
    marginBottom: 15,
  },

  closeButton: {
    backgroundColor: '#FFFFFF',
    padding: 10,
    paddingHorizontal: 25,
    borderRadius: 6,
  },

  closeButtonText: {
    color: '#000000',
    fontWeight: 'bold',
  },

  loader: {
    marginTop: 30,
  },

  error: {
    color: '#FF5555',
    textAlign: 'center',
    marginTop: 20,
  },

  list: {
    paddingBottom: 10,
  },
});