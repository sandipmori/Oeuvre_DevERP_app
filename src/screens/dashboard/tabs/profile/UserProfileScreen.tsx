
import React, { useEffect, useMemo, useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    StatusBar,
} from 'react-native';

import MaterialIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import FastImage from 'react-native-fast-image';
import { useAppSelector } from '../../../../store/hooks';
import { ERP_COLOR_CODE } from '../../../../utils/constants';

import {
    getAppThemeColors,
    ACCENT_COLORS,
    DARK_ACCENT_COLORS,
} from '../../../../constants/appTheme';
import { useBaseLink } from '../../../../hooks/useBaseLink';

// -------------------------------------------------------
// TYPES
// -------------------------------------------------------

type Tab = 'Overview' | 'Personal' | 'Employment' | 'Activity';

type UserMasterField = {
    field?: string;
    text?: string | number | boolean | null;
    dtext?: string | number | boolean | null;
};

type UserProfileData = {
    userid: string;
    username: string;
    fullname: string;
    roleid: string;
    sapname: string;
    mobileno: string;
    emailid: string;
    address: string;
    deptid: string;
    designationid: string;
    rptuserid: string;
    online: boolean;
    allowmobileapp: boolean;
    status: string;
    entryby: string;
    entrytime: string;
    updatedby: string;
    updatedtime: string;
    passstatus: string;
    attendancesecuritylevel: string;
};

// -------------------------------------------------------
// TABS
// -------------------------------------------------------

const tabs: Tab[] = [
    'Overview',
    'Personal',
    'Employment',
    'Activity',
];

// -------------------------------------------------------
// DYNAMIC USER MASTER FIELD VALUE
// -------------------------------------------------------

const getUserFieldValue = (
    userMaster: UserMasterField[],
    field: string,
    useDisplayValue: boolean = false,
): string => {
    if (!Array.isArray(userMaster)) {
        return '';
    }

    const item = userMaster.find(
        (fieldItem) =>
            fieldItem?.field?.toLowerCase() === field.toLowerCase()
    );

    if (!item) {
        return '';
    }

    const value = useDisplayValue
        ? (
            item.dtext !== null &&
                item.dtext !== undefined &&
                item.dtext !== ''
                ? item.dtext
                : item.text
        )
        : item.text;

    if (value === null || value === undefined || value === '') {
        return '';
    }

    return String(value);
};

// -------------------------------------------------------
// BOOLEAN FIELD VALUE
// -------------------------------------------------------

const getUserBooleanValue = (
    userMaster: UserMasterField[],
    field: string,
): boolean => {
    const value = getUserFieldValue(userMaster, field);

    return ['true', '1', 'yes', 'y'].includes(
        value.trim().toLowerCase()
    );
};

// -------------------------------------------------------
// USER MASTER DATA MAPPING
// -------------------------------------------------------

const getUserProfileData = (
    userMaster: UserMasterField[],
): UserProfileData => {
    return {
        userid: getUserFieldValue(userMaster, 'userid'),
        username: getUserFieldValue(userMaster, 'username'),
        fullname: getUserFieldValue(userMaster, 'fullname'),
        roleid: getUserFieldValue(userMaster, 'roleid', true),
        sapname: getUserFieldValue(userMaster, 'sapname'),
        mobileno: getUserFieldValue(userMaster, 'mobileno'),
        emailid: getUserFieldValue(userMaster, 'emailid'),
        address: getUserFieldValue(userMaster, 'address'),
        deptid: getUserFieldValue(userMaster, 'deptid', true),
        designationid: getUserFieldValue(
            userMaster,
            'designationid',
            true
        ),
        rptuserid: getUserFieldValue(
            userMaster,
            'rptuserid',
            true
        ),
        online: getUserBooleanValue(userMaster, 'online'),
        allowmobileapp: getUserBooleanValue(
            userMaster,
            'allowmobileapp'
        ),
        status: getUserFieldValue(userMaster, 'status'),
        entryby: getUserFieldValue(userMaster, 'cuid', true),
        entrytime: getUserFieldValue(userMaster, 'entrytime'),
        updatedby: getUserFieldValue(userMaster, 'muid', true),
        updatedtime: getUserFieldValue(userMaster, 'updatedtime'),
        passstatus: getUserFieldValue(userMaster, 'passstatus'),
        attendancesecuritylevel: getUserFieldValue(
            userMaster,
            'attendancesecuritylevel',
            true
        ),
    };
};

