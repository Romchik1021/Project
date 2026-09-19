declare module 'react-native-reanimated' {
  export function useSharedValue<T = any>(initialValue: T): { value: T };
  export const useAnimatedStyle: any;
  export const withRepeat: any;
  export const withTiming: any;
  export const withSpring: any;
  export const Easing: any;
  export const cancelAnimation: any;
  export const runOnJS: any;
  export const interpolate: any;
  export const Extrapolate: any;
  const Animated: any;
  export default Animated;
}

declare module '@shopify/flash-list' {
  export const FlashList: any;
}

declare module 'expo-av' {
  export namespace Audio {
    export interface PlaybackStatus {
      isLoaded: boolean;
      isPlaying?: boolean;
      durationMillis?: number;
      positionMillis?: number;
      rate?: number;
      shouldPlay?: boolean;
      volume?: number;
      isMuted?: boolean;
      isLooping?: boolean;
      didJustFinish?: boolean;
    }
    export class Sound {
      static createAsync(
        source: any,
        initialStatus?: Partial<PlaybackStatus>,
        onPlaybackStatusUpdate?: (status: PlaybackStatus) => void,
        downloadFirst?: boolean
      ): Promise<{ sound: Sound; status: PlaybackStatus }>;

      loadAsync(source: any, initialStatus?: Partial<PlaybackStatus>, downloadFirst?: boolean): Promise<PlaybackStatus>;
      unloadAsync(): Promise<PlaybackStatus>;
      playAsync(): Promise<PlaybackStatus>;
      replayAsync(status?: Partial<PlaybackStatus>): Promise<PlaybackStatus>;
      pauseAsync(): Promise<PlaybackStatus>;
      stopAsync(): Promise<PlaybackStatus>;
      setPositionAsync(millis: number): Promise<PlaybackStatus>;
      setVolumeAsync(volume: number): Promise<PlaybackStatus>;
      setIsLoopingAsync(isLooping: boolean): Promise<PlaybackStatus>;
      getStatusAsync(): Promise<PlaybackStatus>;
    }
    export function setAudioModeAsync(options: any): Promise<void>;
  }
}

declare module 'expo-haptics' {
  export enum ImpactFeedbackStyle {
    Light = 'light',
    Medium = 'medium',
    Heavy = 'heavy',
  }
  export enum NotificationFeedbackType {
    Success = 'success',
    Warning = 'warning',
    Error = 'error',
  }
  export function impactAsync(style?: ImpactFeedbackStyle): Promise<void>;
  export function notificationAsync(type?: NotificationFeedbackType): Promise<void>;
  export function selectionAsync(): Promise<void>;
}

declare module 'expo-font' {
  export type FontSource = string | number | { uri: string; display?: string };
  export function loadAsync(map: Record<string, FontSource> | string, source?: FontSource): Promise<void>;
  export function isLoaded(fontFamily: string): boolean;
  export function isLoading(fontFamily: string): boolean;
  export function useFonts(map: Record<string, FontSource>): [boolean, Error | null];
}

declare module 'zustand' {
  export function create<T>(fn?: any): any;
}

declare module 'zustand/middleware' {
  export const persist: any;
  export const createJSONStorage: any;
  export type StateStorage = {
    getItem: (name: string) => string | null | Promise<string | null>;
    setItem: (name: string, value: string) => void | Promise<void>;
    removeItem: (name: string) => void | Promise<void>;
  };
}

declare module 'react-native-mmkv' {
  export class MMKV {
    constructor(options?: { id?: string; path?: string; encryptionKey?: string });
    getString(key: string): string | undefined;
    set(key: string, value: string | number | boolean): void;
    delete(key: string): void;
    clearAll(): void;
  }
}

declare module 'react-native-svg' {
  import { ComponentType } from 'react';
  export const Svg: ComponentType<any>;
  export const Path: ComponentType<any>;
  export const Defs: ComponentType<any>;
  export const LinearGradient: ComponentType<any>;
  export const Stop: ComponentType<any>;
  export const Ellipse: ComponentType<any>;
  export const G: ComponentType<any>;
  export const Circle: ComponentType<any>;
  export const Rect: ComponentType<any>;
  export const Line: ComponentType<any>;
  export default Svg;
}


declare module '*.css';

declare const require: any;


