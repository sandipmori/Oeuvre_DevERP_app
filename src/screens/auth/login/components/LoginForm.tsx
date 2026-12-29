
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Animated,
  Platform,
} from 'react-native';
import { Formik } from 'formik';
import { getMessaging } from '@react-native-firebase/messaging';

import { styles } from '../login_style';
import { useApi } from '../../../../hooks/useApi';
import { DevERPService } from '../../../../services/api';
import { LoginFormProps } from '../types';
import useTranslations from '../../../../hooks/useTranslations';
import ERPTextInput from '../../../../components/input/ERPTextInput';
import ERPButton from '../../../../components/button/ERPButton';
import useFcmToken from '../../../../hooks/useFcmToken';
import { ERP_COLOR_CODE } from '../../../../utils/constants';
import { erpAddAccountValidationSchema } from '../../../../utils/validations/add_accounts';
import TranslatedText from '../../../dashboard/tabs/home/TranslatedText';
import DeviceInfo from 'react-native-device-info';
import { useAppDispatch } from '../../../../store/hooks';
import { getERPPageThunk } from '../../../../store/slices/auth/thunk';
import { setUpdateUserMaster } from '../../../../store/slices/auth/authSlice';
import OTPVerification from './OTPVerification';

const LoginForm: React.FC<LoginFormProps> = ({
  deviceId,
  isLoading,
  onLoginSuccess,
  showAlert,
}) => {
  const { t } = useTranslations();
  const { token: fcmToken } = useFcmToken();
  const dispatch = useAppDispatch();

  const [isApiLoading, setIsApiLoading] = useState(false);

  const [isVerificationRequired, setIsVerificationRequired] =
    useState(false);

  const [isLoginRes, setIsLoginRes] = useState<any>(null);
  const [isValue, setIsValue] = useState<any>(null);
  const [isCompanyVerification, setIsCompanyVerification] =
    useState<any>(null);

  const [otpVersion, setOtpVersion] = useState(0);

  const [focusedField, setFocusedField] = useState<string | null>(null);

  const isIpad =
    (Platform.OS === 'ios' && Platform.isPad) ||
    DeviceInfo.isTablet() ||
    Platform.isTV;

  const {
    execute: validateCompanyCode,
    loading: validationLoading,
    error: validationError,
  } = useApi();

  const {
    execute: loginWithERP,
    loading: erpLoginLoading,
    error: erpLoginError,
  } = useApi();

  const fadeAnims = [
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current,
  ];

  const buttonScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.stagger(
      200,
      fadeAnims.map(anim =>
        Animated.timing(anim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ),
    ).start();
  }, []);

  useEffect(() => {
    if (!isLoading && !validationLoading && !erpLoginLoading) {
      Animated.spring(buttonScale, {
        toValue: 1.05,
        friction: 3,
        useNativeDriver: true,
      }).start(() => {
        Animated.spring(buttonScale, {
          toValue: 1,
          friction: 3,
          useNativeDriver: true,
        }).start();
      });
    }
  }, [isLoading, validationLoading, erpLoginLoading]);

  const initialFormValues = {
    company_code: 'oeuvre01',
    user: '',
    password: '',
    firebaseid: fcmToken,
    device: deviceId,
  };

  // --------------------------------------------------
  // LOGIN SUCCESS
  // --------------------------------------------------

  const loginDone = async (
    loginResult: any,
    values: any,
    companyValidation: any,
  ) => {
    if (loginResult?.success === 1) {
      try {
        await DevERPService.getAuth();

        await onLoginSuccess(
          values?.company_code,
          values?.password,
          {
            user: values?.user,
            name: values?.user,
          },
          loginResult,
          companyValidation,
        );

        const parsed = await dispatch(
          getERPPageThunk({
            page: 'UserMaster',
            id: loginResult?.userid,
          }),
        ).unwrap();

        await dispatch(setUpdateUserMaster(parsed?.pagectl));

        console.log('parsedparsedparsedparsed', parsed);
      } catch (error) {
        console.log('Login success processing error:', error);

        showAlert({
          title: t('test4'),
          message: error?.toString() || t('auth.loginFailed'),
          type: 'error',
        });
      }
    } else {
      showAlert({
        title: t('test4'),
        message: loginResult?.message || t('auth.loginFailed'),
        type: 'error',
      });
    }
  };

  // --------------------------------------------------
  // LOGIN API + OTP RESEND
  // --------------------------------------------------

  const handleLoginSubmit = async (
    values: typeof initialFormValues | any,
    isResend = false,
  ): Promise<boolean> => {
    if (isApiLoading) {
      return false;
    }

    setIsApiLoading(true);

    try {
      // Company validation
      const companyValidation = await validateCompanyCode(() =>
        DevERPService.validateCompanyCode(values.company_code),
      );

      if (!companyValidation?.isValid) {
        return false;
      }

      // FCM token
      let currentFcmToken = '';

      currentFcmToken =
        Platform.OS === 'ios'
          ? ''
          : fcmToken || (await getMessaging().getToken()) || '';

      // Device
      await DevERPService.setDevice(deviceId);

      // Login API
      const loginResult = await loginWithERP(() =>
        DevERPService.loginToERP({
          user: values?.user,
          pass: values?.password,
          firebaseid: currentFcmToken || '',
        }),
      );

      console.log('login------- res', loginResult);

      // OTP received
      if (loginResult?.otp !== undefined && loginResult?.otp !== null) {
        setIsLoginRes(loginResult);
        setIsValue(values);
        setIsCompanyVerification(companyValidation);

        setOtpVersion(prev => prev + 1);
        setIsVerificationRequired(true);

        return true;
      }

      // Resend request without OTP response
      if (isResend) {
        showAlert({
          title: 'OTP',
          message:
            loginResult?.message ||
            'Unable to generate a new OTP. Please try again.',
          type: 'error',
        });

        return false;
      }

      // Normal login without OTP
      await loginDone(
        loginResult,
        values,
        companyValidation,
      );

      return false;
    } catch (error: any) {
      console.log('Login API error:', error);

      showAlert({
        title: t('test4'),
        message: error?.toString() || t('auth.loginFailed'),
        type: 'error',
      });

      return false;
    } finally {
      setIsApiLoading(false);
    }
  };

  // --------------------------------------------------
  // OTP VERIFIED
  // --------------------------------------------------

  const handleOTPVerification = async (isVerified: boolean) => {
    if (!isVerified) {
      return;
    }

    await loginDone(
      isLoginRes,
      isValue,
      isCompanyVerification,
    );
  };

  // --------------------------------------------------
  // RESEND OTP
  // --------------------------------------------------

  const handleResendOTP = async (): Promise<boolean> => {
    if (!isValue || isApiLoading) {
      return false;
    }

    const result = await handleLoginSubmit(isValue, true);

    return result;
  };

  // --------------------------------------------------
  // BACK TO LOGIN
  // --------------------------------------------------

  const handleBackToLogin = () => {
    setIsVerificationRequired(false);
    setIsLoginRes(null);
    setIsValue(null);
    setIsCompanyVerification(null);
    setOtpVersion(0);
  };

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <>
      {(validationError || erpLoginError) && (
        <View style={styles.errorContainer}>
          {!!validationError && (
            <TranslatedText
              numberOfLines={1}
              text={validationError}
              style={styles.errorText}
            />
          )}

          {!!erpLoginError && (
            <TranslatedText
              numberOfLines={1}
              text={erpLoginError}
              style={styles.errorText}
            />
          )}
        </View>
      )}

      {isVerificationRequired ? (
        <OTPVerification
          key={otpVersion}
          otp={String(isLoginRes?.otp ?? '')}
          user={isValue?.user}
          isLoading={isApiLoading}
          onVerificationSuccess={handleOTPVerification}
          onResendOTP={handleResendOTP}
          onBack={handleBackToLogin}
        />
      ) : (
        <View
          style={{
            padding: 22,
            marginHorizontal: 8,
            backgroundColor: ERP_COLOR_CODE.ERP_WHITE,
            borderRadius: 8,
            borderWidth: 0.8,
            borderColor: ERP_COLOR_CODE.ERP_BORDER_LINE,
          }}
        >
          <Formik
            initialValues={initialFormValues}
            validationSchema={erpAddAccountValidationSchema(t)}
            onSubmit={values => handleLoginSubmit(values)}
          >
            {({
              handleChange,
              handleBlur,
              values,
              errors,
              touched,
              handleSubmit,
            }) => (
              <>
                {['user', 'password'].map(
                  (field, index) => (
                    <Animated.View
                      key={field}
                      style={{
                        opacity: fadeAnims[index],
                        transform: [
                          {
                            translateY: fadeAnims[index].interpolate({
                              inputRange: [0, 1],
                              outputRange: [20, 0],
                            }),
                          },
                        ],
                      }}
                    >
                      <ERPTextInput
                        label={t(
                          `auth.${
                            field === 'company_code'
                              ? 'companyCode'
                              : field
                          }`,
                        )}
                        placeholder={t(
                          `auth.${
                            field === 'company_code'
                              ? 'enterCompanyCode'
                              : field === 'user'
                                ? 'enterUser'
                                : 'enterPassword'
                          }`,
                        )}
                        isInputEdit={focusedField === field}
                        field={field}
                        placeholderTextColor={ERP_COLOR_CODE.ERP_999}
                        autoCapitalize="none"
                        secureTextEntry={field === 'password'}
                        showToggle={field === 'password'}
                        onChangeText={handleChange(field)}
                        onFocus={() => setFocusedField(field)}
                        onBlur={() => {
                          handleBlur(field);
                          setFocusedField(null);
                        }}
                        value={
                          values[field as keyof typeof values] as string
                        }
                        error={errors[field as keyof typeof errors]}
                        touched={touched[field as keyof typeof touched]}
                        containerStyle={styles.inputContainer}
                        labelStyle={styles.inputLabel}
                        inputStyle={styles.input}
                        errorStyle={styles.errorText}
                      />
                    </Animated.View>
                  ),
                )}

                <Animated.View
                  style={{ transform: [{ scale: buttonScale }] }}
                >
                  <ERPButton
                    text={
                      isLoading ||
                      validationLoading ||
                      erpLoginLoading ||
                      isApiLoading
                        ? t('auth.signingIn')
                        : t('auth.signIn')
                    }
                    isLoading={isLoading}
                    isApiLoading={isApiLoading}
                    onPress={handleSubmit as any}
                    color={
                      isLoading ||
                      validationLoading ||
                      erpLoginLoading ||
                      isApiLoading
                        ? '#aaa'
                        : ERP_COLOR_CODE.ERP_COLOR
                    }
                    disabled={
                      isLoading ||
                      validationLoading ||
                      erpLoginLoading ||
                      isApiLoading
                    }
                    style={[
                      styles.loginButton,
                      {
                        backgroundColor:
                          ERP_COLOR_CODE.ERP_APP_COLOR,
                      },
                      isIpad && {
                        paddingVertical: 18,
                      },
                    ]}
                    textStyle={styles.loginButtonText}
                  />
                </Animated.View>
              </>
            )}
          </Formik>
        </View>
      )}
    </>
  );
};

export default LoginForm;
