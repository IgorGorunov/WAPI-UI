import React, { useCallback, useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import type { FieldValues } from "react-hook-form";
import { authenticate, authenticateWithOneTimeToken } from "@/services/auth";
import { useRouter } from "next/router";
import { Routes } from "@/types/routes";
import useAuth from "@/context/authContext";
import TextInput from "@/components/FormBuilder/TextInput/TextField";
import styles from "./styles.module.scss";
import Button from "@/components/Button/Button";
import { UserStatusType } from "@/types/leads";
import type { LoginResponseDataType } from "@/types/api";
import Loader from "@/components/Loader";
import { formFields } from "./LoginFormFields.constants";
import type { FormBuilderType } from "@/types/forms";
import { NOTIFICATION_OBJECT_TYPES } from "@/types/notifications";
import { getCleanParamsFromQuery } from "@/utils/query";
import {
  getUserIP,
  getUserLanguage,
  getUserTimezone,
  sendUserBrowserInfo
} from "@/services/userInfo";
import useTenant from "@/context/tenantContext";
import useNotifications from "@/context/notificationContext";

type LoginFormPropsType = {
  oneTimeToken?: string;
  setOneTimeToken?: (val: string) => void;
}

const LoginForm: React.FC<LoginFormPropsType> = ({ oneTimeToken, setOneTimeToken }) => {
  const { tenantData } = useTenant();
  const alias = tenantData?.alias;

  const Router = useRouter();

  const [isLoading, setIsLoading] = useState(false);
  const { setToken, setUserName, setCurrentDate, setTutorialInfo, setUserStatus, setTextInfo, setNavItemsAccess, setUserInfoProfile, setIsSuperUser, setUserBrowserInfoFn, setActionAccess, saveSuperUserName, setCurrentUserType, setSellers } = useAuth();

  const [error, setError] = useState<string | null>(null);

  const [docType, setDocType] = useState('');
  const [docUuid, setDocUuid] = useState('');
  const [redirectPath, setRedirectPath] = useState('');

  const { setNotifications } = useNotifications();

  useEffect(() => {
    const cleanQuery = getCleanParamsFromQuery(Router.query);
    const type = cleanQuery['type'];
    const uuid = cleanQuery['uuid'];
    const rawRedirect = cleanQuery['redirect'];

    console.log("Login: Query", cleanQuery);

    if (type && uuid) {
      setDocType(type);
      setDocUuid(uuid);
    }

    if (
      typeof rawRedirect === 'string' &&
      rawRedirect.startsWith('/') &&
      !rawRedirect.startsWith('//') &&
      rawRedirect !== Routes.Login
    ) {
      setRedirectPath(rawRedirect);
    }

  }, [Router.query]);

  useEffect(() => {
    console.log('reload')
  }, []);

  const setUserBrowserDataToCookies = async (data: LoginResponseDataType) => {

    //get browser data
    const userIp = await getUserIP();
    //const userLocation = await getUserLocation();
    const userTimezone = await getUserTimezone();
    const userLang = await getUserLanguage();
    const userAgentData = navigator.userAgent;

    setUserBrowserInfoFn({ userIp, userTimezone, userLang, userAgentData });

    try {
      const userData = data.userProfile?.userInfo;

      await sendUserBrowserInfo({
        headers: [{ ip: userIp }, { lang: userLang }, { timezone: userTimezone }, { agent: userAgentData }],
        body: {},
        action: 'Authorize',
        email: userData?.userLogin || '--',
        clientName: userData.client,
        token: data.accessToken,
        forbidden: false,
        superUserName: data.superUser ? userData.userName : '',
      })
    } catch (error) { }
  }

  const setAuthData = async (authData: LoginResponseDataType) => {
    const { accessToken, userPresentation, currentDate, traningStatus, userStatus, textInfo, access, userProfile, superUser, actionAccessSettings, whiteLabelUserType, seilers } = authData;


    setToken(accessToken, userStatus !== UserStatusType.user);

    //Cookie.set('token', accessToken);
    setUserName(userPresentation || 'user');
    setCurrentDate(currentDate);
    setUserStatus(userStatus);
    setTutorialInfo(traningStatus);
    if (textInfo) setTextInfo(textInfo || '');
    setNavItemsAccess(access || []);
    setUserInfoProfile(userProfile?.userInfo || null);
    setCurrentUserType(whiteLabelUserType || null);

    setActionAccess(actionAccessSettings);
    setIsSuperUser(!!superUser);

    if (superUser) saveSuperUserName(userProfile?.userInfo?.userName);

    if (seilers) {
      setSellers(seilers);
    } else setSellers(null);

    setOneTimeToken('');

    //
    setNotifications(null);

    await setUserBrowserDataToCookies(authData);


    switch (userStatus) {
      case 'user':
        if (docType && docUuid) {
          await Router.push({ pathname: NOTIFICATION_OBJECT_TYPES[docType], query: { uuid: docUuid } })
        } else if (redirectPath) {
          await Router.push(redirectPath);
        } else {
          console.log("[LoginForm] setAuthData: pushing to Dashboard, token set:", !!accessToken);
          await Router.push(Routes.Dashboard);
        }
        return;
      default:
        await Router.push('/lead');
        return;
    }

  }

  const loginUserWithOneTimeToken = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      //const res = await authenticate("Test@Test.com", "Test");
      const res = await authenticateWithOneTimeToken({ oneTimeToken, alias });

      if (res?.status === 200) {
        await setAuthData(res.data);

      } else if (res?.response?.status === 401) {
        setError("Wrong token");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [oneTimeToken]);

  useEffect(() => {
    if (oneTimeToken) {
      loginUserWithOneTimeToken();
    }
  }, [oneTimeToken]);


  const {
    control,
    handleSubmit,
    getValues,
  } = useForm({ mode: "onSubmit" });

  const handleForgotPassword = useCallback(() => {
    const email = getValues('login');
    Router.push({
      pathname: Routes.ForgottenPassword,
      ...(email ? { query: { email } } : {}),
    });
  }, [Router, getValues]);


  const handleFormSubmit = async (data: FieldValues) => {
    const { login, password } = data;

    try {
      setIsLoading(true);
      setError(null);
      const res = await authenticate(login.trim(), password.trim(), alias);

      if (res?.status === 200) {
        await setAuthData(res.data);
      } else if (res?.response?.status === 401) {
        setError("Wrong login or password");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const loginFields = formFields(handleSubmit(handleFormSubmit));

  return (
    <div className={`card ${styles['login-form']}`}>
      {isLoading && <Loader />}
      <form onSubmit={handleSubmit(handleFormSubmit)}>
        {loginFields.map((curField: FormBuilderType) => (

          <div key={curField.name} className='grid-row'>
            <Controller
              name={curField.name}
              control={control}
              render={({ field: { ...props }, fieldState: { error } }) => (
                <TextInput
                  {...props}
                  type={curField.type}
                  name={curField.name}
                  label={curField.label}
                  placeholder={curField.placeholder}
                  errorMessage={error?.message}
                  isRequired={!!curField.rules?.required || false}
                  width={curField.width}
                  classNames={curField.classNames}
                  onKeyDownFn={curField.onKeyDownFn}
                />)}
              rules={curField.rules}
            />
          </div>

        ))}
        {error && <p className={styles['login-error']}>{error}</p>}
        <div className={styles['login-submit-block']}>
          <Button
            type="submit"
            icon={"arrow-right"}
            iconOnTheRight={true}
            disabled={isLoading}
            haveTextOnMobile={true}
          >
            Sign in
          </Button>
          {tenantData?.needsPasswordRecover ? <button
            id='login-recovery-link'
            className={styles['login-recovery-link']}
            onClick={handleForgotPassword}
            type="button"
          >
            Forgot password?
          </button> : null}
        </div>
      </form>
    </div>
  );
};

export default LoginForm;