// -------------------------------------------------------
// PROFILE INITIALS
// -------------------------------------------------------

const getInitials = (name: string): string => {
    if (!name) return 'U';

    return name
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word.charAt(0).toUpperCase())
        .join('');
};

// -------------------------------------------------------
// PROFILE ROW
// -------------------------------------------------------

const ProfileRow = ({
    icon,
    label,
    value,
    themeColors,
    accentColor,
    isDark,
}: {
    icon: string;
    label: string;
    value: string;
    themeColors: any;
    accentColor: string;
    isDark: boolean;
}) => (
    <View style={[styles.infoRow, { borderBottomColor: themeColors.border }]}>
        <View
            style={[
                styles.rowIcon,
                {
                    backgroundColor: isDark
                        ? DARK_ACCENT_COLORS[0]
                        : ACCENT_COLORS[0],
                },
            ]}>
            <MaterialIcons
                name={icon}
                size={18}
                color={accentColor}
            />
        </View>

        <View style={styles.rowContent}>
            <Text
                style={[
                    styles.rowLabel,
                    { color: themeColors.secondaryText },
                ]}>
                {label}
            </Text>

            <Text
                style={[
                    styles.rowValue,
                    { color: themeColors.text },
                ]}>
                {value || '-'}
            </Text>
        </View>
    </View>
);

// -------------------------------------------------------
// PROFILE SECTION
// -------------------------------------------------------

const ProfileSection = ({
    title,
    subtitle,
    children,
    onEdit,
    themeColors,
    primaryColor,
}: {
    title: string;
    subtitle?: string;
    children: React.ReactNode;
    onEdit?: () => void;
    themeColors: any;
    primaryColor: string;
}) => (
    <View
        style={[
            styles.card,
            {
                backgroundColor: themeColors.surface,
                borderColor: themeColors.border,
            },
        ]}>

        <View style={styles.cardHeader}>
            <View style={{ flex: 1 }}>
                <Text
                    style={[
                        styles.cardTitle,
                        { color: themeColors.text },
                    ]}>
                    {title}
                </Text>

                {!!subtitle && (
                    <Text
                        style={[
                            styles.cardSubtitle,
                            { color: themeColors.secondaryText },
                        ]}>
                        {subtitle}
                    </Text>
                )}
            </View>

            {onEdit && (
                <TouchableOpacity
                    onPress={onEdit}
                    style={[
                        styles.cardEdit,
                        {
                            backgroundColor: themeColors.accentSurface,
                        },
                    ]}
                    activeOpacity={0.7}>

                    <MaterialIcons
                        name="pencil-outline"
                        size={17}
                        color={primaryColor}
                    />
                </TouchableOpacity>
            )}
        </View>

        {children}
    </View>
);

// -------------------------------------------------------
// STATUS ROW
// -------------------------------------------------------

const StatusRow = ({
    title,
    enabled,
    themeColors,
    isDark,
}: {
    title: string;
    enabled: boolean;
    themeColors: any;
    isDark: boolean;
}) => (
    <View style={styles.statusRow}>
        <View style={styles.statusLeft}>
            <View
                style={[
                    styles.statusDot,
                    {
                        backgroundColor: enabled
                            ? '#16A36A'
                            : '#94A3B8',
                    },
                ]}
            />

            <Text
                style={[
                    styles.statusLabel,
                    { color: themeColors.text },
                ]}>
                {title}
            </Text>
        </View>

        <View
            style={[
                styles.statusBadge,
                {
                    backgroundColor: enabled
                        ? (isDark ? '#153B2D' : '#E8F7EF')
                        : (isDark ? '#29313B' : '#F1F3F4'),
                },
            ]}>

            <Text
                style={[
                    styles.statusBadgeText,
                    {
                        color: enabled
                            ? '#16A36A'
                            : themeColors.secondaryText,
                    },
                ]}>
                {enabled ? 'Enabled' : 'Disabled'}
            </Text>
        </View>
    </View>
);

