import React, { createContext, type PropsWithChildren, useCallback, useContext, useMemo, useState } from "react";
import Cookie from "js-cookie";
import { UserStatusType } from "@/types/leads";
import useNotifications from "@/context/notificationContext";
import type { OptionType } from "@/types/forms";
import type { SellerType } from "@/types/utility";
import { CONSENT_COOKIE, type CookieConsentType } from "@/components/CookieConsent";

export type NavAccessItemType = {
  available: boolean;
  access: string
}

export type ManagerInfoType = {
  name: string;
  email: string;
}

export type UserInfoType = {
  testMode: boolean;
  client: string;
  userLogin: string;
  userName: string;
  supportManager?: ManagerInfoType;
}

export type UserBrowserInfoType = {
  userIp: string;
  userLang: string;
  userTimezone: string;
  userAgentData: Record<string, unknown> | string;
}

export type UserAccessActionType = {
  objectType: string;
  action: string;
  forbidden: boolean;
}

export enum USER_TYPES {
  OWNER = "Owner",
  OPERATIONAL_TEAM = "Operations team",
  SELLER = "Seller",
}

export enum AccessObjectTypes {
  none = "none",
  'Dashboard' = 'Dashboard',
  "Finances/CODReports" = "Finances/CODReports",
  "Finances/Invoices" = "Finances/Invoices",
  "Orders/AmazonPrep" = "Orders/AmazonPrep",
  "Orders/Fullfillment" = "Orders/Fullfillment",
  "Products/ProductsList" = "Products/ProductsList",
  "Products/ProductsStock" = "Products/ProductsStock",
  "Reports/CodCheck" = "Reports/CodCheck",
  "Reports/DeliveryRate" = "Reports/DeliveryRate",
  "Reports/ProductsOnStocks" = "Reports/ProductsOnStocks",
  "Reports/SaleDynamic" = "Reports/SaleDynamic",
  "Reports/Sales" = "Reports/Sales",
  "StockManagment/Inbounds" = "StockManagment/Inbounds",
  "StockManagment/LogisticServices" = "StockManagment/LogisticServices",
  "StockManagment/Outbounds" = "StockManagment/Outbounds",
  "StockManagment/StockMovements" = "StockManagment/StockMovements",
  "StockManagment/Inbounds/DeliveryCost" = "StockManagment/Inbounds/DeliveryCost",
  "StockManagment/LogisticServices/DeliveryCost" = "StockManagment/LogisticServices/DeliveryCost",
  "Tickets" = "Tickets",
  "Profile/Prices" = "Profile/Prices",
  "Profile/Contracts" = "Profile/Contracts",
  "Profile/DeliveryProtocols" = "Profile/DeliveryProtocols",
  "Profile/WarehouseInfo" = "Profile/WarehouseInfo",
  "Profile/ChangePassword" = "Profile/ChangePassword",
  "FAQ" = 'FAQ',
  "AntiFraud" = "AntiFraud",
  "AntiFraud/Settings" = "AntiFraud/Settings",
  "AntiFraud/Results" = "AntiFraud/Results",
}

export enum AccessActions {
  none = "none",
  "ViewObject" = "ViewObject",
  "EditObject" = "EditObject",
  "ExportList" = "ExportList",
  "BulkCreate" = "BulkCreate",
  "ListView" = "ListView",
  "CreateObject" = "CreateObject",
  "GenerateReport" = "GenerateReport",
  "DownloadReport" = "DownloadReport",
  "View" = "View",
  "DownloadPrintForm" = "DownloadPrintForm",
  "Edit" = "Edit",
}

