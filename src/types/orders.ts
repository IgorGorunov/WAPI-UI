import type {
    AttachedFilesType,
    DocProductParamsType,
    SellerType,
    SEND_COMMENT_TYPES, WarehouseType
} from "@/types/utility";
import type { TicketType } from "@/types/tickets";
import type { NoteType } from "@/types/notes";
import type { UserAccessActionType } from "@/context/authContext";
import { BaseFilterMetadata, BaseFiltersSelected, FilterType } from "@/types/filters";

export type ClaimType = {
    date: string;
    number: string;
    status: string;
    statusHistory: {
        date: string;
        Status: string;
    }[]
}

export type OrderType = {
    mobileIcon: string,
    icon: string,
    uuid: string;
    status: string;
    statusGroup: string;
    date: string;
    wapiTrackingNumber: string,
    isCod: boolean,
    codAmount: string,
    codCurrency: string,
    clientOrderID: string,
    warehouse: string,
    warehouseCountry: string,
    courierService: string,
    trackingNumber: string,
    receiverCountry: string,
    receiverAddress: string;
    receiverCity: string;
    receiverZip: string;
    receiverComment: string;
    receiverEMail: string;
    receiverFullName: string;
    receiverPhone: string;
    receiverIcon: string;
    productLines: number;
    trackingLink: string;
    productsByString: string;
    statusAdditionalInfo: string;
    lastUpdateDate: string;
    lastTroubleStatus: string;
    troubleStatusesByString: string;
    claimsExist: boolean;
    claims: ClaimType[];
    products: {
        product: string;
        quantity: number;
    }[],
    troubleStatusesExist: boolean;
    troubleStatuses: {
        period: string;
        status: string;
        troubleStatus: string;
        additionalInfo: string;
    }[],
    notifications: boolean;
    commentToCourierService: {
        period: string;
        additionalInfo: string;
    }[];
    commentToCourierServiceExist: boolean;
    selfCollect: boolean;
    sentSMS: unknown[];
    sentSMSExist: boolean;
    logisticComment: string;
    ticket?: boolean;
    ticketopen?: boolean;
    nonTroubleEventsByString: string;
    nonTroubleEvents: {
        event: string;
        period: string;
        status: string;
        additionalInfo: string;
    }[];
    nonTroubleEventsExist: boolean;
    WarehouseAssemblyPhotos?: boolean;
    returnsExist?: boolean;
    returns?: {
        date: string;
        number: string;
        status: string;
    }[];
    marketplace: string;
    seller?: SellerType;
    preferredDeliveryDate?: string;
    receiverPickUpAddress?: string;
    productsCount?: number;
}

export type ProductInfoType = {
    name: string;
    sku: string;
    uuid: string;
};

export type SingleOrderProductType = {
    analogue: ProductInfoType;
    cod: number;
    discount: number;
    price: number;
    product: ProductInfoType;
    quantity: number;
    tax: number;
    total: number;
    unfoldBundle?: boolean;
    unitOfMeasure?: string;
    connectionKey?: string | number;
}

export type OrderHistoryType = {
    additionalInfo: string;
    period: string;
    status: string;
    offset: string;
    trackingNumber: string;
    troubleStatus: string;
    statusGroup: string;
    location: string;
    event: string;
}

export type OrderSmsHistoryType = {
    smsPeriod: string;
    smsStatus: string;
    smsText: string;
    smsRecipient: string;
}

export type OrderServiceType = {
    amount: number;
    amountEuro: number;
    currency: string;
    period: string;
    price: number;
    quantity: number;
    service: string;
    trackingNumber: string;
    weight: number;
}



export type OrderCustomerReturnProductType = {
    product: ProductInfoType;
    quality: string;
    quantity: number;
}

export type OrderCustomerReturnType = {
    products: OrderCustomerReturnProductType[];
    date: string;
    number: string;
    status: string;
}

