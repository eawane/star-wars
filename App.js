import 'react-native-gesture-handler';
import React, { useState, useEffect, useRef } from 'react';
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
  Image,
  ScrollView,
} from 'react-native';

import {
  NavigationContainer,
  useIsFocused,
} from '@react-navigation/native';

import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Swipeable } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

const Tab = createBottomTabNavigator();
const Drawer = createDrawerNavigator();
const Stack = createNativeStackNavigator();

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

// Swipe left on a planet to open its details.
function PlanetCard({ item, navigation }) {
  const swipeableRef = useRef(null);

  const openDetails = () => {
    swipeableRef.current?.reset();

    navigation.navigate('PlanetDetails', {
      planet: item,
    });
  };

  return (
    <Swipeable
      ref={swipeableRef}
      friction={2}
      rightThreshold={40}
      overshootRight={false}
      containerStyle={styles.swipeContainer}
      renderRightActions={() => (
        <View style={styles.swipeAction}>
          <Text style={styles.swipeActionText}>
            Details
          </Text>
        </View>
      )}
      onSwipeableOpen={openDetails}
    >
      <View style={[styles.card, styles.swipeCard]}>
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

        <TouchableOpacity
          onPress={openDetails}
          style={styles.detailsLink}
          accessibilityRole="button"
        >
          <Text style={styles.detailsLinkText}>
            Swipe left or tap for details
          </Text>
        </TouchableOpacity>
      </View>
    </Swipeable>
  );
}

// Display the selected planet's API information.
function PlanetDetails({ route }) {
  const { planet } = route.params;

  const details = [
    ['Climate', planet.climate],
    ['Terrain', planet.terrain],
    ['Population', planet.population],
    ['Diameter', planet.diameter + ' km'],
    ['Gravity', planet.gravity],
    ['Rotation Period', planet.rotation_period + ' hours'],
    ['Orbital Period', planet.orbital_period + ' days'],
    ['Surface Water', planet.surface_water === 'unknown'
      ? 'Unknown'
      : planet.surface_water + '%'],
    ['Known Residents', planet.residents?.length || 0],
    ['Film Appearances', planet.films?.length || 0],
  ];

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.detailContent}
    >
      <LazyImage />

      <Text style={styles.heading}>{planet.name}</Text>

      <Text style={styles.detailSubtitle}>
        Planet Information
      </Text>

      <View style={styles.detailCard}>
        {details.map(([label, value]) => (
          <View key={label} style={styles.detailRow}>
            <Text style={styles.detailLabel}>
              {label}
            </Text>

            <Text style={styles.detailValue}>
              {String(value)}
            </Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function Screen({ route, navigation }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchText, setSearchText] = useState('');

  // Detect network availability.
  const { isConnected, isInternetReachable } = useNetInfo();

  const isOffline =
    Platform.OS === 'web'
      ? navigator.onLine === false
      : isConnected === false ||
        isInternetReachable === false;

  const type = route.name;

  useEffect(() => {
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
            'Unable to load data. Please check your internet connection.'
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

    // Reload data after reconnecting.
  }, [type, isOffline]);

  // Filter the list as the user types.
  const filteredItems = items.filter((item) => {
    const name = item.name || item.title || '';

    return name
      .toLowerCase()
      .includes(searchText.trim().toLowerCase());
  });

  function renderItem({ item }) {
    if (type === 'Planets') {
      return (
        <PlanetCard
          item={item}
          navigation={navigation}
        />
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
          placeholder={`Search ${type.toLowerCase()}...`}
          placeholderTextColor="#777777"
          value={searchText}
          onChangeText={setSearchText}
          returnKeyType="search"
          autoCorrect={false}
          accessibilityLabel={`Search ${type}`}
        />

        <TouchableOpacity
          style={styles.searchButton}
          onPress={() => setSearchText('')}
        >
          <Text style={styles.searchButtonText}>
            Clear
          </Text>
        </TouchableOpacity>
      </View>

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
          data={filteredItems}
          renderItem={renderItem}
          keyExtractor={(item, index) =>
            item.url || index.toString()
          }
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            <Text style={styles.emptyMessage}>
              No results found.
            </Text>
          }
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

function HomeNavigation() {
  return Platform.OS === 'android' ? (
    <DrawerNavigation />
  ) : (
    <TabNavigation />
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <NavigationContainer>
          <Stack.Navigator>
            <Stack.Screen
              name="Home"
              component={HomeNavigation}
              options={{ headerShown: false }}
            />

            <Stack.Screen
              name="PlanetDetails"
              component={PlanetDetails}
              options={{
                title: 'Planet Details',
                headerStyle: {
                  backgroundColor: '#101827',
                },
                headerTintColor: '#FFE81F',
              }}
            />
          </Stack.Navigator>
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
  emptyMessage: {
    color: '#FFFFFF',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 25,
  },
  swipeContainer: {
    marginBottom: 10,
    borderRadius: 8,
    overflow: 'hidden',
  },
  swipeCard: {
    marginBottom: 0,
  },
  swipeAction: {
    backgroundColor: '#FFE81F',
    width: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  swipeActionText: {
    color: '#101827',
    fontWeight: 'bold',
    fontSize: 16,
  },
  detailsLink: {
    marginTop: 12,
    alignSelf: 'flex-start',
  },
  detailsLinkText: {
    color: '#FFE81F',
    fontSize: 13,
    fontWeight: 'bold',
  },
  detailContent: {
    paddingBottom: 25,
  },
  detailSubtitle: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontSize: 16,
    marginBottom: 15,
  },
  detailCard: {
    backgroundColor: '#304A63',
    borderRadius: 10,
    padding: 15,
  },
  detailRow: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#46627C',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  detailLabel: {
    color: '#FFE81F',
    fontWeight: 'bold',
    fontSize: 14,
    flex: 1,
  },
  detailValue: {
    color: '#FFFFFF',
    fontSize: 14,
    flex: 1,
    textAlign: 'right',
  },
});