type authContextType = {
  token: string;
  userName: string | null | undefined;
  setToken: (token: string, isLead?: boolean) => void;
  getToken: () => string | null;
  setUserName: (token: string) => void;
  getUserName: () => string | null;
  // currentDate: Date;
  setCurrentDate: (date: string) => void;
  getCurrentDate: () => Date;
  setTutorialInfo: (str: string[]) => void;
  userStatus: UserStatusType | null;
  getUserStatus: () => string | null;
  setUserStatus: (str: string) => void;
  textInfo: string | null;
  getTextInfo: () => string | null;
  setTextInfo: (str: string) => void;
  logout: () => void;
  isAuthorizedUser: () => boolean;
  isAuthorizedLead: () => boolean;
  cookieConsent: CookieConsentType;
  setReceivedCookieConsent: (cookieConsent: CookieConsentType) => void;
  setNavItemsAccess: (val: NavAccessItemType[]) => void;
  isNavItemAccessible: (navItemName: string) => boolean;
  userInfo: UserInfoType;
  setUserInfoProfile: (val: UserInfoType) => void;
  superUser: boolean;
  setIsSuperUser: (isSuperUser: boolean) => void;
  ui: string | null;
  setUserUi: (ui: string | null) => void;

  userBrowserInfo: UserBrowserInfoType | null;
  setUserBrowserInfoFn: (val: UserBrowserInfoType) => void;
  getBrowserInfo: (action: string, objectType?: AccessObjectTypes | null, actionType?: AccessActions) => {
    email: string;
    token: string;
    forbidden: boolean;
    action: string;
    superUserName: string;
  };
  isActionIsAccessible: (objectType: string | null, action: string) => boolean;
  setActionAccess: (val: UserAccessActionType[]) => void;

  saveSuperUserName: (val: string) => void;
  superUserName: string | null;
  userEmail: string | null;

  userType: USER_TYPES | null;
  setCurrentUserType: (val: USER_TYPES | null) => void;
  getUserType: () => USER_TYPES | null;
  getForbiddenTabs: (document: AccessObjectTypes | null) => string[];
  sellersList: OptionType[];
  sellersListActive: OptionType[];
  setSellers: (val: SellerType[]) => void;
  needSeller: () => boolean;
};

const AuthContext = createContext<authContextType>({} as authContextType);

const useAuth = (): authContextType => {
  return useContext(AuthContext);
};

export const setCurrentDate = (date: string) => {
  Cookie.set('currentDate', date);
}

export const getCurrentDate = () => {
  const curDate = Cookie.get('currentDate');
  return curDate ? new Date(curDate) : new Date();
}

