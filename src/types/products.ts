import type {TicketType} from "@/types/tickets";
import type {NOTIFICATION_OBJECT_TYPES} from "@/types/notifications";
import type {AttachedFilesType} from "@/types/utility";
import type {UserAccessActionType} from "@/context/authContext";
import { BaseFilterMetadata, FilterType } from "@/types/filters";

export type ProductTypeType = {
    id: string;
    name: string;
    certificate: boolean;
    parentDescription: string;
}

export type ProductType = {
    selected?: boolean;
    aliases: string;
    barcodes: string;
    dimension: string;
    name: string;
    sku: string;
    uuid: string;
    weight: number;
    status: string,
    stock: {
        warehouse: string,
        total: number,
        damaged: number,
        expired: number,
        undefinedStatus: number,
        withoutBox: number,
        forPlacement: number,
        reserved: number,
        available: number,
    }[]
    notifications: boolean,
    additionalService?: boolean,
    seller?: string;
    available: number;
    productType?: ProductTypeType;
    hasCertificate?: boolean;
}

export type ReservedRowType = {
    document: string;
    reserved: number;
}

export type OnShippingRowType = {
    onshipping: number;
    date: string;
    number: string;
    type: NOTIFICATION_OBJECT_TYPES;
    uid: string;
}

export type ProductStockType = {
    tableKey: string,
    name: string;
    sku: string;
    uuid: string;
    warehouse: string,
    warehouseSku: string,
    country: string,
    total: number,
    damaged: number,
    expired: number,
    undefinedStatus: number,
    withoutBox: number,
    forPlacement: number,
    reserved: number,
    available: number,
    volume: number,
    weightGross: number,
    weightNet: number,
    onShipping: number;
    // undefinedStatus:number;
    reservedRows: ReservedRowType[];
    onShippingRows: OnShippingRowType[];
    seller?: string;
}


export type CertificateCountriesType = {
    typeDocumentId: string;
    typeDocumentName: string;
    Countries: {id: string; country: string;}[];
}

export type ProductWarehouseType = {
    id: string;
    name: string;
}

export type ProductExtraPackingMaterialType = {
    id: string;
    name: string;
}

export type WarehouseExtraPackingMaterialType = {
    packing: string;
    recommendedPacking: string;
    warehouse: string;
}

export type ProductParamsType = {
    salesPackingMaterial: string[];
    specialDeliveryOrStorageRequirements: string[];
    typeOfStorage: string[];
    whoProvideExtraPacking: string[];
    actionAccessSettings?: UserAccessActionType[];
    productsType?:ProductTypeType[];
    countriesRegistrationDocument: CertificateCountriesType[];
    warehouses: ProductWarehouseType[];
    extraPackingMaterials: ProductExtraPackingMaterialType[];
    warehouseExtraPackingMaterial: WarehouseExtraPackingMaterialType[];
};

export type UnitOfMeasuresType = {
    height: number;
    length: number;
    name: string;
    coefficient: number;
    volume: number;
    weightGross: number;
    weightNet: number;
    width: number;
}

export type BundleKitType = {
    uuid: string;
    quantity: number;
}

export type StatusHistoryType = {
    date: string;
    status: string;
    comment: string;
}

export type RegistrationDocumentType = {
    approvalStatus: string;
    country: {
        id: string;
        country: string;
    }
    dueDate: string;
    id?: string;
    name: string;
    type: string; //CPNP or Proof of notification
}

export type SingleProductType = {
    uuid?: string;
    amazonSku: string;
    barcodes: string[];
    countryOfOrigin: string;
    fireproof: boolean;
    fragile: boolean;
    fullName: string;
    glass: boolean;
    hazmat: boolean;
    hsCode: string;
    liquid: boolean;
    name: string;
    packingBox: boolean;
    purchaseValue: number;
    salesPackingMaterial: string;
    sku: string;
    specialDeliveryOrStorageRequirements: string;
    specialTemperatureControl: string;
    typeOfStorage: string;
    unitOfMeasure: string;
    withoutMasterCartonData?: boolean;
    unitOfMeasures: UnitOfMeasuresType[];
    whoProvideExtraPacking: string;
    aliases: string[];
    status: string;
    bundleKit: BundleKitType[];
    analogues: string[];
    attachedFiles: AttachedFilesType[];
    statusHistory: StatusHistoryType[];
    canEdit: boolean;
    tickets?: TicketType[];
    additionalService?: boolean;
    expiringTerm?: number;
    seller?: string;
    merywoodProduction: boolean;
    productType?: string;
    certificate?: boolean;
    registrationDocuments: RegistrationDocumentType[];
    warehouseExtraPackingMaterial?: WarehouseExtraPackingMaterialType[];
};