// -------------------------------------------------------
// MAIN COMPONENT
// -------------------------------------------------------

const UserProfileScreen = ({ onEditPress }: any) => {

    const [selectedTab, setSelectedTab] = useState<Tab>('Overview');

    // ---------------------------------------------------
    // REDUX DATA
    // ---------------------------------------------------

    const theme = useAppSelector((state) => state.theme.mode);

    const { userMaster } = useAppSelector(
        (state) => state.auth
    );

    // ---------------------------------------------------
    // DYNAMIC USER DATA
    // ---------------------------------------------------

    const user = getUserProfileData(
        Array.isArray(userMaster) ? userMaster : []
    );

    // ---------------------------------------------------
    // THEME
    // ---------------------------------------------------

    const isDark = theme === 'dark';

    const primaryColor = ERP_COLOR_CODE.ERP_APP_COLOR;

    const profileTheme = getAppThemeColors(theme);

    const textColor = profileTheme.text;

    const secondaryText = profileTheme.secondaryText;

    const screenBackground = profileTheme.screen;

    const cardBackground = profileTheme.surface;

    const borderColor = profileTheme.border;

    const accentBackground = isDark
        ? DARK_ACCENT_COLORS[0]
        : ACCENT_COLORS[0];

    const active = user.status.toUpperCase() === 'A';

    const displayName =
        user.fullname || user.username || 'User';

    const initials = getInitials(displayName);

    // ---------------------------------------------------
    // REUSABLE SECTION PROPS
    // ---------------------------------------------------

    const sectionProps = {
        themeColors: profileTheme,
        primaryColor,
    };

    const rowProps = {
        themeColors: profileTheme,
        accentColor: primaryColor,
        isDark,
    };

    // ---------------------------------------------------
    // PROFILE IMAGE
    // ---------------------------------------------------

    const baseLink = useBaseLink();

    const [imageError, setImageError] = useState(false);

    const avatar = useMemo(() => {
        const serverUrl = (baseLink || '').replace(/\/+$/, '');
        const userId = user.userid?.trim();

        if (!serverUrl || !userId) {
            return '';
        }

        return `${serverUrl}/FileUpload/1/UserMaster/${userId}/profileimage.jpeg?ts=${userId}`;
    }, [baseLink, user.userid]);

    // Reset image error when URL changes
    useEffect(() => {
        setImageError(false);
    }, [avatar]);

    // Debug image URL
    useEffect(() => {
        console.log('PROFILE IMAGE DEBUG:', {
            baseLink,
            userid: user.userid,
            avatar,
            imageError,
        });
    }, [baseLink, user.userid, avatar, imageError]);

    // ---------------------------------------------------
    // ADDRESS ROW
    // ---------------------------------------------------

    const renderAddress = () => (
        <View
            style={[
                styles.addressRow,
                { borderBottomColor: borderColor },
            ]}>

            <View
                style={[
                    styles.rowIcon,
                    { backgroundColor: accentBackground },
                ]}>
                <MaterialIcons
                    name="map-marker-outline"
                    size={18}
                    color={primaryColor}
                />
            </View>

            <View style={{ flex: 1 }}>
                <Text
                    style={[
                        styles.rowLabel,
                        { color: secondaryText },
                    ]}>
                    Address
                </Text>

                <Text
                    style={[
                        styles.addressValue,
                        { color: textColor },
                    ]}>
                    {user.address || '-'}
                </Text>
            </View>
        </View>
    );

    // ---------------------------------------------------
    // OVERVIEW
    // ---------------------------------------------------

    const renderOverview = () => (
        <>
            <ProfileSection
                title="Basic Information"
                subtitle="Your primary account details"
                onEdit={onEditPress}
                {...sectionProps}>

                <ProfileRow
                    icon="card-account-details-outline"
                    label="User No"
                    value={user.userid}
                    {...rowProps}
                />

                <ProfileRow
                    icon="email-outline"
                    label="Email Address"
                    value={user.emailid}
                    {...rowProps}
                />

                <ProfileRow
                    icon="phone-outline"
                    label="Mobile Number"
                    value={user.mobileno}
                    {...rowProps}
                />

                {renderAddress()}

            </ProfileSection>

            <ProfileSection
                title="Account Settings"
                subtitle="Account access and permissions"
                {...sectionProps}>

                <StatusRow
                    title="Online"
                    enabled={user.online}
                    themeColors={profileTheme}
                    isDark={isDark}
                />

                <View
                    style={[
                        styles.separator,
                        { backgroundColor: borderColor },
                    ]}
                />

                <StatusRow
                    title="Allow Mobile App"
                    enabled={user.allowmobileapp}
                    themeColors={profileTheme}
                    isDark={isDark}
                />

                <View
                    style={[
                        styles.separator,
                        { backgroundColor: borderColor },
                    ]}
                />

                <StatusRow
                    title="Account Status"
                    enabled={active}
                    themeColors={profileTheme}
                    isDark={isDark}
                />

            </ProfileSection>

            <ProfileSection
                title="Reporting Information"
                subtitle="Organization hierarchy"
                {...sectionProps}>

                <ProfileRow
                    icon="account-supervisor-outline"
                    label="Reporting To"
                    value={user.rptuserid}
                    {...rowProps}
                />

                <ProfileRow
                    icon="account-tie-outline"
                    label="Role"
                    value={user.roleid}
                    {...rowProps}
                />

            </ProfileSection>
        </>
    );

    // ---------------------------------------------------
    // PERSONAL
    // ---------------------------------------------------

    const renderPersonal = () => (
        <ProfileSection
            title="Personal Information"
            subtitle="Personal contact details"
            onEdit={() => { }}
            {...sectionProps}>

            <ProfileRow
                icon="account-outline"
                label="Full Name"
                value={user.fullname || user.username}
                {...rowProps}
            />

            <ProfileRow
                icon="email-outline"
                label="Email"
                value={user.emailid}
                {...rowProps}
            />

            <ProfileRow
                icon="phone-outline"
                label="Mobile Number"
                value={user.mobileno}
                {...rowProps}
            />

            {renderAddress()}

        </ProfileSection>
    );

    // ---------------------------------------------------
    // EMPLOYMENT
    // ---------------------------------------------------

    const renderEmployment = () => (
        <>
            <ProfileSection
                title="Employment Details"
                subtitle="Employee information"
                {...sectionProps}>

                <ProfileRow
                    icon="card-account-details-outline"
                    label="User No"
                    value={user.userid}
                    {...rowProps}
                />

                <ProfileRow
                    icon="account-tie-outline"
                    label="Role"
                    value={user.roleid}
                    {...rowProps}
                />

                <ProfileRow
                    icon="account-supervisor-outline"
                    label="Reporting To"
                    value={user.rptuserid}
                    {...rowProps}
                />

                <ProfileRow
                    icon="domain"
                    label="Department"
                    value={user.deptid}
                    {...rowProps}
                />

                <ProfileRow
                    icon="briefcase-outline"
                    label="Designation"
                    value={user.designationid}
                    {...rowProps}
                />

                <ProfileRow
                    icon="account-outline"
                    label="SAP User Name"
                    value={user.sapname}
                    {...rowProps}
                />

                <ProfileRow
                    icon="shield-check-outline"
                    label="Attendance Security Level"
                    value={user.attendancesecuritylevel}
                    {...rowProps}
                />

            </ProfileSection>

            <ProfileSection
                title="Access & Permissions"
                {...sectionProps}>

                <StatusRow
                    title="Mobile Application Access"
                    enabled={user.allowmobileapp}
                    themeColors={profileTheme}
                    isDark={isDark}
                />

                <View
                    style={[
                        styles.separator,
                        { backgroundColor: borderColor },
                    ]}
                />

                <StatusRow
                    title="Online Status"
                    enabled={user.online}
                    themeColors={profileTheme}
                    isDark={isDark}
                />

                <View
                    style={[
                        styles.separator,
                        { backgroundColor: borderColor },
                    ]}
                />

                <StatusRow
                    title="Password Status"
                    enabled={user.passstatus.toLowerCase() === 'yes'}
                    themeColors={profileTheme}
                    isDark={isDark}
                />

            </ProfileSection>
        </>
    );

    // ---------------------------------------------------
    // ACTIVITY
    // ---------------------------------------------------

    const renderActivity = () => (
        <ProfileSection
            title="Account Activity"
            subtitle="Account creation and modification history"
            {...sectionProps}>

            <ProfileRow
                icon="account-plus-outline"
                label="Created By"
                value={user.entryby}
                {...rowProps}
            />

            <ProfileRow
                icon="calendar-plus-outline"
                label="Created On"
                value={user.entrytime}
                {...rowProps}
            />

            <View
                style={[
                    styles.separator,
                    { backgroundColor: borderColor },
                ]}
            />

            <ProfileRow
                icon="account-edit-outline"
                label="Last Updated By"
                value={user.updatedby}
                {...rowProps}
            />

            <ProfileRow
                icon="calendar-clock-outline"
                label="Last Updated On"
                value={user.updatedtime}
                {...rowProps}
            />

        </ProfileSection>
    );

    // ---------------------------------------------------
    // TAB CONTENT
    // ---------------------------------------------------

    const renderTabContent = () => {
        switch (selectedTab) {
            case 'Personal':
                return renderPersonal();

            case 'Employment':
                return renderEmployment();

            case 'Activity':
                return renderActivity();

            default:
                return renderOverview();
        }
    };

    // ---------------------------------------------------
    // UI
    // ---------------------------------------------------

    return (
        <View
            style={[
                styles.container,
                { backgroundColor: screenBackground },
            ]}>

            <StatusBar
                backgroundColor={screenBackground}
                barStyle={isDark ? 'light-content' : 'dark-content'}
            />

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}>

                {/* PROFILE HEADER */}

                <View style={styles.profileHeader}>

                    <View
                        style={[
                            styles.avatar,
                            { backgroundColor: accentBackground },
                        ]}>

                        {!imageError && !!avatar ? (
                            <FastImage
                                key={avatar}
                                source={{
                                    uri: avatar,
                                    priority: FastImage.priority.normal,
                                    cache: FastImage.cacheControl.web,
                                }}
                                style={styles.avatarImage}
                                resizeMode={FastImage.resizeMode.cover}
                                onLoad={() => {
                                    console.log(
                                        'Profile image loaded:',
                                        avatar
                                    );
                                }}
                                onError={(error) => {
                                    console.log(
                                        'Profile image loading failed:',
                                        {
                                            avatar,
                                            error,
                                        }
                                    );

                                    setImageError(true);
                                }}
                            />
                        ) : (
                            <Text
                                style={[
                                    styles.avatarText,
                                    { color: primaryColor },
                                ]}>
                                {initials}
                            </Text>
                        )}

                        <View
                            style={[
                                styles.avatarStatus,
                                {
                                    backgroundColor: active
                                        ? '#16A36A'
                                        : '#94A3B8',
                                    borderColor: screenBackground,
                                },
                            ]}
                        />
                    </View>

                    <View style={styles.profileInfo}>

                        <Text
                            style={[
                                styles.username,
                                { color: textColor },
                            ]}>
                            {displayName}
                        </Text>



                        <View style={styles.headerMeta}>

                            <View
                                style={[
                                    styles.activeBadge,
                                    {
                                        backgroundColor: isDark
                                            ? '#153B2D'
                                            : '#E2F5EA',
                                    },
                                ]}>

                                <View style={styles.activeDot} />

                                <Text style={styles.activeText}>
                                    {active ? 'Active' : 'Inactive'}
                                </Text>

                            </View>

                            <Text
                                style={[
                                    styles.role,
                                    { color: secondaryText },
                                ]}>
                                {user.roleid || '-'}
                            </Text>
                            {/* <Text
                                style={[
                                    styles.userId,
                                    { color: secondaryText },
                                ]}>
                                ID: {user.userid || '-'}
                            </Text> */}

                        </View>

                        <View style={styles.headerFooter}>

                            <MaterialIcons
                                name="shield-account-outline"
                                size={14}
                                color={secondaryText}
                            />

                            <Text
                                style={[
                                    styles.metaText,
                                    { color: secondaryText },
                                ]}>
                                {user.deptid || 'User Management'}
                            </Text>

                            <View
                                style={[
                                    styles.metaSeparator,
                                    { backgroundColor: secondaryText },
                                ]}
                            />

                            <Text
                                style={[
                                    styles.metaText,
                                    { color: secondaryText },
                                ]}>
                                User Account
                            </Text>

                        </View>

                    </View>

                    <TouchableOpacity
                        style={[
                            styles.headerEdit,
                            { backgroundColor: accentBackground },
                        ]}
                        activeOpacity={0.7}
                        onPress={onEditPress}>

                        <MaterialIcons
                            name="pencil-outline"
                            size={19}
                            color={primaryColor}
                        />

                    </TouchableOpacity>

                </View>

                {/* NAVIGATION TABS */}

                <View
                    style={[
                        styles.tabWrapper,
                        {
                            backgroundColor: cardBackground,
                            borderBottomColor: borderColor,
                        },
                    ]}>

                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.tabContainer}>

                        {tabs.map((tab) => {
                            const isActive = selectedTab === tab;

                            return (
                                <TouchableOpacity
                                    key={tab}
                                    onPress={() => setSelectedTab(tab)}
                                    activeOpacity={0.7}
                                    style={[
                                        styles.tab,
                                        isActive && {
                                            backgroundColor: cardBackground,
                                            borderTopColor: borderColor,
                                            borderLeftColor: borderColor,
                                            borderRightColor: borderColor,
                                            borderBottomColor: cardBackground,
                                        },
                                    ]}>

                                    <Text
                                        style={[
                                            styles.tabText,
                                            {
                                                color: isActive
                                                    ? primaryColor
                                                    : secondaryText,
                                            },
                                            isActive && styles.activeTabText,
                                        ]}>
                                        {tab}
                                    </Text>

                                    {isActive && (
                                        <View
                                            style={[
                                                styles.tabIndicator,
                                                {
                                                    backgroundColor: primaryColor,
                                                },
                                            ]}
                                        />
                                    )}

                                </TouchableOpacity>
                            );
                        })}

                    </ScrollView>

                </View>

                {/* MAIN CONTENT */}

                <View style={styles.mainContent}>
                    {renderTabContent()}
                </View>

                <View style={{ height: 24 }} />

            </ScrollView>

        </View>
    );
};

