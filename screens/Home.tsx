
import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
  Alert,
  Keyboard,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { TextInput } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

const ORS_API_KEY = 'eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6IjI0ZmNhMDE4ZDI4YTRlNjJhZjY1MDMxN2U5NTYyMDFkIiwiaCI6Im11cm11cjY0In0=';
const TOMTOM_API_KEY = '3TnKarDFUpPuLXztHdbtkTyv3o0LIPXD'; 










const HomeScreen = () => {
  const mapRef = useRef<MapView>(null);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState<any>(null);
  const [roadStatus, setRoadStatus] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<any>(null);
  const [userAddress, setUserAddress] = useState<string>('Fetching your location...');












  // 🔹 Get user's current location + address
  useEffect(() => {
    (async () => {
      try {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setUserAddress('Location permission denied');
          return;
        }

        const loc = await Location.getCurrentPositionAsync({});
        const { latitude, longitude } = loc.coords;
        setUserLocation({ latitude, longitude });

        // Move map to user's location
        mapRef.current?.animateToRegion(
          {
            latitude,
            longitude,
            latitudeDelta: 0.05,
            longitudeDelta: 0.05,
          },
          1000
        );

        // Reverse geocode with TomTom
        const res = await fetch(
          `https://api.tomtom.com/search/2/reverseGeocode/${latitude},${longitude}.json?key=${TOMTOM_API_KEY}`
        );
        const data = await res.json();

        const address = data?.addresses?.[0]?.address?.freeformAddress;
        setUserAddress(address ? `📍 Your Location: ${address}` : '📍 Location found');
      } catch (err) {
        console.log('Location error:', err);
        setUserAddress('Unable to detect your location');
      }
    })();
  }, []);

  const fetchTomTomIncidents = async (lat: number, lon: number) => {
    try {
      const url = `https://api.tomtom.com/traffic/services/5/incidentDetails?key=${TOMTOM_API_KEY}&bbox=${lon-0.05},${lat-0.05},${lon+0.05},${lat+0.05}&fields=description,roadClosure,severity`;
      const res = await fetch(url);
      const data = await res.json();

      if (!data?.incidents?.length) {
        return `✅ No major incidents or accidents near ${query || 'your area'}.`;
      }

      const firstIncident = data.incidents[0];
      const severity = firstIncident.properties?.severity || 'unknown';
      const desc = firstIncident.properties?.description || 'Incident detected';
      const closure = firstIncident.properties?.roadClosure ? 'Road closed' : 'Passable';

      return `🚧 ${desc}\nSeverity: ${severity}\nStatus: ${closure}`;
    } catch (err) {
      console.log('TomTom error:', err);
      return '⚠️ Unable to fetch live incident data at the moment.';
    }
  };

  const handleSearch = async () => {
    Keyboard.dismiss();
    if (!query.trim()) {
      Alert.alert('Missing input', 'Please enter a valid area name');
      return;
    }

    setLoading(true);
    setRoadStatus(null);

    try {
      // 1️⃣ Geocode area
      const geoRes = await fetch(
        `https://api.openrouteservice.org/geocode/search?api_key=${ORS_API_KEY}&text=${encodeURIComponent(
          query.trim()
        )}&boundary.country=NG`
      );
      const geoData = await geoRes.json();
      if (!geoData?.features?.length) throw new Error('Location not found');

      const [lon, lat] = geoData.features[0].geometry.coordinates;
      setLocation({ latitude: lat, longitude: lon });

      // 2️⃣ ORS route info
      const endLon = lon + 0.01;
      const endLat = lat + 0.01;
      const dirRes = await fetch(
        `https://api.openrouteservice.org/v2/directions/driving-car?api_key=${ORS_API_KEY}&start=${lon},${lat}&end=${endLon},${endLat}`
      );
      const dirData = await dirRes.json();

      const summary = dirData.features?.[0]?.properties?.summary;
      const distanceKm = summary?.distance / 1000 || 0;
      const durationHrs = summary?.duration / 3600 || 1;
      const avgSpeed = distanceKm / durationHrs;

      let baseStatus = '';
      if (avgSpeed < 10)
        baseStatus = `🚨 ${query} is blocked. Heavy traffic reported.`;
      else if (avgSpeed < 25)
        baseStatus = `⚠️ ${query} has moderate traffic right now.`;
      else baseStatus = `✅ ${query} is free. Roads are clear.`;

      // 3️⃣ TomTom live incidents
      const incidentText = await fetchTomTomIncidents(lat, lon);

      // 4️⃣ Combine and show result
      setRoadStatus(`${baseStatus}\n\n${incidentText}`);

      // 5️⃣ Move map
      mapRef.current?.animateToRegion(
        {
          latitude: lat,
          longitude: lon,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        },
        1000
      );
    } catch (err: any) {
      console.log('ERROR:', err);
      Alert.alert('Error', err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <MapView
        ref={mapRef}
        style={styles.map}
        customMapStyle={darkMapStyle}
        showsUserLocation
      >
        {location && (
          <Marker coordinate={location} title="Selected Area" pinColor="#FFD23F" />
        )}
      </MapView>

      {/* Search Input */}
      <View style={styles.searchContainer}>
        <TextInput
          mode="outlined"
          placeholder="Enter an area (e.g. Ajah, Ikeja)"
          value={query}
          onChangeText={setQuery}
          outlineColor="#FFD23F"
          activeOutlineColor="#FFD23F"
          textColor="#fff"
          style={styles.input}
          placeholderTextColor="#bbb"
          left={<TextInput.Icon icon="map-marker" color="#FFD23F" />}
        />
        <TouchableOpacity
          style={styles.watchButton}
          onPress={handleSearch}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#000" />
          ) : (
            <>
              <Ionicons name="eye" size={20} color="#000" />
              <Text style={styles.watchText}>Watch</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Current User Location */}
      <View style={styles.userLocationBox}>
        <Text style={styles.userLocationText}>{userAddress}</Text>
      </View>

      {/* Status Panel */}
      {roadStatus && (
        <View style={styles.statusCard}>
          <Text style={styles.statusText}>{roadStatus}</Text>
        </View>
      )}
    </View>
  );
};

// 🔧 Styles
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  map: { flex: 1 },
  searchContainer: {
    position: 'absolute',
    top: 60,
    left: '5%',
    right: '5%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  input: {
    flex: 1,
    backgroundColor: '#111',
    color: '#fff',
  },
  watchButton: {
    backgroundColor: '#FFD23F',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  watchText: { color: '#000', fontWeight: '700', marginLeft: 6 },
  userLocationBox: {
    position: 'absolute',
    top: 125,
    left: '5%',
    right: '5%',
    backgroundColor: '#111',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderColor: '#FFD23F',
    borderWidth: 1,
  },
  userLocationText: {
    color: '#FFD23F',
    fontSize: 13,
    textAlign: 'center',
  },
  statusCard: {
    position: 'absolute',
    bottom: 40,
    left: '5%',
    right: '5%',
    backgroundColor: '#111',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderColor: '#FFD23F',
    borderWidth: 1,
  },
  statusText: { color: '#FFD23F', textAlign: 'center', fontSize: 14 },
});

const darkMapStyle = [
  { elementType: 'geometry', stylers: [{ color: '#1E1E1E' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#A9A9A9' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#000000' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#292929' }] },
  { featureType: 'road', elementType: 'labels.text.fill', stylers: [{ color: '#C5C5C5' }] },
  { featureType: 'poi', elementType: 'geometry', stylers: [{ color: '#181818' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0E0E0E' }] },
];

export default HomeScreen;