export const AuthProvider = (props: PropsWithChildren) => {
  const [token, setUserToken] = useState<string>(Cookie.get('token') || '');
  const [userStatus, setCurrentUserStatus] = useState<UserStatusType | null>(Cookie.get('userStatus') as UserStatusType || null);
  // const [isCookieConsentReceived, setIsCookieConsentReceived] = useState<boolean>(!!Cookie.get('CookieConsent'));
  const [access, setAccess] = useState<string[]>((Cookie.get('navAccess') || '').split(';'));

  const getProfileFromCookie = useCallback(() => {
    const profileInfo = Cookie.get('profile_info');
    if (profileInfo && profileInfo !== 'null') {
      return JSON.parse(profileInfo);
    } else { return null; }
  }, []);

  const getUserBrowserInfo = () => {
    const userBrowserInfo = Cookie.get('browser');
    if (userBrowserInfo && userBrowserInfo !== 'null') {
      return JSON.parse(userBrowserInfo);
    } else { return null; }
  }

  const [userBrowserInfo, setUserBrowserInfo] = useState<UserBrowserInfoType | null>(getUserBrowserInfo());

  // const [userInfo, setUserInfo] = useState<UserInfoType|null>(getProfileFromCookie());
  const userInfo = useMemo(() => getProfileFromCookie(), [getProfileFromCookie]);

  const [superUser, setSuperUser] = useState<boolean>(Cookie.get('isSU') === 'true');
  const [ui, setUi] = useState<string | null>(Cookie.get('ui') || null);

  const setToken = (token: string, isLead = false) => {
    if (isLead) {
      const expireTime = 1 / 24;
      Cookie.set('token', token, { expires: expireTime });
    } else {
      Cookie.set('token', token);
      if (typeof window !== 'undefined' && token) {
        sessionStorage.setItem('wapi_show_feedback_popup_after_login', 'true');
      }
    }

    setUserToken(token);
  }
  const getToken = () => Cookie.get('token') || '';

  const userName = Cookie.get('userName') || '';
  const setUserName = (userName: string) => {
    if (cookieConsent?.functional) {
      Cookie.set('userName', userName);
    } else {
      Cookie.remove('userName');
    }
  }
  const getUserName = () => Cookie.get('userName') || null;

  //current date
  const setCurrentDate = (date: string) => {
    Cookie.set('currentDate', date);
  }

  const setTutorialInfo = (tutorialInfo: string[] | null | undefined) => {
    if (!cookieConsent?.functional) {
      Cookie.remove('tutorialData');
      return;
    }

    if (tutorialInfo && Array.isArray(tutorialInfo)) {
      const visitedPages = Cookie.get('tutorialData') || '';
      const visitedPagesArray = visitedPages.split(';') || [];
      const combinedArray = Array.from(new Set([...visitedPagesArray, ...tutorialInfo]));

      Cookie.set('tutorialData', combinedArray.join(';'));
    }
    // tutorialInfo && Array.isArray(tutorialInfo)
    //     ? Cookie.set('tutorialData', tutorialInfo.join(';'))
    //     : Cookie.set('tutorialData', null );
  }

  //const userStatus = Cookie.get('userStatus')  as UserStatusType || null;
  const setUserStatus = (userStatus: string) => {
    Cookie.set('userStatus', userStatus);
    setCurrentUserStatus(userStatus as UserStatusType);
  }
  const getUserStatus = () => Cookie.get('userStatus') as UserStatusType || null;

  const textInfo = Cookie.get('textInfo') || null;
  const setTextInfo = (userStatus: string) => {
    Cookie.set('textInfo', userStatus);
  }
  const getTextInfo = () => Cookie.get('textInfo') || null;

  // const currentDate =  Cookie.get('currentDate') ? new Date(Cookie.get('currentDate')) : new Date();

  const { setNotifications } = useNotifications();

  const getUserType = () => Cookie.get('userType') as USER_TYPES || null;
  const [userType, setUserType] = useState<USER_TYPES | null>(getUserType());
  const setCurrentUserType = (userType: USER_TYPES | null) => {
    if (userType) {
      Cookie.set('userType', userType);
      setUserType(userType);
    } else {
      Cookie.remove('userType');
      setUserType(null);
    }
  }

  const getSellersFromCookie = () => {
    const sellers = Cookie.get('sellers');
    if (sellers && sellers !== 'null') {
      return JSON.parse(sellers).map((item: SellerType) => ({ label: item.description, value: item.uid, inactive: item.inactive }));
    } else { return null; }
  }
  const getSellersActiveFromCookie = () => {
    const sellers = Cookie.get('sellers');
    if (sellers && sellers !== 'null') {
      return JSON.parse(sellers).filter((item: SellerType) => !item.inactive).map((item: SellerType) => ({ label: item.description, value: item.uid }));
    } else { return null; }
  }

  const [sellersList, setSellersList] = useState<OptionType[]>(getSellersFromCookie() || []);
  const [sellersListActive, setSellersListActive] = useState<OptionType[]>(getSellersActiveFromCookie() || []);
  const setSellers = (val: SellerType[] | null) => {
    if (val) {
      const sellerOptions = val.map(item => ({ label: item.description, value: item.uid, inactive: item.inactive }));
      setSellersList(sellerOptions);
      const sellerOptionsActive = val.filter(item => !item.inactive).map(item => ({ label: item.description, value: item.uid }));
      setSellersListActive(sellerOptionsActive);

      Cookie.set('sellers', JSON.stringify(val));
    } else {
      setSellersList([]);
      setSellersListActive([]);
      Cookie.remove('sellers');
    }
  }


  const needSeller = () => {
    return !!(userType && (userType === USER_TYPES.OWNER || userType === USER_TYPES.OPERATIONAL_TEAM));
  }

  const logout = () => {
    Cookie.remove('token');
    Cookie.remove('userStatus');
    Cookie.remove('userName');
    Cookie.remove('textInfo');
    Cookie.remove('isSU');
    Cookie.remove('ui');
    Cookie.remove('profile_info');
    Cookie.remove('navAccess');
    Cookie.remove('currentDate');
    Cookie.remove('browser');
    Cookie.remove('userActions');
    Cookie.remove('suName');
    Cookie.remove('orders-period');
    Cookie.remove('userType');
    Cookie.remove('sellers');
    Cookie.remove('userEmail');
    if (typeof window !== 'undefined') {
      localStorage.removeItem('userEmail');
      sessionStorage.removeItem('wapi_feedback_popup_dismissed');
      sessionStorage.removeItem('wapi_client_feedback_popup_dismissed');
      sessionStorage.removeItem('wapi_show_feedback_popup_after_login');
    }

    setUserToken('');
    setCurrentUserStatus(null);
    setSuperUser(false);
    setUserUi(null);
    setNotifications([]);
  }

  const isAuthorizedUser = () => {
    return !!(token && userStatus === UserStatusType.user);
  }

  const isAuthorizedLead = () => {
    return !!(token && userStatus && userStatus !== UserStatusType.user);
  }

  // const setCookieConsentReceived = () => {
  //   Cookie.set('CookieConsent', 'true', {expires: 180});
  //   setIsCookieConsentReceived(true);
  // }

  const setNavItemsAccess = (navItemsAccess: NavAccessItemType[]) => {
    const arr: string[] = [];
    navItemsAccess.forEach(item => {
      if (item.available) { arr.push(item.access); }
    })

    Cookie.set('navAccess', arr.join(';'));
    setAccess(arr);
  }

  const isNavItemAccessible = (navItemName: string) => {
    return access.includes(navItemName);
  }

  const getSuNameFromCookie = () => {
    const suName = Cookie.get('suName');
    if (suName) {
      return JSON.stringify(suName);
    }
    return '';
  }
  const [superUserName, setSuperUserName] = useState<string | null>(getSuNameFromCookie());
  const saveSuperUserName = (name: string) => {
    Cookie.set('suName', name.replace('"', ''));
    setSuperUserName(name.replace('"', ''));
  }

  const getUserEmailFromCookie = () => {
    const userEmailFromCookie = Cookie.get('userEmail');
    if (userEmailFromCookie) {
      return userEmailFromCookie;
    }
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('userEmail');
      if (stored) return stored;
    }
    return null;
  }
  const [userEmail, setUserEmail] = useState<string | null>(getUserEmailFromCookie());
  const setUserInfoProfile = (val: UserInfoType) => {
    //setUserInfo(val);
    //Cookie.set('profile_info', JSON.stringify(val));
    setUserEmail(val?.userLogin || null);
    if (typeof window !== 'undefined' && val?.userLogin) {
      localStorage.setItem('userEmail', val.userLogin);
    }
    const isHttps = typeof window !== 'undefined' && window.location.protocol === 'https:';
    Cookie.set('userEmail', val?.userLogin || '', isHttps ? { secure: true } : {});
  }

  const setIsSuperUser = (isSU: boolean) => {
    Cookie.set('isSU', isSU ? 'true' : 'false');
    setSuperUser(isSU);
  }

  const setUserUi = (ui: string | null) => {
    if (ui) {
      Cookie.set('ui', ui);
    } else {
      Cookie.remove('ui');
    }
    setUi(ui);
  }

  const setUserBrowserInfoFn = (val: UserBrowserInfoType) => {
    Cookie.set('browser', JSON.stringify(val));
    setUserBrowserInfo(val);
  }

  const getBrowserInfo = (action: string, objectType?: AccessObjectTypes | null, actionType?: AccessActions) => {
    //const userData = userInfo;
    return {
      //headers: [{ip: userBrowserInfo.userIp}, {lang: userBrowserInfo.userLang}, {timezone: userBrowserInfo.userTimezone}, {agent: userBrowserInfo.userAgentData}],
      email: userEmail || '--',
      //clientName: userData.client,
      token: token || '',
      forbidden: (objectType && actionType) ? isActionIsAccessible(objectType, actionType) : true,
      action: action,
      superUserName: superUserName || '',
    }
  }

  const getUserAccessActions = () => {
    const userAccessActions = Cookie.get('userActions');
    if (userAccessActions && userAccessActions !== 'null') {
      return JSON.parse(userAccessActions);
    } else { return null; }
  }

  const [accessForActions, setAccessForActions] = useState<UserAccessActionType[] | null>(getUserAccessActions());

  const setActionAccess = (val: UserAccessActionType[]) => {
    Cookie.set('userActions', JSON.stringify(val));
    setAccessForActions(val);
  }
  const isActionIsAccessible = (objectType: string | null, action: string = "") => {

    if (!accessForActions || !objectType || !action) { return true; }
    const rez = accessForActions.filter(item => item.objectType === objectType && item.action === action);

    if (rez && rez.length) {
      return !rez[0].forbidden;
    }

    return true;
  }

  const getForbiddenTabs = (document: AccessObjectTypes | null) => {
    if (!accessForActions) { return []; }
    const forbiddenTabs = accessForActions.filter(item => item.objectType.includes(document + '/') && item.forbidden && (item.objectType.includes('DeliveryCost') ? item.action === AccessActions.View : true));

    // console.log('getForbiddenTabs', document, forbiddenTabs, forbiddenTabs.map(item => {
    //   const temp = item.objectType.split('/');
    //   return temp[temp.length - 1];
    // }));
    return forbiddenTabs.map(item => {
      const temp = item.objectType.split('/');
      return temp[temp.length - 1];
    });
  }

  const getFullCookieConsentFromCookie = () => {
    const raw = Cookie.get(CONSENT_COOKIE);
    if (!raw) { return null; }

    try {
      const cookies = JSON.parse(raw) as CookieConsentType;
      if (cookies) {
        return { ...cookies, isConsentGiven: true } as CookieConsentType;
      } else {
        return null;
      }
    } catch (err) {
      console.error(err);
      return null;
    }

  }

  const [cookieConsent, setCookieConsent] = useState<CookieConsentType>(getFullCookieConsentFromCookie() || { essential: true, functional: false, performance: false, isConsentGiven: false });
  const setReceivedCookieConsent = (cookieConsent: CookieConsentType) => {
    Cookie.set(CONSENT_COOKIE, JSON.stringify(cookieConsent), { expires: 365 });
    setCookieConsent(cookieConsent);
  }

  return (
    <AuthContext.Provider value={{
      token, setToken, getToken, userName, setUserName, getUserName,
      setCurrentDate, getCurrentDate, setTutorialInfo, userStatus, getUserStatus, setUserStatus,
      textInfo, getTextInfo, setTextInfo, logout, isAuthorizedUser, isAuthorizedLead, cookieConsent,
      setReceivedCookieConsent, setNavItemsAccess, isNavItemAccessible, userInfo, setUserInfoProfile, superUser,
      setIsSuperUser, ui, setUserUi, userBrowserInfo, setUserBrowserInfoFn, getBrowserInfo, setActionAccess,
      isActionIsAccessible, saveSuperUserName, superUserName, userEmail, userType, setCurrentUserType, getUserType, getForbiddenTabs,
      sellersList, setSellers, needSeller, sellersListActive
    }}>
      {props.children}
    </AuthContext.Provider>
  );
};

export default useAuth;
