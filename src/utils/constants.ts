// erp_colors.ts
const lightColors = {
  ERP_APP_COLOR: '#2F5AAC',
  ERP_DE_ACTIVE_BUTTON: '#c2bdbdff',
  ERP_REMOVE_BUTTON: '#ff3b30',
  ERP_WHITE: '#FFFFFF',
  ERP_BLACK: '#202938',
  ERP_BORDER: '#E9EDF3',
  ERP_ACTIVE_BACKGROUND: '#f0f8ff',
  ERP_ERROR: '#9d261d',
  ERP_BORDER_LINE: '#E9EDF3',
  ERP_COLOR: '#007bff',
  ERP_ddd: '#ddd',
  ERP_222: '#202938',
  ERP_333: '#202938',
  ERP_444: '#778194',
  ERP_555: '#778194',
  ERP_666: '#778194',
  ERP_777: '#778194',
  ERP_888: '#778194',
  ERP_999: '#778194',
  ERP_e0e0e0: '#E9EDF3',
  ERP_fafafa: '#F5F7FB',
  ERP_f0f0f0: '#F2F5FA',
  ERP_007AFF: '#007AFF',
  ERP_1A1A1A: '#202938',
  ERP_F8F9FA: '#F5F7FB',
  ERP_161515: '#202938',
  ERP_eee: '#E9EDF3',
  ERP_6C757D: '#6C757D',
  ERP_green: '#00c851',
  ERP_ICON: '#FFFFFF'
};

const darkColors = {
  ERP_APP_COLOR: '#101318',
  ERP_DE_ACTIVE_BUTTON: '#555555',
  ERP_REMOVE_BUTTON: '#ff453a',
  ERP_WHITE: '#1B2029',
  ERP_BLACK: '#FFFFFF',
  ERP_ICON: '#ffffff',
  ERP_BORDER: '#303744',
  ERP_ACTIVE_BACKGROUND: '#1B2029',
  ERP_ERROR: '#ff6b6b',
  ERP_BORDER_LINE: '#303744',
  ERP_COLOR: '#0A84FF',
  ERP_ddd: '#303744',
  ERP_222: '#FFFFFF',
  ERP_333: '#E5E7EB',
  ERP_444: '#A6ADBA',
  ERP_555: '#A6ADBA',
  ERP_666: '#A6ADBA',
  ERP_777: '#778194',
  ERP_888: '#778194',
  ERP_999: '#778194',
  ERP_e0e0e0: '#303744',
  ERP_fafafa: '#1B2029',
  ERP_f0f0f0: '#222A36',
  ERP_007AFF: '#0A84FF',
  ERP_1A1A1A: '#1B2029',
  ERP_F8F9FA: '#101318',
  ERP_161515: '#1B2029',
  ERP_eee: '#303744',
  ERP_6C757D: '#A6ADBA',
  ERP_green: '#00c851',
};

let currentTheme: 'light' | 'dark' = 'light';
let dynamicAppColor: string | null = null; // 👈 NEW

export const setERPTheme = (theme: 'light' | 'dark') => {
  currentTheme = theme;
};

// 👇 NEW function to update color
export const setERPAppColor = (color: string) => {
  dynamicAppColor = color;
};
 export const DARK_COLOR = '#454545'

 

export const ERP_COLOR_CODE = new Proxy(lightColors, {
  get(target, prop: string) {
    const themeColors = currentTheme === 'light' ? lightColors : darkColors;

    // 👇 override only for APP COLOR
    if (prop === 'ERP_APP_COLOR' && dynamicAppColor) {
      return dynamicAppColor;
    }

    return themeColors[prop as keyof typeof themeColors];
  },
});

export const ERP_SCREEN_NAME = {
  ERP_LOGIN: 'Login',
};

export const ERP_SCREEN_HEADER_TITLE = {};

 