import 'react-native-gesture-handler';
import React, { useState, useEffect } from 'react';
import { useNetInfo } from '@react-native-community/netinfo';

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

// Lazy-load the header image.
function LazyImage() {
  const isFocused = useIsFocused();

  if (!isFocused) {
    return null;
  }

  return (
    <Image
      source={{
        uri: 'https://assets.science.nasa.gov/content/dam/science/cds/svs/a030000/a031100/a031143/heic2007a_5760x3240_print.jpg',
      }}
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

  // Detect network availability.
  const { isConnected, isInternetReachable } = useNetInfo();

 const isOffline =
  Platform.OS === 'web'
    ? navigator.onLine === false
    : isConnected === false ||
      isInternetReachable === false;
  const type = route.name;

  const handleSearch = () => {
    setSubmittedText(searchText);
    setModalVisible(true);
  };

  useEffect(() => {
    // Avoid fetching data when the network is unavailable.
    if (isOffline) {
      setLoading(false);
      return;
    }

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
          setError(
            'Unable to load data. Please check your internet connection and try again.'
          );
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

    // Reload data when the internet connection returns.
  }, [type, isOffline]);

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
      <LazyImage />

      <Text style={styles.heading}>{type}</Text>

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

      {/* Display a meaningful message when offline. */}
      {isOffline ? (
        <View style={styles.offlineContainer}>
          <Text style={styles.offlineTitle}>
            No Internet Connection
          </Text>

          <Text style={styles.offlineMessage}>
            Please check your network connection.
            Data will reload automatically when you reconnect.
          </Text>
        </View>
      ) : loading ? (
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
  offlineContainer: {
    backgroundColor: '#304A63',
    padding: 20,
    borderRadius: 8,
    marginTop: 15,
    borderWidth: 1,
    borderColor: '#FF5555',
  },
  offlineTitle: {
    color: '#FF5555',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  offlineMessage: {
    color: '#FFFFFF',
    fontSize: 16,
    textAlign: 'center',
  },
});
