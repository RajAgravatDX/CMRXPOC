import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  Animated,
  ImageSourcePropType,
  LayoutChangeEvent,
  PanResponder,
  PanResponderGestureState,
  Platform,
  StyleSheet,
  View,
} from 'react-native';
import {BlurView} from '@react-native-community/blur';
import type {BottomTabBarProps} from '@react-navigation/bottom-tabs';
import { GlassComponent } from './GlassComponent';

const TAB_BAR_H_PADDING = 6;
const TAB_BAR_HEIGHT = 70;
const PILL_V_INSET = 5;
const PILL_H_EXTRA = 4;
const ICON_SIZE = 26;

const SPRING_SNAP = {damping: 22, stiffness: 280, mass: 0.7, useNativeDriver: false};
const SPRING_UI = {damping: 16, stiffness: 220, useNativeDriver: true};

const ACTIVE_TINT = 'dodgerblue';

const ICON_MAP: Record<string, ImageSourcePropType> = {
  Home: require('../icons/home.png'),
  Settings: require('../icons/settings.png'),
  Notifications: require('../icons/bell.png'),
  Account: require('../icons/account.png'),
};

interface TabLayout {
  x: number;
  width: number;
  center: number;
}

export default function GlassTabBar({
  state,
  navigation,
  descriptors,
}: BottomTabBarProps) {
  const tabCount = state.routes.length;

  const [pressing, setPressing] = useState(false);
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const barScale = useRef(new Animated.Value(1)).current;
  const barTranslateY = useRef(new Animated.Value(0)).current;

  const layouts = useRef<TabLayout[]>([]);
  const barPageX = useRef(0);
  const isDragging = useRef(false);
  const dragHighlight = useRef(-1);
  const activeIndex = useRef(state.index);

  const pillX = useRef(new Animated.Value(0)).current;
  const pillW = useRef(new Animated.Value(0)).current;
  const tabScales = useRef(
    state.routes.map(() => new Animated.Value(1)),
  ).current;
  const tabOpacities = useRef(
    state.routes.map((_, i) =>
      new Animated.Value(i === state.index ? 1 : 0.85),
    ),
  ).current;
  const iconTintProgress = useRef(
    state.routes.map((_, i) =>
      new Animated.Value(i === state.index ? 1 : 0),
    ),
  ).current;

  const highlightTab = useCallback(
    (index: number) => {
      tabScales.forEach((scale, i) => {
        Animated.spring(scale, {
          ...SPRING_UI,
          toValue: i === index ? 1.18 : 1,
        }).start();
      });
      tabOpacities.forEach((opacity, i) => {
        Animated.spring(opacity, {
          ...SPRING_UI,
          toValue: i === index ? 1 : 0.85,
        }).start();
      });
      iconTintProgress.forEach((progress, i) => {
        progress.stopAnimation(() => {
          if (i === index) {
            Animated.timing(progress, {
              toValue: 1,
              duration: 180,
              useNativeDriver: true,
            }).start();
          } else {
            progress.setValue(0);
          }
        });
      });
    },
    [tabScales, tabOpacities, iconTintProgress],
  );

  const snapPillTo = useCallback(
    (index: number) => {
      const tab = layouts.current[index];
      if (!tab) {
        return;
      }
      Animated.spring(pillX, {
        ...SPRING_SNAP,
        toValue: tab.x - PILL_H_EXTRA,
      }).start();
      Animated.spring(pillW, {
        ...SPRING_SNAP,
        toValue: tab.width + PILL_H_EXTRA * 2,
      }).start();
    },
    [pillX, pillW],
  );

  useEffect(() => {
    activeIndex.current = state.index;
    if (!isDragging.current) {
      snapPillTo(state.index);
      highlightTab(state.index);
    }
  }, [state.index, snapPillTo, highlightTab]);

  const navigateTo = useCallback(
    (index: number) => {
      if (index < 0 || index >= tabCount || index === activeIndex.current) {
        return;
      }
      const route = state.routes[index];
      const event = navigation.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
      });
      if (!event.defaultPrevented) {
        activeIndex.current = index;
        navigation.navigate(route.name);
      }
    },
    [tabCount, state.routes, navigation],
  );

  const nearestIndex = (pageX: number): number => {
    const tabs = layouts.current;
    if (tabs.length < tabCount) {
      return -1;
    }
    const localX = pageX - barPageX.current - TAB_BAR_H_PADDING;
    let best = -1;
    let bestDist = Infinity;
    for (let i = 0; i < tabCount; i++) {
      const dist = Math.abs(localX - tabs[i].center);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    }
    return best;
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, g: PanResponderGestureState) =>
        Math.abs(g.dx) > 4,
      onPanResponderGrant: evt => {
        isDragging.current = true;
        dragHighlight.current = -1;
        longPressTimer.current = setTimeout(() => {
          setPressing(true);
          Animated.spring(barScale, {
            toValue: 1.08,
            damping: 14,
            stiffness: 200,
            mass: 0.6,
            useNativeDriver: true,
          }).start();
          Animated.spring(barTranslateY, {
            toValue: -6,
            damping: 14,
            stiffness: 200,
            mass: 0.6,
            useNativeDriver: true,
          }).start();
        }, 300);
        const idx = nearestIndex(evt.nativeEvent.pageX);
        if (idx >= 0) {
          dragHighlight.current = idx;
          snapPillTo(idx);
          highlightTab(idx);
        }
      },
      onPanResponderMove: evt => {
        const idx = nearestIndex(evt.nativeEvent.pageX);
        if (idx >= 0 && idx !== dragHighlight.current) {
          dragHighlight.current = idx;
          snapPillTo(idx);
          highlightTab(idx);
        }
      },
      onPanResponderRelease: evt => {
        isDragging.current = false;
        if (longPressTimer.current) {
          clearTimeout(longPressTimer.current);
          longPressTimer.current = null;
        }
        setPressing(false);
        Animated.spring(barScale, {
          toValue: 1,
          damping: 16,
          stiffness: 240,
          mass: 0.6,
          useNativeDriver: true,
        }).start();
        Animated.spring(barTranslateY, {
          toValue: 0,
          damping: 16,
          stiffness: 240,
          mass: 0.6,
          useNativeDriver: true,
        }).start();
        const idx = nearestIndex(evt.nativeEvent.pageX);
        const target = idx >= 0 ? idx : dragHighlight.current;
        if (target >= 0) {
          snapPillTo(target);
          highlightTab(target);
          navigateTo(target);
        }
        dragHighlight.current = -1;
      },
      onPanResponderTerminate: () => {
        isDragging.current = false;
        if (longPressTimer.current) {
          clearTimeout(longPressTimer.current);
          longPressTimer.current = null;
        }
        setPressing(false);
        Animated.spring(barScale, {
          toValue: 1,
          damping: 16,
          stiffness: 240,
          mass: 0.6,
          useNativeDriver: true,
        }).start();
        Animated.spring(barTranslateY, {
          toValue: 0,
          damping: 16,
          stiffness: 240,
          mass: 0.6,
          useNativeDriver: true,
        }).start();
        snapPillTo(activeIndex.current);
        highlightTab(activeIndex.current);
        dragHighlight.current = -1;
      },
    }),
  ).current;

  const handleTabLayout = (index: number, e: LayoutChangeEvent) => {
    const {x, width} = e.nativeEvent.layout;
    layouts.current[index] = {x, width, center: x + width / 2};
    if (index === activeIndex.current && !isDragging.current) {
      pillX.setValue(x - PILL_H_EXTRA);
      pillW.setValue(width + PILL_H_EXTRA * 2);
    }
  };

  const handleBarLayout = (e: LayoutChangeEvent) => {
    (e.target as any).measureInWindow?.((pageX: number) => {
      barPageX.current = pageX;
    });
  };

  const pillHeight = TAB_BAR_HEIGHT - PILL_V_INSET * 2;
  // const pillHeight = 80;

  return (
    <View style={styles.wrapper}>
      <View
        style={styles.container}
        onLayout={handleBarLayout}
        {...panResponder.panHandlers}>
        {/* Main blur background */}
        {/* <BlurView
          style={StyleSheet.absoluteFill}
          blurType={pressing ? 'light' : 'dark'}
          blurAmount={3}
          reducedTransparencyFallbackColor="#1B1B2F"
        /> */}

        {/* Subtle tint overlay */}
        {/* <View style={styles.overlay} /> */}

        {/* Top highlight edge for glass refraction */}
        {/* <View style={styles.topHighlight} /> */}

        {/* Liquid glass pill indicator */}
        <Animated.View
          style={[
            styles.pill,
            {
              height: pillHeight,
              borderRadius: pillHeight / 2,
              transform: [{translateX: pillX}],
              width: pillW,
            },
          ]}
          >
            <GlassComponent />
        </Animated.View>
        

        {/* Tab items */}
        <View style={styles.tabsRow}>
          {state.routes.map((route, index) => {
            const {options} = descriptors[route.key];
            const label = options.tabBarLabel ?? options.title ?? route.name;
            const icon = ICON_MAP[route.name];

            const tintColor = iconTintProgress[index].interpolate({
              inputRange: [0, 1],
              outputRange: ['#ffffff', ACTIVE_TINT],
              extrapolate: 'clamp',
            });

            return (
              <View
                key={route.key}
                onLayout={e => handleTabLayout(index, e)}
                style={styles.tabItem}>
                <Animated.Image
                  source={icon}
                  style={[
                    styles.icon,
                    {
                      tintColor,
                      transform: [{scale: tabScales[index]}],
                      opacity: tabOpacities[index],
                    },
                  ]}
                  resizeMode="contain"
                />
                <Animated.Text
                  style={[
                    styles.label,
                    {opacity: tabOpacities[index], color: tintColor},
                  ]}>
                  {String(label)}
                </Animated.Text>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const PILL_HEIGHT = TAB_BAR_HEIGHT - PILL_V_INSET * 2;

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 34 : 16,
    left: 16,
    right: 16,
    alignItems: 'center',
  },
  container: {
    height: TAB_BAR_HEIGHT,
    borderRadius: TAB_BAR_HEIGHT / 2,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 0.8,
    borderColor: 'rgba(255,255,255,0.22)',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 12},
    shadowOpacity: 0.35,
    shadowRadius: 28,
    elevation: 20,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(40,40,50,0.35)',
  },
  topHighlight: {
    position: 'absolute',
    top: 0,
    left: 20,
    right: 20,
    height: 0.5,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  pill: {
    position: 'absolute',
    top: PILL_V_INSET,
    // left: TAB_BAR_H_PADDING,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.12)',
    shadowColor: 'rgba(255,255,255,0.5)',
    shadowOffset: {width: 0, height: -1},
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
    // height: 60
  },
  pillHighlightTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: PILL_HEIGHT * 0.45,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  pillShadowBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: PILL_HEIGHT * 0.4,
    backgroundColor: 'rgba(0,0,0,0.08)',
  },
  pillReflection: {
    position: 'absolute',
    top: 2,
    left: '15%',
    right: '15%',
    height: PILL_HEIGHT * 0.25,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  tabsRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: TAB_BAR_H_PADDING,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  icon: {
    width: ICON_SIZE,
    height: ICON_SIZE,
    marginBottom: 2,
  },
  label: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.1,
  },
});

