
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Animated,
  Text,
  TextInput,
  Platform,
  TouchableOpacity,
  Alert,
} from 'react-native';
import DeviceInfo from 'react-native-device-info';

import { styles } from '../login_style';
import ERPButton from '../../../../components/button/ERPButton';
import { ERP_COLOR_CODE } from '../../../../utils/constants';

interface OTPVerificationProps {
  otp: string | number;
  user?: string;
  isLoading?: boolean;
  onVerificationSuccess: (isVerified: boolean) => void;
  onResendOTP: () => Promise<boolean>;
  onBack?: () => void;
}

const MAX_OTP_ATTEMPTS = 5;
const RESEND_TIME = 30;

const OTPVerification: React.FC<OTPVerificationProps> = ({
  otp: parentOtp,
  user,
  isLoading = false,
  onVerificationSuccess,
  onResendOTP,
  onBack,
}) => {
  const [enteredOtp, setEnteredOtp] = useState('');
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [isBlocked, setIsBlocked] = useState(false);
  const [countdown, setCountdown] = useState(RESEND_TIME);
  const [canResend, setCanResend] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const inputRef = useRef<TextInput>(null);
  const buttonScale = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const isIpad =
    (Platform.OS === 'ios' && Platform.isPad) ||
    DeviceInfo.isTablet() ||
    Platform.isTV;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();

    const focusTimer = setTimeout(() => {
      inputRef.current?.focus();
    }, 400);

    return () => clearTimeout(focusTimer);
  }, []);

  // Resend countdown
  useEffect(() => {
    if (countdown <= 0) {
      setCanResend(true);
      return;
    }

    const timer = setTimeout(() => {
      setCountdown(prev => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown]);

  // Button animation
  useEffect(() => {
    if (!isLoading && !isResending) {
      Animated.sequence([
        Animated.spring(buttonScale, {
          toValue: 1.04,
          friction: 3,
          useNativeDriver: true,
        }),
        Animated.spring(buttonScale, {
          toValue: 1,
          friction: 3,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isLoading, isResending]);

  // Verify OTP
  const handleVerifyOTP = () => {
    if (
      enteredOtp.length !== 6 ||
      isLoading ||
      isBlocked ||
      isResending
    ) {
      return;
    }

    const isVerified =
      enteredOtp === String(parentOtp).trim();

    if (isVerified) {
      setErrorMessage('');
      onVerificationSuccess(true);
      return;
    }

    const attempts = wrongAttempts + 1;

    setWrongAttempts(attempts);
    setEnteredOtp('');

    if (attempts >= MAX_OTP_ATTEMPTS) {
      setIsBlocked(true);
      setErrorMessage(
        'Maximum 5 incorrect attempts reached. Your current OTP is blocked.'
      );
      return;
    }

    const remaining = MAX_OTP_ATTEMPTS - attempts;

    setErrorMessage(
      `Incorrect OTP. ${remaining} attempt(s) remaining.`
    );

    inputRef.current?.focus();
  };

  // Resend OTP
  const handleResendOTP = async () => {
    if (
      !canResend ||
      isLoading ||
      isResending
    ) {
      return;
    }

    setIsResending(true);
    setErrorMessage('');

    try {
      const success = await onResendOTP();

      if (success) {
        setEnteredOtp('');
        setWrongAttempts(0);
        setIsBlocked(false);
        setCountdown(RESEND_TIME);
        setCanResend(false);

        setTimeout(() => {
          inputRef.current?.focus();
        }, 300);
      } else {
        Alert.alert(
          'OTP',
          'Unable to resend OTP. Please try again.'
        );
      }
    } catch (error) {
      Alert.alert(
        'OTP',
        'Something went wrong while resending OTP.'
      );
    } finally {
      setIsResending(false);
    }
  };

  const remainingAttempts =
    MAX_OTP_ATTEMPTS - wrongAttempts;

  return (
    <Animated.View
      style={{
        opacity: fadeAnim,
        transform: [
          {
            translateY: fadeAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [20, 0],
            }),
          },
        ],
        padding: 20,
        marginHorizontal: 12,
        backgroundColor: ERP_COLOR_CODE.ERP_WHITE,
        borderRadius: 8,
        borderWidth: 0.8,
        borderColor: ERP_COLOR_CODE.ERP_BORDER_LINE,
      }}
    >
      {/* Header */}
      <View style={{ alignItems: 'center', marginBottom: 24 }}>
        <Text
          style={{
            fontSize: 23,
            fontWeight: '700',
            color: ERP_COLOR_CODE.ERP_COLOR,
            marginBottom: 8,
          }}
        >
          Verify OTP
        </Text>

        <Text
          style={{
            fontSize: 13,
            color: ERP_COLOR_CODE.ERP_999,
            textAlign: 'center',
          }}
        >
          Enter the 6-digit verification code.
        </Text>

        {!!user && (
          <Text
            style={{
              fontSize: 14,
              fontWeight: '600',
              color: ERP_COLOR_CODE.ERP_COLOR,
              marginTop: 8,
            }}
          >
            {user}
          </Text>
        )}
      </View>

      {/* OTP Boxes */}
      <TouchableOpacity
        activeOpacity={1}
        disabled={isBlocked || isLoading || isResending}
        onPress={() => inputRef.current?.focus()}
      >
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'center',
            gap: 9,
            marginBottom: 24,
          }}
        >
          {Array.from({ length: 6 }).map((_, index) => {
            const active = index === enteredOtp.length;

            return (
              <View
                key={index}
                style={{
                  width: 42,
                  height: 50,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor:
                    active && !isBlocked
                      ? ERP_COLOR_CODE.ERP_COLOR
                      : ERP_COLOR_CODE.ERP_BORDER_LINE,
                  backgroundColor: ERP_COLOR_CODE.ERP_WHITE,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text
                  style={{
                    fontSize: 21,
                    fontWeight: '700',
                    color: ERP_COLOR_CODE.ERP_COLOR,
                  }}
                >
                  {enteredOtp[index] || ''}
                </Text>
              </View>
            );
          })}
        </View>
      </TouchableOpacity>

      {/* Hidden OTP Input */}
      <TextInput
        ref={inputRef}
        value={enteredOtp}
        onChangeText={value => {
          setEnteredOtp(
            value.replace(/[^0-9]/g, '').slice(0, 6)
          );
          setErrorMessage('');
        }}
        keyboardType="number-pad"
        maxLength={6}
        autoFocus
        caretHidden
        editable={!isBlocked && !isLoading && !isResending}
        style={{
          position: 'absolute',
          width: 1,
          height: 1,
          opacity: 0,
        }}
      />

      {/* Attempt Counter */}
      {wrongAttempts > 0 && !isBlocked && (
        <Text
          style={{
            color: '#D97706',
            textAlign: 'center',
            fontSize: 13,
            marginBottom: 12,
          }}
        >
          {wrongAttempts}/{MAX_OTP_ATTEMPTS} attempts used.
          {'\n'}
          {remainingAttempts} attempts remaining.
        </Text>
      )}

      {/* Error Message */}
      {!!errorMessage && (
        <Text
          style={{
            color: isBlocked ? '#DC2626' : '#D97706',
            textAlign: 'center',
            fontSize: 13,
            fontWeight: isBlocked ? '700' : '500',
            marginBottom: 14,
          }}
        >
          {errorMessage}
        </Text>
      )}

      {/* Verify Button */}
      <Animated.View
        style={{ transform: [{ scale: buttonScale }] }}
      >
        <ERPButton
          text={
            isBlocked
              ? 'Verification Blocked'
              : isLoading
                ? 'Verifying...'
                : 'Verify OTP'
          }
          isLoading={isLoading}
          isApiLoading={false}
          onPress={handleVerifyOTP}
          color={
            isLoading ||
            enteredOtp.length !== 6 ||
            isBlocked ||
            isResending
              ? '#aaa'
              : ERP_COLOR_CODE.ERP_COLOR
          }
          disabled={
            isLoading ||
            enteredOtp.length !== 6 ||
            isBlocked ||
            isResending
          }
          style={[
            styles.loginButton,
            {
              backgroundColor: ERP_COLOR_CODE.ERP_APP_COLOR,
            },
            isIpad && { paddingVertical: 18 },
          ]}
          textStyle={styles.loginButtonText}
        />
      </Animated.View>

      {/* Resend OTP */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'center',
          alignItems: 'center',
          marginTop: 22,
          flexWrap: 'wrap',
        }}
      >
        <Text
          style={{
            fontSize: 13,
            color: ERP_COLOR_CODE.ERP_999,
          }}
        >
          Didn't receive OTP?{' '}
        </Text>

        <TouchableOpacity
          disabled={!canResend || isLoading || isResending}
          onPress={handleResendOTP}
        >
          <Text
            style={{
              fontSize: 13,
              fontWeight: '700',
              color:
                canResend && !isLoading && !isResending
                  ? ERP_COLOR_CODE.ERP_COLOR
                  : ERP_COLOR_CODE.ERP_999,
            }}
          >
            {isResending
              ? 'Sending...'
              : canResend
                ? 'Resend OTP'
                : `Resend in ${countdown}s`}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Back to Login */}
      {!!onBack && (
        <TouchableOpacity
          onPress={onBack}
          style={{ alignItems: 'center', marginTop: 20 }}
        >
          <Text
            style={{
              fontSize: 13,
              fontWeight: '600',
              color: ERP_COLOR_CODE.ERP_COLOR,
            }}
          >
            Back to Login
          </Text>
        </TouchableOpacity>
      )}
    </Animated.View>
  );
};

export default OTPVerification;
