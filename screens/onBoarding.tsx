import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, StatusBar, Dimensions, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';

const { width, height } = Dimensions.get('window');





const OnBoarding= () => {
  const navigation = useNavigation();

  const handleStart = () => {
    navigation.navigate('Home' as never); 
  };








  return (
    <LinearGradient colors={['#000000', '#313131ff']}  style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />

      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Logo + Text */}
        <View style={styles.center}>
          <Image
            source={require('../assets/road-watch.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.title}>RoadWatch</Text>
          <Text style={styles.subtitle}>Nigeria’s eyes on the road.</Text>
        </View>

        {/* Button + Footer */}
        <View style={styles.bottom}>
          <TouchableOpacity style={styles.button} onPress={handleStart}>
            <Text style={styles.buttonText}>Open Map</Text>
          </TouchableOpacity>

          <Text style={styles.footer}>Powered by Nigerians, for Nigerians.</Text>
        </View>
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  
    scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: width * 0.06,
    paddingVertical: height * 0.06,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  center: {
    alignItems: 'center',
    marginTop: height * 0.1,
  },
  logo: {
    width: width * 0.8,
    height: height * 0.18,
    marginBottom: height * 0.02,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  subtitle: {
    color: '#BBBBBB',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 10,
  },
  bottom: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 50,
  },
  button: {
    width: '100%',
    backgroundColor: '#FFD23F',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#000',
    fontSize: 18,
    fontWeight: '600',
  },
  footer: {
    color: '#777',
    fontSize: 14,
    marginTop: 20,
  },
});

export default OnBoarding;
