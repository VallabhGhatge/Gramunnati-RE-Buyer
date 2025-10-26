import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRoute } from '@react-navigation/native';
import Typography from '../components/ui/Typography';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import theme from '../theme';
import BackIcon from '../assets/icons/BackIcon';
import RefreshIcon from '../assets/icons/RefreshIcon';

interface FertilizerResult {
  urea: number;
  dap: number;
  mop: number;
}

const FertilizerCalculatorScreen = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const route = useRoute();
  const { selectedCrop } = route.params as { selectedCrop: any };

  const [plotSize, setPlotSize] = useState('10');
  const [nitrogen, setNitrogen] = useState('120');
  const [phosphorous, setPhosphorous] = useState('100');
  const [potassium, setPotassium] = useState('120');
  const [showResult, setShowResult] = useState(false);

  const cropNPK: Record<string, { N: number; P: number; K: number }> = {
    Apple: { N: 250, P: 175, K: 175 },
    Capsicum: { N: 150, P: 100, K: 100 },
    Carrot: { N: 80, P: 60, K: 50 },
    Coconut: { N: 500, P: 320, K: 1200 },
    Corn: { N: 150, P: 75, K: 75 },
    Cucumber: { N: 100, P: 50, K: 50 },
    Garlic: { N: 120, P: 60, K: 60 },
    "Green Peas": { N: 25, P: 50, K: 25 },
    Groundnut: { N: 20, P: 40, K: 40 },
    "Leafy Green": { N: 60, P: 40, K: 40 },
    Potato: { N: 180, P: 80, K: 100 },
  };

  // Fertilizer calculation logic
  const calculateFertilizer = (cropName: string, plotSizeHa: number): FertilizerResult => {
    const crop = cropNPK[cropName];
    if (!crop) throw new Error(`Unknown crop: ${cropName}`);

    const dapPerHa = crop.P / 0.46;
    const ureaPerHa = (crop.N - 0.18 * dapPerHa) / 0.46;
    const mopPerHa = crop.K / 0.60;

    return {
      urea: Math.round(Math.max(0, ureaPerHa * plotSizeHa)),
      dap: Math.round(Math.max(0, dapPerHa * plotSizeHa)),
      mop: Math.round(Math.max(0, mopPerHa * plotSizeHa)),
    };
  };

  const handleCalculate = () => {
    if (!plotSize || !nitrogen || !phosphorous || !potassium) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (parseFloat(plotSize) <= 0) {
      Alert.alert('Error', 'Plot size must be greater than 0');
      return;
    }

    setShowResult(true);
  };

  const handleChangeCrop = () => {
    navigation.goBack();
  };

  const handleBuyFertilizers = () => {
    (navigation as any).navigate('HomeMain');
  };

  const result = calculateFertilizer(selectedCrop.name, parseFloat(plotSize));

  if (showResult) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
            <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
              <BackIcon color={theme.colors.gray[700]} />
            </TouchableOpacity>
            <Typography variant="displayXs" style={styles.headerTitle}>
              Fertilizer Calculator
            </Typography>
          </View>
        </View>

        <ScrollView style={styles.content}>
          <Typography variant="textLg" style={styles.sectionTitle}>
            Output summary
          </Typography>
          <Typography variant="textSm" style={styles.sectionDescription}>
            Based on your input, here's the required fertilizer quantity
          </Typography>

          <View style={styles.resultCard}>
            <View style={styles.resultItem}>
              <Typography variant="textSm" style={styles.resultLabel}>Crop:</Typography>
              <Typography variant="textSm" style={styles.resultValue}>{selectedCrop.name}</Typography>
            </View>
            <View style={styles.resultItem}>
              <Typography variant="textSm" style={styles.resultLabel}>Plot size:</Typography>
              <Typography variant="textSm" style={styles.resultValue}>{plotSize} Acres</Typography>
            </View>
            <View style={styles.resultItem}>
              <Typography variant="textSm" style={styles.resultLabel}>Required fertilizer (per NPK value):</Typography>
            </View>
            <View style={styles.resultItem}>
              <Typography variant="textSm" style={styles.resultLabel}>Urea:</Typography>
              <Typography variant="textSm" style={styles.resultValue}>{result.urea} kg</Typography>
            </View>
            <View style={styles.resultItem}>
              <Typography variant="textSm" style={styles.resultLabel}>DAP:</Typography>
              <Typography variant="textSm" style={styles.resultValue}>{result.dap} kg</Typography>
            </View>
            <View style={styles.resultItem}>
              <Typography variant="textSm" style={styles.resultLabel}>MOP:</Typography>
              <Typography variant="textSm" style={styles.resultValue}>{result.mop} kg</Typography>
            </View>
          </View>

          <Button
            title="Buy Fertilizers"
            onPress={handleBuyFertilizers}
            style={styles.buyButton}
          />
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <BackIcon color={theme.colors.gray[700]} />
          </TouchableOpacity>
          <Typography variant="displayXs" style={styles.headerTitle}>
            Fertilizer Calculator
          </Typography>
        </View>
      </View>

      <ScrollView style={styles.content}>
        {/* Selected Crop Display */}
        <View style={styles.cropSelectionContainer}>
          <View style={styles.selectedCropTag}>
            <Image
              source={
                selectedCrop.image_url
                  ? { uri: selectedCrop.image_url }
                  : require('../assets/images/Coconut.png')
              }
              style={styles.cropEmoji}
            />
            <Typography variant="textSm" style={styles.cropTagText}>
              {selectedCrop.name}
            </Typography>
          </View>
          <TouchableOpacity
            style={styles.changeCropButton}
            onPress={handleChangeCrop}
          >
            <RefreshIcon size={16} color={theme.colors.primary[600]} />
            <Typography variant="textSm" style={styles.changeCropText}>
              Choose another crop
            </Typography>
          </TouchableOpacity>
        </View>

        {/* Input Section */}
        <Typography variant="textLg" style={styles.sectionTitle}>
          Enter Plot Details & NPK Values
        </Typography>
        <Typography variant="textSm" style={styles.sectionDescription}>
          We'll calculate fertilizer quantity based on your land and crop needs.
        </Typography>

        {/* Plot Size Input */}
        <View style={styles.inputSection}>
          <Typography variant="textSm" style={styles.inputLabel}>
            Plot size
          </Typography>
          <Input
            value={plotSize}
            onChangeText={setPlotSize}
            keyboardType="numeric"
            style={styles.plotSizeInput}
            endIcon={
              <View style={styles.unitSelector}>
                <Typography variant="textSm" style={styles.unitText}>
                  Acre
                </Typography>
              </View>
            }
          />
        </View>

        {/* NPK Requirements */}
        <Typography variant="textSm" style={styles.npkSectionTitle}>
          NPK Requirement (for selected crop)
        </Typography>

        <View style={styles.inputSection}>
          <Typography variant="textSm" style={styles.inputLabel}>
            Nitrogen (N)
          </Typography>
          <Input
            value={nitrogen}
            onChangeText={setNitrogen}
            placeholder="Enter value in kg"
            keyboardType="numeric"
            endIcon={
              <View style={styles.unitSelector}>
                <Typography variant="textSm" style={styles.unitText}>
                  Kg
                </Typography>
              </View>
            }
          />
        </View>

        <View style={styles.inputSection}>
          <Typography variant="textSm" style={styles.inputLabel}>
            Phosphorous (P)
          </Typography>
          <Input
            value={phosphorous}
            onChangeText={setPhosphorous}
            placeholder="Enter value in kg"
            keyboardType="numeric"
            endIcon={
              <View style={styles.unitSelector}>
                <Typography variant="textSm" style={styles.unitText}>
                  Kg
                </Typography>
              </View>
            }
          />
        </View>

        <View style={styles.inputSection}>
          <Typography variant="textSm" style={styles.inputLabel}>
            Potassium (K)
          </Typography>
          <Input
            value={potassium}
            onChangeText={setPotassium}
            placeholder="Enter value in kg"
            keyboardType="numeric"
            endIcon={
              <View style={styles.unitSelector}>
                <Typography variant="textSm" style={styles.unitText}>
                  Kg
                </Typography>
              </View>
            }
          />
        </View>

        <Button
          title="Calculate Fertilizer"
          onPress={handleCalculate}
          style={styles.calculateButton}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

