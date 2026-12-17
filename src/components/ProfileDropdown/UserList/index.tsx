import React, { useEffect, useState } from 'react';
import styles from './styles.module.scss';
import Icon from "@/components/Icon";
import useAuth from "@/context/authContext";
import { NavAccessItemType, UserInfoType } from "@/types/auth";
import Loader from "@/components/Loader";
import SearchContainer from "@/components/SearchContainer";
import SearchField from "@/components/SearchField";
import Cookie from "js-cookie";

export type UserType = {
    access: NavAccessItemType[];
    userProfile: {
        userInfo: UserInfoType;
    };
    userPresentation: string;
    userLogin: string;
    uuid: string;
    whiteLabel?: boolean;
    alias?: string;
}

type UserListPropsType = {
    users: UserType[];
    onClose: () => void;
}

const UserList: React.FC<UserListPropsType> = ({ users, onClose }) => {
    const { setUserUi, setUserName, setUserInfoProfile, setNavItemsAccess } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    //const [users, setUsers] = useState<UserType[] | null>(null);
    const [filteredUsers, setFilteredUsers] = useState<UserType[] | null>(users);
    //search
    const [searchTermClients, setSearchTermClients] = useState('');

    useEffect(() => {
        //search
        const filterNotifications = users.filter(user => {
            const matchesSearch = !searchTermClients.trim() || Object.keys(user).some(key => {
                const value = user[key];
                if (key !== 'uuid' && key !== 'objectUuid') {
                    const stringValue = typeof value === 'string' ? value.toLowerCase() : String(value).toLowerCase();
                    const searchTermsArray = searchTermClients.trim().toLowerCase().split(' ');
                    return searchTermsArray.every(word => stringValue.includes(word));
                }
                return false;
            });

            return matchesSearch
        });

        setFilteredUsers(filterNotifications);

    }, [searchTermClients]);

    const handleSearchChange = (newSearchTerm: string) => {
        setSearchTermClients(newSearchTerm);
    };

    const handleUserChange = async (user: UserType) => {
        setUserUi(user.uuid);
        setUserName(`SU - ${user.userPresentation}`);
        setNavItemsAccess(user.access);
        setUserInfoProfile(user.userProfile.userInfo);
        Cookie.remove('orders-period');
        if (typeof window !== 'undefined') {
            sessionStorage.removeItem('wapi_feedback_popup_dismissed');
            sessionStorage.removeItem('wapi_client_feedback_popup_dismissed');
            sessionStorage.setItem('wapi_show_feedback_popup_after_login', 'true');
        }
        onClose();
    }


    // console.log('%c Users:', filteredUsers, 'color: green');

    return (
        <>
            {isLoading && <Loader />}
            {users && users.length ?
                <div className={styles['users-list'] || 'users-list'}>
                    {/* search */}
                    <div className={styles['notifications-block__search'] || 'notifications-block__search'}>
                        <SearchContainer>
                            <SearchField searchTerm={searchTermClients} handleChange={handleSearchChange} handleClear={() => { setSearchTermClients(""); }} />
                            {/*<FieldBuilder {...fullTextSearchField} />*/}
                        </SearchContainer>
                    </div>
                    <ul className={`${styles['users-list__list'] || 'users-list__list'} ${styles['has-scroll'] || 'has-scroll'}`}>
                        {filteredUsers.map(item => (
                            <li key={item.uuid} className={styles['users-list__list-item'] || 'users-list__list-item'}>

                                <button onClick={() => handleUserChange(item)}>
                                    {item.whiteLabel ? <span className={styles['is-whitelabel-pref'] || 'is-whitelabel-pref'}><Icon name='whitelabel' /></span> : null}
                                    <Icon name='profile' />
                                    {item.userProfile.userInfo.client} ({item.userProfile.userInfo.userLogin})
                                    {item.whiteLabel ? <span className={styles['is-whitelabel'] || 'is-whitelabel'}> Whitelabel: {item.alias}</span> : null}
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
                : null}
        </>
    );
};

export default UserList;