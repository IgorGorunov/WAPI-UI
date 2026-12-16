import {TabFieldType} from '@/types/tabs';
import {isTabAllowed} from "@/utils/tabs";


export const TabTitles = (objectExists: boolean, hasClaim=false, hasReturns=false, hasTickets=false, forbiddenTabs: string[] =[]) => {

    const tabArray = [];

    ['General', 'Delivery info', 'Products'].forEach(tabName => {
        if (isTabAllowed(tabName, forbiddenTabs)) {
            tabArray.push(tabName);
        }
    })

    if (objectExists) {
        ['Services', 'Status history', 'SMS history'].forEach(tabName => {
            if (isTabAllowed(tabName, forbiddenTabs)) {
                tabArray.push(tabName);
            }
        })
    }

    if (hasClaim && isTabAllowed('Claims', forbiddenTabs)) {
        tabArray.push('Claims');
    }

    if (hasReturns && isTabAllowed('Customer returns', forbiddenTabs)) {
        tabArray.push('Customer returns');
    }

    if (hasTickets && isTabAllowed('Tickets', forbiddenTabs)) {
        tabArray.push('Tickets');
    }

    if (objectExists && isTabAllowed('Notes', forbiddenTabs)) {
        tabArray.push('Notes');
    }

    if (isTabAllowed('Files', forbiddenTabs)) tabArray.push('Files');

    return tabArray;
}

export const TabFields: TabFieldType[] = [
    {
        tabName: 'General',
        fieldName: 'date'
    },
    {
        tabName: 'General',
        fieldName: 'incomingDate'
    },
    {
        tabName: 'General',
        fieldName: 'preferredDeliveryDate'
    },
    {
        tabName: 'General',
        fieldName: 'clientOrderID'
    },
    {
        tabName: 'General',
        fieldName: 'seller'
    },
    {
        tabName: 'General',
        fieldName: 'preferredWarehouse'
    },
    {
        tabName: 'General',
        fieldName: 'preferredWarehouseMandatory'
    },
    {
        tabName: 'General',
        fieldName: 'preferredCourierService'
    },
    {
        tabName: 'General',
        fieldName: 'preferredCourierServiceMandatory'
    },
    {
        tabName: 'General',
        fieldName: 'lastMileService'
    },
    {
        tabName: 'General',
        fieldName: 'warehouse'
    },
    {
        tabName: 'General',
        fieldName: 'courierService'
    },
    {
        tabName: 'General',
        fieldName: 'wapiTrackingNumber'
    },
    {
        tabName: 'General',
        fieldName: 'status'
    },
    {
        tabName: 'General',
        fieldName: 'statusAdditionalInfo'
    },
    {
        tabName: 'General',
        fieldName: 'courierServiceTrackingNumber'
    },
    {
        tabName: 'General',
        fieldName: 'courierServiceTrackingNumberCurrent'
    },
    {
        tabName: 'Delivery info',
        fieldName: 'receiverCountry'
    },
    {
        tabName: 'Delivery info',
        fieldName: 'receiverCounty'
    },
    {
        tabName: 'Delivery info',
        fieldName: 'receiverCity'
    },
    {
        tabName: 'Delivery info',
        fieldName: 'receiverZip'
    },
    {
        tabName: 'Delivery info',
        fieldName: 'receiverAddress'
    },
    {
        tabName: 'Delivery info',
        fieldName: 'receiverPhone'
    },
    {
        tabName: 'Delivery info',
        fieldName: 'receiverEMail'
    },
    {
        tabName: 'Delivery info',
        fieldName: 'receiverFullName'
    },
    {
        tabName: 'Delivery info',
        fieldName: 'receiverComment'
    },
    {
        tabName: 'Delivery info',
        fieldName: 'receiverPickUpID'
    },
    {
        tabName: 'Delivery info',
        fieldName: 'receiverPickUpCity'
    },
    {
        tabName: 'Delivery info',
        fieldName: 'receiverPickUpName'
    },
    {
        tabName: 'Delivery info',
        fieldName: 'receiverPickUpAddress'
    },
    {
        tabName: 'Delivery info',
        fieldName: 'addressFull.state_region'
    },
    {
        tabName: 'Delivery info',
        fieldName: 'addressFull.county_district'
    },
    {
        tabName: 'Delivery info',
        fieldName: 'addressFull.city_subdivision'
    },
    {
        tabName: 'Delivery info',
        fieldName: 'addressFull.street'
    },
    {
        tabName: 'Delivery info',
        fieldName: 'addressFull.house_number'
    },
    {
        tabName: 'Delivery info',
        fieldName: 'addressFull.building'
    },
    {
        tabName: 'Delivery info',
        fieldName: 'addressFull.unit'
    },
    {
        tabName: 'Products',
        fieldName: 'codCurrency'
    },
    {
        tabName: 'Products',
        fieldName: 'priceCurrency'
    },
    {
        tabName: 'Products',
        fieldName: 'products'
    },
]