export type UnitOfMeasureFormType = {
    key: string;
    selected?: boolean;
    isDisabled?: boolean;
    name: string;
    coefficient: number;
    width: number;
    length: number;
    height:  number;
    weightGross: number;
    weightNet: number;
};

export type SingleProductFormType = {
    uuid?: string;
    status?: string;
    amazonSku: string;
    barcodes: {
        key: string;
        selected: boolean;
        barcode:string;
    }[];
    countryOfOrigin: string;
    fireproof: boolean;
    fragile: boolean;
    fullName: string;
    glass: boolean;
    hazmat: boolean;
    hsCode: string;
    liquid: boolean;
    name: string;
    packingBox: boolean;
    purchaseValue: number;
    salesPackingMaterial: string;
    sku: string;
    specialDeliveryOrStorageRequirements: string;
    specialTemperatureControl: string;
    typeOfStorage: string;
    unitOfMeasure: string;
    withoutMasterCartonData?: boolean;
    unitOfMeasures: UnitOfMeasureFormType[];
    whoProvidesPackagingMaterial: string;
    additionalService?: boolean;
    aliases: {
        key: string;
        selected: boolean;
        alias:string;
    }[];
    //status: string;
    bundleKit: {
        key: string;
        selected: boolean;
        uuid: string;
        quantity: number;
    }[];
    analogues: {
        key: string;
        selected: boolean;
        analogue: string;
    }[];
    expiringTerm?: number;
    seller?: string;
    //attachedFiles: AttachedFilesType[];
    // statusHistory: StatusHistoryType[];
    // canEdit: boolean;
    merywoodProduction: boolean;
    registrationDocuments?: RegistrationDocumentType[];
}

export type SingleProductSendFormType = {
    uuid?: string;
    status?: string;
    amazonSku: string;
    barcodes: string[];
    // barcodes: {
    //     key: string;
    //     selected: boolean;
    //     barcode:string;
    // }[];
    countryOfOrigin: string;
    fireproof: boolean;
    fragile: boolean;
    fullName: string;
    glass: boolean;
    hazmat: boolean;
    hsCode: string;
    liquid: boolean;
    name: string;
    packingBox: boolean;
    purchaseValue: number;
    salesPackingMaterial: string;
    sku: string;
    specialDeliveryOrStorageRequirements: string;
    specialTemperatureControl: string;
    typeOfStorage: string;
    unitOfMeasure: string;
    withoutMasterCartonData?: boolean;
    unitOfMeasures: UnitOfMeasureFormType[];
    whoProvidesPackagingMaterial: string;
    additionalService?: boolean;
    // aliases: {
    //     key: string;
    //     selected: boolean;
    //     alias:string;
    // }[];
    aliases: string[];
    //status: string;
    bundleKit: {
        key: string;
        selected: boolean;
        uuid: string;
        quantity: number;
    }[];
    // analogues: {
    //     key: string;
    //     selected: boolean;
    //     analogue: string;
    // }[];
    analogues: string[];
    expiringTerm?: number;
    seller?: string;
    //attachedFiles: AttachedFilesType[];
    // statusHistory: StatusHistoryType[];
    // canEdit: boolean;
    merywoodProduction: boolean;
    productType?: string;
    certificate?: boolean;
    attachedFiles?: AttachedFilesType[];
    registrationDocuments?: RegistrationDocumentType[];
    warehouseExtraPackingMaterial?: WarehouseExtraPackingMaterialType[];
}

export type ProductFilterDataType = BaseFilterMetadata & {
    products: number;
    statuses: FilterType[];
}

export type ProductStockFilterDataType = BaseFilterMetadata & {
    products: number;
    warehouses: FilterType[];
    countries: FilterType[];
}

export type ProductsFilters = {
    status?: string;
    seller?: string;
}