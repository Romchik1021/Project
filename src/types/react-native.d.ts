import 'react-native';

declare module 'react-native' {
  interface ViewProps {
    className?: string;
  }
  interface TextProps {
    className?: string;
  }
  interface TouchableOpacityProps {
    className?: string;
  }
  interface TouchableHighlightProps {
    className?: string;
  }
  interface TouchableWithoutFeedbackProps {
    className?: string;
  }
  interface ScrollViewProps {
    className?: string;
  }
  interface TextInputProps {
    className?: string;
  }
  interface ImagePropsBase {
    className?: string;
  }
  interface ImageProps {
    className?: string;
  }
  interface ModalProps {
    className?: string;
  }
  interface PressableProps {
    className?: string;
  }
  interface FlatListProps<ItemT> {
    className?: string;
  }
  interface SectionListProps<ItemT, SectionT> {
    className?: string;
  }
  interface SwitchProps {
    className?: string;
  }
  interface ActivityIndicatorProps {
    className?: string;
  }
  interface KeyboardAvoidingViewProps {
    className?: string;
  }
  export const Slider: any;
}
