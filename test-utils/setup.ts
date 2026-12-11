/**
 * Global Jest setup: native module mocks, deterministic environment and
 * per-test cleanup. Keep this file free of app-specific state.
 */
import '@testing-library/react-native';
import { cleanup } from '@testing-library/react-native';
import { server } from './server';
import { resetRouterMock } from './routerMock';
import { socketMock } from './socketMock';

// Use axios' Node adapter so MSW can intercept HTTP calls in the Jest process.
import { api } from '@/shared/services/api';

jest.mock('nativewind', () => ({
  useColorScheme: () => ({
    colorScheme: 'dark',
    setColorScheme: jest.fn(),
    toggleColorScheme: jest.fn(),
  }),
  cssInterop: (component: unknown) => component,
  remapProps: (component: unknown) => component,
  styled: (component: unknown) => component,
  vars: () => ({}),
}));

jest.mock('expo-router', () => {
  const actual = jest.requireActual('expo-router');
  const { mockRouter, mockNavigation, mockSearchParams } = require('./routerMock');
  return {
    ...actual,
    useRouter: () => mockRouter,
    useNavigation: () => mockNavigation,
    useLocalSearchParams: () => mockSearchParams,
    useFocusEffect: (cb: () => void | (() => void)) => {
      const React = require('react');
      React.useEffect(cb, [cb]);
    },
    Redirect: ({ href }: { href: string }) => {
      const React = require('react');
      const { Text } = require('react-native');
      return React.createElement(Text, { testID: 'redirect' }, href);
    },
  };
});

jest.mock('expo-linear-gradient', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    LinearGradient: ({ children, ...props }: { children?: unknown }) =>
      React.createElement(View, props, children),
  };
});

jest.mock('react-native-reanimated', () => require('react-native-reanimated/mock'));

jest.mock('react-native-keyboard-controller', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    KeyboardProvider: ({ children }: { children?: unknown }) =>
      React.createElement(View, null, children),
    KeyboardStickyView: ({ children, ...props }: { children?: unknown }) =>
      React.createElement(View, props, children),
    KeyboardAvoidingView: ({ children, ...props }: { children?: unknown }) =>
      React.createElement(View, props, children),
    useKeyboardContext: () => ({ height: 0 }),
  };
});

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const mockSecureStore = new Map<string, string>();
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(async (key: string) => mockSecureStore.get(key) ?? null),
  setItemAsync: jest.fn(async (key: string, value: string) => {
    mockSecureStore.set(key, value);
  }),
  deleteItemAsync: jest.fn(async (key: string) => {
    mockSecureStore.delete(key);
  }),
}));

jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  getPermissionsAsync: jest.fn(async () => ({ status: 'granted' })),
  requestPermissionsAsync: jest.fn(async () => ({ status: 'granted' })),
  getExpoPushTokenAsync: jest.fn(async () => ({ data: 'ExponentPushToken[test]' })),
  addNotificationResponseReceivedListener: jest.fn(() => ({ remove: jest.fn() })),
  addNotificationReceivedListener: jest.fn(() => ({ remove: jest.fn() })),
  AndroidImportance: { MAX: 5, HIGH: 4, DEFAULT: 3 },
  setNotificationChannelAsync: jest.fn(async () => null),
}));

jest.mock('expo-device', () => ({ isDevice: true }));

jest.mock('expo-constants', () => ({
  __esModule: true,
  default: {
    expoConfig: { extra: { eas: { projectId: 'test-project-id' } } },
  },
}));

jest.mock('expo', () => ({
  ...jest.requireActual('expo'),
  isRunningInExpoGo: () => false,
}));

jest.mock('expo-video', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    useVideoPlayer: jest.fn((source: string, setup?: (player: { loop: boolean }) => void) => {
      const player = { loop: true };
      setup?.(player);
      return player;
    }),
    VideoView: ({ testID }: { testID?: string }) =>
      React.createElement(View, { testID: testID ?? 'expo-video-view' }),
  };
});

jest.mock('expo-image-picker', () => ({
  requestMediaLibraryPermissionsAsync: jest.fn(async () => ({ status: 'granted' })),
  requestCameraPermissionsAsync: jest.fn(async () => ({ status: 'granted' })),
  launchImageLibraryAsync: jest.fn(async () => ({ canceled: true, assets: [] })),
  launchCameraAsync: jest.fn(async () => ({ canceled: true, assets: [] })),
  MediaTypeOptions: { Images: 'Images' },
}));

jest.mock('expo-file-system', () => ({
  File: class File {
    uri: string;
    constructor(uri: string) {
      this.uri = uri;
    }
  },
  Paths: { cache: '/cache' },
}));

jest.mock('expo-linking', () => ({
  openURL: jest.fn(async () => true),
  createURL: jest.fn((path: string) => `carmarket://${path}`),
  parse: jest.fn(() => ({ path: '', queryParams: {} })),
}));

jest.mock('expo-web-browser', () => ({
  openBrowserAsync: jest.fn(async () => ({ type: 'dismiss' })),
  maybeCompleteAuthSession: jest.fn(),
}));

jest.mock('socket.io-client', () => require('./socketMock'));

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

jest.mock('react-native-svg', () => {
  const React = require('react');
  const { View } = require('react-native');
  const createComponent = (name: string) => {
    const Component = (props: { children?: unknown; testID?: string }) =>
      React.createElement(
        View,
        { ...props, testID: props.testID ?? `svg-${name}` },
        props.children,
      );
    Component.displayName = name;
    return Component;
  };
  return {
    __esModule: true,
    default: createComponent('Svg'),
    Svg: createComponent('Svg'),
    Path: createComponent('Path'),
    Circle: createComponent('Circle'),
    Rect: createComponent('Rect'),
    G: createComponent('G'),
    Line: createComponent('Line'),
    Polygon: createComponent('Polygon'),
    Polyline: createComponent('Polyline'),
    Defs: createComponent('Defs'),
    LinearGradient: createComponent('LinearGradient'),
    Stop: createComponent('Stop'),
    ClipPath: createComponent('ClipPath'),
    Use: createComponent('Use'),
    Mask: createComponent('Mask'),
  };
});
api.defaults.adapter = 'http';

beforeAll(() => {
  server.listen({ onUnhandledRequest: 'warn' });
});

afterEach(() => {
  server.resetHandlers();
  cleanup();
  resetRouterMock();
  socketMock.reset();
});

afterAll(() => {
  server.close();
});