export default UserProfileScreen;

// -------------------------------------------------------
// STYLES
// -------------------------------------------------------

const styles = StyleSheet.create({

    container: {
        flex: 1,
    },

    scrollContent: {
        paddingTop: 16,
        paddingBottom: 24,
    },

    // HEADER

    profileHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingBottom: 18,
    },

    avatar: {
        width: 68,
        height: 68,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
        position: 'relative',
        overflow: 'hidden',
    },

    avatarText: {
        fontSize: 20,
        fontWeight: '800',
        letterSpacing: 0.5,
    },

    avatarStatus: {
        width: 15,
        height: 15,
        borderRadius: 8,
        position: 'absolute',
        right: 0,
        bottom: 2,
        borderWidth: 2,
        zIndex: 2,
    },

    avatarImage: {
        width: '100%',
        height: '100%',
        borderRadius: 8,
    },

    profileInfo: {
        flex: 1,
        minWidth: 0,
    },

    username: {
        fontSize: 14,
        fontWeight: '700',
        letterSpacing: -0.4,
    },

    role: {
        fontSize: 14,
        marginTop: 3,
    },

    headerMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 7,
        gap: 8,
    },

    activeBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 8,
        paddingHorizontal: 9,
        paddingVertical: 4,
        gap: 5,
    },

    activeDot: {
        width: 6,
        height: 6,
        borderRadius: 4,
        backgroundColor: '#16A36A',
    },

    activeText: {
        fontSize: 14,
        color: '#16A36A',
        fontWeight: '700',
    },

    userId: {
        fontSize: 14,
        fontWeight: '600',
    },

    headerFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 9,
        gap: 5,
    },

    metaText: {
        fontSize: 14,
    },

    metaSeparator: {
        width: 3,
        height: 3,
        borderRadius: 2,
        marginHorizontal: 3,
    },

    headerEdit: {
        width: 34,
        height: 34,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: 7,
    },

    // TABS

    tabWrapper: {
        borderBottomWidth: 1,
    },

    tabContainer: {
        paddingHorizontal: 9,
    },

    tab: {
        minWidth: 82,
        alignItems: 'center',
        paddingHorizontal: 9,
        paddingVertical: 13,
        position: 'relative',
    },

    tabText: {
        fontSize: 14,
        fontWeight: '500',
    },

    activeTabText: {
        fontWeight: '800',
    },

    tabIndicator: {
        position: 'absolute',
        height: 3,
        bottom: 0,
        left: 12,
        right: 12,
        borderTopLeftRadius: 5,
        borderTopRightRadius: 5,
    },

    // CONTENT

    mainContent: {
        paddingTop: 12,
    },

    card: {
        marginBottom: 12,
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingTop: 14,
        paddingBottom: 7,
        borderWidth: 1,
        elevation: 1,
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 6,
    },

    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },

    cardTitle: {
        fontSize: 14,
        fontWeight: '700',
    },

    cardSubtitle: {
        fontSize: 14,
        marginTop: 3,
    },

    cardEdit: {
        width: 31,
        height: 31,
        borderRadius: 9,
        alignItems: 'center',
        justifyContent: 'center',
    },

    // INFORMATION ROWS

    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        borderBottomWidth: StyleSheet.hairlineWidth,
        minHeight: 49,
    },

    rowIcon: {
        width: 30,
        height: 30,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 9,
    },

    rowContent: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
        minWidth: 0,
    },

    rowLabel: {
        fontSize: 14,
        fontWeight: '500',
        flex: 0.9,
        minWidth: 0,
    },

    rowValue: {
        fontSize: 12,
        fontWeight: '600',
        textAlign: 'right',
    },

    addressRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingTop: 11,
        paddingBottom: 6,
    },

    addressValue: {
        fontSize: 12,
        fontWeight: '500',
        lineHeight: 18,
        marginTop: 5,
    },

    separator: {
        height: StyleSheet.hairlineWidth,
    },

    // STATUS

    statusRow: {
        minHeight: 44,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },

    statusLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 9,
    },

    statusDot: {
        width: 7,
        height: 7,
        borderRadius: 5,
    },

    statusLabel: {
        fontSize: 14,
        fontWeight: '500',
    },

    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },

    statusBadgeText: {
        fontSize: 10,
        fontWeight: '700',
    },

});