export type SingleOrderType = {
    clientOrderID: string;
    codAmount: number;
    codCurrency: string;
    // commentCourierService: string;
    // commentWarehouse: string;
    courierService: string;
    courierServiceTrackingNumber: string;
    courierServiceTrackingNumberCurrent: string;
    date: string;
    incomingDate: string;
    preferredCourierService: string;
    preferredCourierServiceMandatory: boolean;
    preferredDeliveryDate: string;
    preferredWarehouse: string;
    preferredWarehouseMandatory: boolean;
    priceCurrency: string;
    receiverAddress: string;
    receiverCity: string;
    receiverComment: string;
    receiverCountry: string;
    receiverCounty?: string;
    receiverEMail: string;
    receiverFullName: string;
    receiverPhone: string;
    receiverPickUpAddress: string;
    receiverPickUpCity: string;
    // receiverPickUpCountry: string;
    receiverPickUpDescription: string;
    receiverPickUpID: string;
    receiverPickUpName: string;
    receiverZip: string;
    status: string;
    statusAdditionalInfo: string;
    trackingLink: string;
    uuid: string;
    wapiTrackingNumber: string;
    warehouse: string;
    claims: ClaimType[];
    products: SingleOrderProductType[];
    statusHistory: OrderHistoryType[];
    smsHistory?: OrderSmsHistoryType[];
    services: OrderServiceType[];
    attachedFiles: AttachedFilesType[];
    canEdit: boolean;
    tickets: TicketType[];
    commentCourierServiceFunctionsList: string;
    notes: NoteType[];
    commentTodayWasSent: boolean;
    nextAvailableDayAfterDays: number;
    logisticComment: string;
    addressEditAllowedOnly?: boolean;
    warehouseAdditionalInfo?: string;
    // warehouseAssemblyPhotos?: AttachedFilesType[];
    getWarehouseAssemblyPhotosSuccess: boolean;
    customerReturns: OrderCustomerReturnType[];
    seller?: string;
    addressJSONStructure?: string;
    lastMileService?: string;
}

export type OrderProductType = {
    available: number;
    country: string;
    damaged: number;
    expired: number;
    forPlacement: number;
    name: string;
    reserved: number;
    sellable: number;
    sku: string;
    total: number;
    undefinedStatus: number;
    uuid: string;
    warehouse: string;
    warehouseSku: string;
    withoutBox: number;
    weightNet: number;
    weightGross: number;
    volume: number;
}


export type LastMileServiceType = {
    Country: string;
    CourierService: string;
    Description: string;
    Warehouse: string;
}

export type OrderParamsType = {
    products?: DocProductParamsType[];
    warehouses: WarehouseType[];
    currencies: string[];
    actionAccessSettings?: UserAccessActionType[];
    lastMileServices: LastMileServiceType[];
}

export type PickupPointCityType = {
    cityId: string;
    cityName: string;
}

export type PickupPointsType = {
    address: string;
    city: string;
    country: string;
    description: string;
    id: string;
    name: string;
}

export type OrderProductWithTotalInfoType = {
    cod: number;
    weightNet: number;
    weightGross: number;
    volumeWeight?: number;
    volume: number;
    currency?: string;
}

export type OrderCommentType = {
    order: {
        uuid: string;
    };
    //clientOrderID: string;
    action: SEND_COMMENT_TYPES,
    comment: string;
    receiver?: {
        address: string;
        city: string;
        country: string;
        county?: string;
        email: string;
        fullName: string;
        phone: string;
        zipCode: string;
    }
    deliveryDate?: {
        date: string;
        hourFrom: string;
        hourTo: string;
    }
}

export type SingleOrderProductFormType = {
    sku?: string;
    product: string;
    analogue: string;
    quantity: string | number;
    price: string | number;
    discount: string | number;
    tax: string | number;
    total: string | number;
    cod: string | number;
    connectionKey?: string | number;
    selected?: boolean;
    key?: string;
};

export type OrderFullAddressType = {
    state_region?: string;
    county_district?: string;
    street?: string;
    street_number?: string;
    house_number?: string;
    building?: string;
    unit?: string;
    details?: string;
    //Mexico (has general fields + these 2)
    city_subdivision?: string;
    locality?: string;
    //Japan (has fields the same as Mexico + these 3)
    landmark?: string;
    coordinatesLatitude?: string;
    coordinatesLongitude?: string;
}