export default FertilizerCalculatorScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray[200],
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontWeight: 'bold',
    color: theme.colors.gray[900],
  },
  title: {
    fontWeight: 'bold',
    color: '#333',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  cropSelectionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  selectedCropTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.gray[100],
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 8,
  },
  cropEmoji: {
    width: 20,
    height: 20,
  },
  cropTagText: {
    color: theme.colors.gray[700],
    fontWeight: '500',
  },
  changeCropButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  changeCropText: {
    color: theme.colors.primary[600],
    fontWeight: '500',
  },
  sectionTitle: {
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  sectionDescription: {
    color: theme.colors.gray[600],
    marginBottom: 24,
    fontWeight: 400
  },
  inputSection: {
    marginBottom: 20,
  },
  inputLabel: {
    color: theme.colors.gray[700],
    fontWeight: '500',
    marginBottom: 8,
  },
  plotSizeInput: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  unitSelector: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: theme.colors.gray[100],
    borderRadius: 8,
  },
  unitText: {
    color: theme.colors.gray[700],
    fontWeight: '500',
  },
  npkSectionTitle: {
    color: theme.colors.gray[700],
    fontWeight: '500',
    marginBottom: 16,
  },
  calculateButton: {
    backgroundColor: theme.colors.primary[600],
  },
  resultCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: theme.colors.gray[200],
  },
  resultItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  resultLabel: {
    color: theme.colors.gray[500],
    fontWeight: '500',
  },
  resultValue: {
    color: '#333',
    fontWeight: '600',
  },
  buyButton: {
    backgroundColor: theme.colors.primary[600],
    marginBottom: 20,
  },
});
