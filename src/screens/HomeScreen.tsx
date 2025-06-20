import React from 'react';
import { View, Text, TouchableWithoutFeedback, Keyboard, StyleSheet, ScrollView, Dimensions, TouchableOpacity, Image, FlatList } from 'react-native';
import Logo1 from '../assets/icons/Logo1';
import theme from '../theme';
import { SafeAreaView } from 'react-native-safe-area-context';
import HeartIcon from '../assets/icons/HeartIcon';
import WalletIcon from '../assets/icons/WalletIcon';
import Typography from '../components/ui/Typography';
import Input from '../components/ui/Input';
import SearchIcon from '../assets/icons/SearchIcon';

const posterImageSource = require('../assets/images/Poster1.png');
const poster2ImageSource = require('../assets/images/Poster2.png');
const posterImageDimensions = Image.resolveAssetSource(posterImageSource);
const posterHeight = 160;
const posterWidth = (posterImageDimensions.width / posterImageDimensions.height) * posterHeight;

const posters = [
  {
    backgroundColor: '#FDEEDC',
    image: posterImageSource,
    width: posterWidth,
  },
  {
    backgroundColor: '#FDEEDC',
    image: poster2ImageSource,
    width: posterWidth,
  },
  {
    backgroundColor: '#FDEEDC',
    image: posterImageSource,
    width: posterWidth,
  },
];

const HomeScreen = () => {
  const [searchValue, setSearchValue] = React.useState('');
  const [activeIndex, setActiveIndex] = React.useState(0);
  const flatListRef = React.useRef<FlatList>(null);

  const renderPoster = ({ item, index }: { item: any; index: number }) => (
    <View style={[styles.posterCard, { width: posterWidth, backgroundColor: item.backgroundColor }]}>
      <Image source={item.image} style={styles.posterImage} />
    </View>
  );

  const onViewableItemsChanged = React.useCallback(({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      setActiveIndex(viewableItems[0].index);
    }
  }, []);

  const viewabilityConfig = {
    itemVisiblePercentThreshold: 50,
  };

  const renderPaginationDots = () => (
    <View style={styles.paginationContainer}>
      {posters.map((_, index) => (
        <View
          key={index}
          style={[
            styles.paginationDot,
            { backgroundColor: index === activeIndex ? theme.colors.primary[500] : theme.colors.gray[300] }
          ]}
        />
      ))}
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.content}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, }}>
            <Logo1 height={40} width={40} />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12,  }}>
              <HeartIcon />
              <WalletIcon />
            </View>
          </View>
          <View style={{ paddingVertical: 12, gap: 12, paddingHorizontal: 14, }}>
            <Typography variant='textLg' style={styles.title}>
              👋🏼 Welcome back
            </Typography>
            <Input
              value={searchValue}
              onChangeText={setSearchValue}
              placeholder='Search for fertilizers, composts, etc'
              startIcon={<SearchIcon />}
            />
          </View>
          <View >
            <FlatList
            style={{paddingLeft: 14,}}
              ref={flatListRef}
              data={posters}
              renderItem={renderPoster}
              keyExtractor={(_, index) => index.toString()}
              horizontal
              showsHorizontalScrollIndicator={false}
              pagingEnabled
              snapToInterval={posterWidth + 16} // poster width + margin
              decelerationRate="fast"
              onViewableItemsChanged={onViewableItemsChanged}
              viewabilityConfig={viewabilityConfig}
              contentContainerStyle={styles.carouselContainer}
            />
            {renderPaginationDots()}
          </View>
        </View>
      </TouchableWithoutFeedback>
    </SafeAreaView>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.gray[50],
  },
  content: {
    flex: 1,
    paddingTop: 12,
    justifyContent: 'flex-start',
    gap: 12,
  },
  title: {
    fontWeight: '500'
  },
  posterCard: {
    height: 160,
    borderRadius: 16,
    overflow: 'hidden',
    marginRight: 16,
  },
  posterImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  carouselContainer: {
    paddingLeft: 0,
  },
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
    gap: 8,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
}
)