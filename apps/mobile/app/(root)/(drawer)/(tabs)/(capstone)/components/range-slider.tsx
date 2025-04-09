import { View, Text } from 'react-native';
import RangeSlider from 'react-native-range-slider-expo';

interface PriceRangeSliderProps {
    label: string;
    min: number;
    max: number;
    currentRange: { min: number; max: number };
    onValuesChange: (min: number, max: number) => void;
}

const CRangeSlider: React.FC<PriceRangeSliderProps> = ({ label, min, max, currentRange, onValuesChange }) => {
    return (
        <View className='ml-4 mr-4 mt-4 h-32'>
            <Text className='font-bold'>{label}</Text>
            <RangeSlider
                min={min}
                max={max}
                initialFromValue={currentRange.min}
                initialToValue={currentRange.max}
                step={1}
                fromValueOnChange={(value) => {
                    onValuesChange(value, currentRange.max);
                }}
                toValueOnChange={(value) => {
                    onValuesChange(currentRange.min, value);
                }}
                styleSize="small"
                fromKnobColor="rgb(30, 216, 126)"
                toKnobColor="rgb(30, 216, 126)"
                valueLabelsBackgroundColor="rgb(30, 216, 126)"
                inRangeBarColor="rgb(0, 245, 110)"
                outOfRangeBarColor="rgb(208, 250, 229)"
            />
        </View>
    );
};

export default CRangeSlider;