export type SingleOrderFormType = {
    clientOrderID: string;
    codAmount: number;
    codCurrency: string;
    courierService: string;
    courierServiceTrackingNumber: string;
    courierServiceTrackingNumberCurrent: string;
    date: string;
    incomingDate: string;
    preferredCourierService: string;
    preferredCourierServiceMandatory: boolean;
    preferredDeliveryDate: string;
    preferredWarehouse: string;
    preferredWarehouseMandatory: boolean;
    priceCurrency: string;
    receiverAddress: string;
    receiverCity: string;
    receiverComment: string;
    receiverCountry: string;
    receiverCounty?: string;
    receiverEMail: string;
    receiverFullName: string;
    receiverPhone: string;
    receiverPickUpAddress: string;
    receiverPickUpCity: string;
    // receiverPickUpCountry: string;
    receiverPickUpDescription: string;
    receiverPickUpID: string;
    receiverPickUpName: string;
    receiverZip: string;
    status: string;
    statusAdditionalInfo: string;
    trackingLink: string;
    uuid: string;
    wapiTrackingNumber: string;
    warehouse: string;
    products: SingleOrderProductFormType[];
    seller?: string;
    draft?: boolean;
    attachedFiles?: AttachedFilesType[];
    addressJSONStructure?: string;
    addressFull?: OrderFullAddressType;
}

//endpoint types
export type CreateOrderRequestType = {
    orderData: SingleOrderFormType,
    token: string;
    alias: string;
    ui?: string;
    seller?: string;
}

export type ValidationErrorItemType = {
    field: string;
    error: string;
}

export type ValidateOrderResponseType = {
    criticalErrorsBeforeCreationOrder?: ValidationErrorItemType[];
    softErrorsInOrder?: ValidationErrorItemType[];
    aICriticalErrors?: ValidationErrorItemType[];
    errorsArray?: ValidationErrorItemType[];
    orderIsValid?: boolean;
    errorMessage?: string | string[];
}

////// pagination ///////


// export type CountryFilterDataType = StatusFilterDataType;
// export type WarehouseFilterDataType = StatusFilterDataType

export type OrderFilterDataType = BaseFilterMetadata & {
    tickets: number;
    ticketsOpen: number;
    orders: number;
    troubleStatuses: FilterType[];
    selfCollect: number;
    statuses: FilterType[];
    receiverCountries: FilterType[];
    warehouses: FilterType[];
    marketplaces: FilterType[];
    courierServices: FilterType[];
    sentSMS: number
    NonTroubleEvents: FilterType[];
    nonTroubleEvents: FilterType[];
    customerReturns: number;
    warehouseAssemblyPhotos: number;
    commentToCourierService: number;
    claims: number;
    logisticComment: number;
}

export type OrderFiltersSelectedType = BaseFiltersSelected & {
    claims: boolean;
    commentToCourierService: boolean;
    customerReturns: boolean;
    nonTroubleEvents: string[];
    NonTroubleEvents: string[];
    warehouseAssemblyPhotos: boolean
    sentSMS: boolean;
    selfCollect: boolean;

    troubleStatus: string[];
    courierService: string[];
    marketplace: string[];
    receiverCountry: string[];
    status: string[];
    warehouse: string[];
    tickets: boolean[];
    ticketsOpen: boolean[]
}

//temporary type
export type OrderTempPropsType = {
    token: string;
    startDate: string;
    endDate: string;
    // client: string;
    page?: number;
    limit?: number;
    filters?: Partial<OrderFiltersSelectedType>;

    alias?: string;
    ui?: string;
}

export type PagedOrderListType = {
    count: number;
    data: OrderType[];
}

export type OrdersFilters = {
    status?: string;
    warehouse?: string;
    courierService?: string;
    troubleStatus?: string;
    nonTroubleEvents?: string;
    NonTroubleEvents?: string;
    marketplace?: string;
    seller?: string;
    receiverCountry?: string;
    claims?: string;
    logisticComment?: string;
    commentToCourierService?: string;
    selfCollect?: string;
    sentSMS?: string;
    tickets?: string;
    openTickets?: string;
    photos?: string;
    customerReturns?: string;
}
