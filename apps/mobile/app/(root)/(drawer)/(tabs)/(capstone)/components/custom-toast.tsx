import { useEffect, useRef } from 'react';
import { Animated, Text, StyleSheet } from 'react-native';

interface CustomToastProps {
    visible: boolean;
    message: string;
    duration?: number;
    onHide?: () => void;
}

const CustomToast = ({ visible, message, duration = 3000, onHide }: CustomToastProps) => {
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (visible) {
        // Fade in the toast
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
        }).start();

        // Fade out after a delay (duration)
        const timer = setTimeout(() => {
            Animated.timing(fadeAnim, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
            }).start(() => {
            if (onHide) {
                onHide();
            }
            });
        }, duration);

        return () => clearTimeout(timer);
        }
    }, [visible, fadeAnim, duration, onHide]);

    if (!visible) {
        return null;
    }

    return (
        <Animated.View style={[styles.toastContainer, { opacity: fadeAnim }]}>
        <Text style={styles.toastText}>{message}</Text>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    toastContainer: {
        position: 'absolute',
        top: '30%',
        alignSelf: 'center',
        width: '90%',
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: 10,
        borderRadius: 8,
        alignItems: 'center',
    },
    toastText: {
        color: 'white',
        fontSize: 16,
    },
});


export default CustomToast;