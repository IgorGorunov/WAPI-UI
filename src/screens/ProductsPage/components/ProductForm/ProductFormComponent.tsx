import React, {ChangeEvent, useCallback, useEffect, useMemo, useState} from 'react';
import type {Control} from "react-hook-form";
import {Controller, useFieldArray, useForm} from "react-hook-form";
import {FormFieldTypes, WidthType} from "@/types/forms";
import {COUNTRIES} from "@/types/countries";
import styles from "./styles.module.scss";
import useAuth from "@/context/authContext";
import {AccessActions, AccessObjectTypes} from "@/types/auth";
import {ProductParamsType, ProductType, RegistrationDocumentType, SingleProductFormType, SingleProductType, WarehouseExtraPackingMaterialType} from "@/types/products";
import {
    FormFieldsAdditional1,
    FormFieldsAdditional2,
    FormFieldsGeneral,
    FormFieldsSKU,
    FormFieldsWarehouse,
} from "./ProductFormFields";
import FieldBuilder from "@/components/FormBuilder/FieldBuilder";
import Button, {ButtonSize, ButtonVariant} from "@/components/Button/Button";
import {createOptions} from "@/utils/selectOptions";
import {Table} from 'antd';
import FormFieldsBlock from "@/components/FormFieldsBlock";
import Tabs from "@/components/Tabs";
import Icon from "@/components/Icon";
import {getProducts, sendProductInfo, updateProductExtraPackingMaterial, UPDATE_PRODUCT_EXTRA_PACKING_ENDPOINT} from "@/services/products";
import {sendDocumentFiles} from "@/services/files";
import ModalStatus, {ModalStatusType} from "@/components/ModalStatus";
import DropZone from '@/components/Dropzone';
import StatusHistory from "./StatusHistory";
import {toast, ToastContainer} from '@/components/Toast';
// import "@/styles/tables.scss";
// import '@/styles/forms.scss';
import {TabFields, TabTitles} from "./ProductFormTabs";
import {useTabsState} from "@/hooks/useTabsState";
import Loader from "@/components/Loader";
import {AttachedFilesType, PRODUCT_FILE_TYPES, STATUS_MODAL_TYPES} from "@/types/utility";
import useNotifications from "@/context/notificationContext";
import {NOTIFICATION_OBJECT_TYPES, NOTIFICATION_STATUSES, NotificationType} from "@/types/notifications";
import DocumentTickets from "@/components/DocumentTickets";
import SingleDocument from "@/components/SingleDocument";
import {TICKET_OBJECT_TYPES} from "@/types/tickets";
import CardWithHelpIcon from "@/components/CardWithHelpIcon";
import {ProductDimensionsHints, ProductOtherHints} from "@/screens/ProductsPage/productsHints.constants";
import TutorialHintTooltip from "@/components/TutorialHintTooltip";
import {CommonHints} from "@/constants/commonHints";
import ConfirmModal from "@/components/ModalConfirm";
import {sendUserBrowserInfo} from "@/services/userInfo";
import useTenant from "@/context/tenantContext";
import {isTabAllowed} from "@/utils/tabs";
import CpnpBlock from "./CpnpBlock";
import ExtraPackingMaterialsTable, { hasExtraPackingMaterialsChanges, mergeExtraPackingMaterialsChanges } from "./ExtraPackingMaterialsTable";

const enum SendStatusType {
    DRAFT = 'draft',
    PENDING = 'pending',
    APPROVED = 'Approved',
}

type ResponsiveBreakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

type ProductPropsType = {
    isEdit?: boolean;
    isAdd?: boolean;
    uuid?: string | null;
    productParams: ProductParamsType;
    productData?: SingleProductType | null;
    closeProductModal: () => void;
    // products: { name: string; uuid: string; quantity: number }[];
    refetchDoc: () => void;
    forbiddenTabs: string[] | null;
}
const ProductFormComponent: React.FC<ProductPropsType> = ({ uuid, productParams, productData, closeProductModal, refetchDoc, forbiddenTabs }) => {
    const { notifications } = useNotifications();
    const { tenantData: { alias } } = useTenant();
    const { needSeller, sellersList, sellersListActive } = useAuth();

    const productIsApproved = !!(productData && productData?.status.toLowerCase() === 'approved');
    const productIsInDraft = !!(productData && productData?.status.toLowerCase() === 'draft');

    const [isDisabled, setIsDisabled] = useState(!!productData?.uuid);
    // const isDisabled = (productData?.status !== 'Draft' && productData?.status !=='Pending' && productData !== null);

    const { token, superUser, ui, getBrowserInfo, isActionIsAccessible } = useAuth();

    //status modal
    const [showStatusModal, setShowStatusModal] = useState(false);
    const [modalStatusInfo, setModalStatusInfo] = useState<ModalStatusType>({ onClose: () => setShowStatusModal(false) })
    const closeSuccessModal = useCallback(() => {
        setShowStatusModal(false);
        closeProductModal();
    }, []);
    const closeErrorModal = useCallback(() => {
        setShowStatusModal(false);
    }, [])


    const [isLoading, setIsLoading] = useState(false);
    const [sendStatus, setSendStatus] = useState(SendStatusType.DRAFT);

    //tickets
    const [showTicketForm, setShowTicketForm] = useState(false);
    const handleCreateTicket = () => {
        setShowTicketForm(true)
    }

    const countryArr = COUNTRIES.map(item => ({ label: item.label, value: item.value.toUpperCase() }));

    //TEMPORARY
    const [products, setProducts] = useState<ProductType[]>([]);
    useEffect(() => {
        const getOldProducts = async () => {
            try {
                const requestData = { token, alias, uuid };
                const res = await getProducts(superUser && ui ? { ...requestData, ui } : requestData);

                if (res && "data" in res) {
                    setProducts(res.data);
                } else {
                    console.error("API did not return expected data");
                }
            } catch(err) {
                console.error(err);
            }
        }

        getOldProducts();
    }, []);

    const analogueOptions = useMemo(() => {
        return (products || []).map(item => { return { value: item.uuid, label: item.name } })
    }, [products]);


    const productTypeGroupOptions = useMemo(()=>{
        const uniqueGroups = productParams.productsType.map(item => item.parentDescription);
        const options = Array.from(new Set(uniqueGroups)).map(item=>({value: item, label: item.trim()})).sort((a,b)=>a.label < b.label ? -1 : 1);
        const other = options.filter(item => item.label.toUpperCase() == 'OTHERS');
        return [...options.filter(item => item.label.toUpperCase() != 'OTHERS'), ...other];
    }, [productParams.productsType]);

    const [selectedGroup, setSelectedGroup] = useState(productData?.productType ? productParams.productsType.find(item=>item.id==productData?.productType)?.parentDescription : '');

    const getProductTypeOptions = useCallback((selectedGroup: string)=>{
        const options = productParams.productsType.filter(item=>item.parentDescription == selectedGroup).map(item => ({ value: item.id, label: item.name })).sort((a,b)=>a.label < b.label ? -1 : 1);
        const other = options.filter(item => item.label.toUpperCase() == 'OTHER');
        return [...options.filter(item => item.label.toUpperCase() != 'OTHER'), ...other];
    }, [productParams.productsType]);

    const { control, handleSubmit, formState: { errors }, getValues, setValue, watch, setError, clearErrors } = useForm({
        mode: 'onSubmit',
        defaultValues: {
            uuid: productData?.uuid || uuid || '',
            name: productData?.name || '',
            fullName: productData?.fullName || '',
            status: productData?.status || SendStatusType.DRAFT,
            countryOfOrigin: productData?.countryOfOrigin || '',
            purchaseValue: productData?.purchaseValue || 0,
            sku: productData?.sku || '',
            amazonSku: productData?.amazonSku || '',
            hsCode: productData?.hsCode || '',
            typeOfStorage: productData?.typeOfStorage || '',
            salesPackingMaterial: productData?.salesPackingMaterial || '',
            specialTemperatureControl: productData?.specialTemperatureControl || '',
            specialDeliveryOrStorageRequirements: productData?.specialDeliveryOrStorageRequirements || '',
            whoProvidesPackagingMaterial: productData?.whoProvideExtraPacking || '',
            expiringTerm: productData?.expiringTerm || 0,
            liquid: productData?.liquid,
            glass: productData?.glass,
            fragile: productData?.fragile,
            fireproof: productData?.fireproof,
            packingBox: productData?.packingBox,
            hazmat: productData?.hazmat,
            merywoodProduction: productData?.merywoodProduction,
            unitOfMeasure: productData?.unitOfMeasure || 'pcs',
            withoutMasterCartonData: productData?.withoutMasterCartonData || productData?.unitOfMeasures.length <= 1 || false,
            additionalService: !!productData?.additionalService || false,
            seller: productData?.seller || '',
            productTypeGroup: selectedGroup ||'',
            productType: productData?.productType || '',
            certificate: productData?.productType ? productParams.productsType.find(item => item.id === productData?.productType)?.certificate && productData.attachedFiles.filter(item => item.productFileType === PRODUCT_FILE_TYPES.certificate)?.length  || false : false,
            unitOfMeasures:
                productData && productData.unitOfMeasures
                    ? productData.unitOfMeasures.map((unit, index) => (
                        {
                            key: `unit-${unit.name}_${index}`,
                            selected: false,
                            name: unit.name || '',
                            coefficient: unit.coefficient || 0,
                            width: unit.width || 0,
                            length: unit.length || 0,
                            height: unit.height || 0,
                            weightGross: unit.weightGross || 0,
                            weightNet: unit.weightNet || 0,
                        }))
                    : [
                        {
                            key: `unit-psc-${Date.now().toString()}`,
                            selected: false,
                            name: 'pcs',
                            coefficient: 1,
                            width: 0,
                            length: 0,
                            height: 0,
                            weightGross: 0,
                            weightNet: 0,
                        },
                        {
                            key: `unit-box-${Date.now().toString()}`,
                            selected: false,
                            name: 'master carton',
                            coefficient: 0,
                            width: 0,
                            length: 0,
                            height: 0,
                            weightGross: 0,
                            weightNet: 0,
                        }
                    ],
            barcodes:
                productData && productData?.barcodes && productData.barcodes.length
                    ? productData.barcodes.map((code, index: number) => (
                        {
                            key: code || `barcode-${Date.now().toString()}_${index}`,
                            selected: false,
                            barcode: code || '',
                        }))
                    : [],
            aliases:
                productData && productData?.aliases && productData.aliases.length
                    ? productData.aliases.map((alias, index: number) => (
                        {
                            key: alias || `alias-${Date.now().toString()}_${index}`,
                            selected: false,
                            alias: alias || '',
                        }))
                    : [],
            bundleKit:
                productData && productData?.bundleKit && productData.bundleKit.length
                    ? productData.bundleKit.map((bundle, index: number) => (
                        {
                            key: bundle.uuid || `bundle-${Date.now().toString()}_${index}`,
                            selected: false,
                            uuid: bundle.uuid || '',
                            quantity: bundle.quantity || 0,
                        }))
                    : [],
            analogues:
                productData && productData?.analogues && productData.analogues.length
                    ? productData.analogues.map((analogue, index: number) => (
                        {
                            key: analogue || `analogue-${Date.now().toString()}_${index}`,
                            selected: false,
                            analogue: analogue || '',
                        }))
                    : [],
        }
    })
    const { append } = useFieldArray({ control, name: 'unitOfMeasures' });
    const { append: appendBarcode, remove: removeBarcode } = useFieldArray({ control, name: 'barcodes' });
    const { append: appendAlias, remove: removeAlias } = useFieldArray({ control, name: 'aliases' });
    const { append: appendBundle, remove: removeBundle } = useFieldArray({ control, name: 'bundleKit' });
    const { append: appendAnalogue, remove: removeAnalogue } = useFieldArray({ control, name: 'analogues' });
    const unitOfMeasures = watch('unitOfMeasures');
    const unitOfMeasure = watch('unitOfMeasure');
    const purchaseValue = watch('purchaseValue');
    const withoutMasterCartonData = watch('withoutMasterCartonData');

    const [unitOfMeasureOptions, setUnitOfMeasureOptions] = useState<string[]>([]);

    const getOptions = () => {
        // Extract names from unitOfMeasures array
        return unitOfMeasureOptions.map((item) => ({ value: item, label: item }));
    };


    const getBoxes = useCallback((arr) => {
        return arr.filter(item => item.name.toLowerCase().includes('box') || item.name.toLowerCase().includes('carton'));
    }, []);

    const getPieces = useCallback((arr) => {
        return arr.filter(item => !(item.name.toLowerCase().includes('box') || item.name.toLowerCase().includes('carton')));
    }, []);

    //additional virtual product
    const isAdditionalService = watch('additionalService');

    //confirm to remove master carton (box) data on setting Additional product
    const [showConfirmModalAdditionalService, setShowConfirmModalAdditionalService] = useState(false);
    const handleConfirmAdditionalService = () => {
        setShowConfirmModalAdditionalService(false);
        removeMasterCarton();
        setValue('withoutMasterCartonData', true);
    }
    const handleCancelAdditionalService = () => {
        setShowConfirmModalAdditionalService(false);
        setValue('additionalService', false);
    }

    const handleAdditionalServiceChange = (val: React.ChangeEvent<HTMLInputElement>) => {
        const boxes = getBoxes(getValues('unitOfMeasures'));

        if (val.target.checked) {
            if (!purchaseValue) {
                setValue('purchaseValue', 1);
            }
            if (!withoutMasterCartonData) {
                if (boxes.length && (boxes[0].coefficient || boxes[0].width || boxes[0].length || boxes[0].weightGross)) {
                    setShowConfirmModalAdditionalService(true);
                } else {
                    // setValue('additionalService', true)
                    setValue('withoutMasterCartonData', true);
                    removeMasterCarton();
                }
            }
        } else if (withoutMasterCartonData !== !!productData?.withoutMasterCartonData) {
            // setValue('additionalService', false);
            setValue('withoutMasterCartonData', productData?.withoutMasterCartonData);
            if (unitOfMeasures.length <= 1 && !boxes.length) {
                append({ key: `unit-box-${Date.now().toString()}`, selected: false, name: 'master carton', coefficient: 0, width: 0, length: 0, height: 0, weightGross: 0, weightNet: 0 })
            }
        }
    }

    useEffect(() => {
        // Update the select options when the unitOfMeasures array changes
        const names: string[] = unitOfMeasures.map((row) => row.name as string);
        if (withoutMasterCartonData) {
            const pieces = getPieces(unitOfMeasures);
            setUnitOfMeasureOptions(pieces.map(item => item.name as string))
            if (unitOfMeasure && pieces.length && !pieces.filter(item => item.name == (unitOfMeasure as string)).length) {
                setValue('unitOfMeasure', '');
            }
        } else {
            setUnitOfMeasureOptions(names);
        }

    }, [setUnitOfMeasureOptions, getPieces, unitOfMeasures, withoutMasterCartonData]);


    const handleUnitNameChange = (newValue: string, index: number) => {
        // Update the unitOfMeasureOptions based on the changed "Unit Name"
        setUnitOfMeasureOptions(prevState => {
            const arr = [...prevState];
            arr[index] = newValue;
            return arr;
        });
    };

    const removeMasterCarton = () => {
        const newUnitsArr = getPieces(unitOfMeasures);
        setValue('unitOfMeasures', newUnitsArr);
    }

    //confirm to remove master carton data
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const handleConfirmToRemoveMasterCarton = () => {
        setShowConfirmModal(false);
        const boxes = getBoxes(unitOfMeasures);
        if (boxes.length) {
            setValue('withoutMasterCartonData', true);
            removeMasterCarton();
        }
    }

    const handleSendDocFiles = async (event: React.MouseEvent) => {
        event.preventDefault();

        const newFiles = selectedFiles.filter(file => file.isNew && !isRegistrationFile(file));
        if (productData?.uuid && isDisabled && newFiles.length) {
            try {
                setSendStatus(SendStatusType.PENDING); // Acts as a loader flag conceptually similar to Dropzone

                const requestData = {
                    token,
                    alias,
                    uuid: productData.uuid,
                    attachedFiles: newFiles,
                };

                const res = await sendDocumentFiles(superUser && ui ? { ...requestData, ui } : requestData);

                if (res?.status === 200) {
                    // Update successfully sent files to strip the 'isNew' flag internally
                    setSelectedFiles(prevState => prevState.map(file => {
                        if (file.isNew && !isRegistrationFile(file)) {
                            return { ...file, isNew: false };
                        }
                        return file;
                    }));

                    setModalStatusInfo({
                        statusModalType: STATUS_MODAL_TYPES.SUCCESS,
                        title: "Success",
                        subtitle: `Files are successfully send`,
                        onClose: () => setShowStatusModal(false)
                    });
                    setShowStatusModal(true);
                }
            } catch (error) {
                console.error("Error fetching data:", error);
            } finally {
                setSendStatus(SendStatusType.DRAFT);
            }
        }
    };

    const handleMasterCartonDataChange = (val: React.ChangeEvent<HTMLInputElement>, onChange) => {
        const boxes = getBoxes(unitOfMeasures);
        if (val.target.checked) {
            if (boxes.length && (boxes[0].coefficient || boxes[0].width || boxes[0].length || boxes[0].weightGross)) {
                setShowConfirmModal(true);
            } else {
                onChange(val);
                removeMasterCarton();
            }
        } else {
            onChange(val);
            if (unitOfMeasures.length <= 1 && !boxes.length) {
                append({ key: `unit-box-${Date.now().toString()}`, selected: false, name: 'master carton', coefficient: 0, width: 0, length: 0, height: 0, weightGross: 0, weightNet: 0 })
            }
        }
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const getUnitsColumns = (control: Control<any>) => {
        return [
            {
                title: <TutorialHintTooltip hint={ProductDimensionsHints['name'] || ''}><div>Name *</div></TutorialHintTooltip>,
                dataIndex: 'name',
                width: '100%',
                minWidth: 70,
                key: 'name',
                render: (text, record, index) => (
                    <Controller
                        name={`unitOfMeasures[${index}].name`}
                        control={control}
                        render={({ field, fieldState: { error } }) => (
                            <div style={{}}>
                                <FieldBuilder
                                    name={`unitOfMeasures[${index}].name`}
                                    fieldType={FormFieldTypes.TEXT}
                                    {...field}
                                    onChange={(newValue: string) => { field.onChange(newValue); handleUnitNameChange(newValue, index) }}
                                    // disabled={isDisabled || productIsApproved || isAdditionalService}
                                    disabled={isDisabled || productIsApproved}
                                    errorMessage={error?.message}
                                    errors={errors}
                                    isRequired={true}
                                    onlyAllowedSymbols={true}
                                /></div>
                        )}
                        rules={{ required: "Required field" }}
                    />
                ),
            },
            {
                title: 'Quantity *',
                dataIndex: 'coefficient',
                key: 'coefficient',
                minWidth: 80,
                //responsive: ['md'] as ResponsiveBreakpoint[],
                render: (text, record, index) => (
                    <Controller
                        name={`unitOfMeasures[${index}].coefficient`}
                        control={control}
                        render={({ field, fieldState: { error } }) => (
                            <div style={{ maxWidth: '120px' }}>
                                <FieldBuilder
                                    name={`unitOfMeasures[${index}].coefficient`}
                                    fieldType={FormFieldTypes.NUMBER}
                                    {...field}
                                    // disabled={isDisabled || productIsApproved || isAdditionalService}
                                    disabled={isDisabled || productIsApproved}
                                    errorMessage={error?.message}
                                    errors={errors}
                                    isRequired={true}
                                /></div>

                        )}
                        rules={{ required: "Required field" }}
                    />
                ),
            },
            {
                // title: `Width | mm${isAdditionalService ? '' : ' *'}`,
                title: `Width | mm *`,
                dataIndex: 'width',
                key: 'width',
                minWidth: 90,
                //responsive: ['lg'] as ResponsiveBreakpoint[],
                render: (text, record, index) => (
                    <Controller
                        name={`unitOfMeasures[${index}].width`}
                        control={control}
                        render={({ field, fieldState: { error } }) => (
                            <div style={{ maxWidth: '110px' }}>
                                <FieldBuilder
                                    name={`unitOfMeasures[${index}].width`}
                                    fieldType={FormFieldTypes.NUMBER}
                                    {...field}
                                    // disabled={isDisabled || productIsApproved || isAdditionalService}
                                    disabled={isDisabled || productIsApproved}
                                    errorMessage={error?.message}
                                    errors={errors}
                                    isRequired={true}
                                /></div>
                        )}
                        // rules={{ required: isAdditionalService ? false : "Required field" }}
                        rules={{ required: "Required field" }}
                    />
                ),
            },
            {
                // title: `Length | mm${isAdditionalService ? '' : ' *'}`,
                title: `Length | mm *`,
                dataIndex: 'length',
                key: 'length',
                minWidth: 95,
                //responsive: ['lg'] as ResponsiveBreakpoint[],
                render: (text, record, index) => (
                    <Controller
                        name={`unitOfMeasures[${index}].length`}
                        control={control}
                        render={({ field, fieldState: { error } }) => (
                            <div style={{ maxWidth: '110px' }}>
                                <FieldBuilder
                                    name={`unitOfMeasures[${index}].length`}
                                    fieldType={FormFieldTypes.NUMBER}
                                    {...field}
                                    // disabled={isDisabled || productIsApproved || isAdditionalService}
                                    disabled={isDisabled || productIsApproved}
                                    errorMessage={error?.message}
                                    errors={errors}
                                    isRequired={true}
                                /></div>
                        )}
                        // rules={{ required: isAdditionalService ? false : "Required field" }}
                        rules={{ required:  "Required field" }}
                    />
                ),
            },
            {
                // title: `Height | mm${isAdditionalService ? '' : ' *'}`,
                title: `Height | mm *`,
                dataIndex: 'height',
                key: 'height',
                minWidth: 95,
                //responsive: ['lg'] as ResponsiveBreakpoint[],
                render: (text, record, index) => (
                    <Controller
                        name={`unitOfMeasures[${index}].height`}
                        control={control}
                        render={({ field, fieldState: { error } }) => (
                            <div style={{ maxWidth: '110px' }}>
                                <FieldBuilder
                                    name={`unitOfMeasures[${index}].height`}
                                    fieldType={FormFieldTypes.NUMBER}
                                    {...field}
                                    // disabled={isDisabled || productIsApproved || isAdditionalService}
                                    disabled={isDisabled || productIsApproved}
                                    errorMessage={error?.message}
                                    errors={errors}
                                    isRequired={true}
                                /></div>
                        )}
                        // rules={{ required: isAdditionalService ? false : "Required field" }}
                        rules={{ required: "Required field" }}
                    />
                ),
            },
            {
                // title: `Weight gross | kg${isAdditionalService ? '' : ' *'}`,
                title: `Weight gross | kg *`,
                dataIndex: 'weightGross',
                key: 'weightGross',
                minWidth: 80,
                //responsive: ['sm'] as ResponsiveBreakpoint[],
                render: (text, record, index) => (
                    <Controller
                        name={`unitOfMeasures[${index}].weightGross`}
                        control={control}
                        render={({ field, fieldState: { error } }) => (
                            <div style={{ maxWidth: '120px' }}>
                                <FieldBuilder
                                    name={`unitOfMeasures[${index}].weightGross`}
                                    fieldType={FormFieldTypes.NUMBER}
                                    {...field}
                                    // disabled={isDisabled || productIsApproved || isAdditionalService}
                                    disabled={isDisabled || productIsApproved}
                                    errorMessage={error?.message}
                                    errors={errors}
                                    isRequired={true}
                                /></div>
                        )}
                        // rules={{ required: isAdditionalService ? false : "Required field" }}
                        rules={{ required: "Required field" }}
                    />
                ),
            },
            {
                title: 'Weight net | kg',
                dataIndex: 'Weight net',
                key: 'weightNet',
                minWidth: 70,
                responsive: ['sm'] as ResponsiveBreakpoint[],
                render: (text, record, index) => (
                    <Controller
                        name={`unitOfMeasures[${index}].weightNet`}
                        control={control}
                        render={({ field }) => (
                            <div style={{ maxWidth: '110px' }}>
                                <FieldBuilder
                                    name={`unitOfMeasures[${index}].weightNet`}
                                    fieldType={FormFieldTypes.NUMBER}
                                    {...field}
                                    // disabled={isDisabled || productIsApproved || isAdditionalService}
                                    disabled={isDisabled || productIsApproved}
                                /></div>

                        )}
                    />
                ),
            },
        ];
    }


    //Barcodes
    const barcodes = watch('barcodes');

    const [selectAllBarcodes, setSelectAllBarcodes] = useState(false);

    const getBarcodesColumns = (control: any) => {

        return [
            {
                title: (
                    <div style={{ width: '40px', justifyContent: 'center', alignItems: 'center' }}>
                        <FieldBuilder
                            name={'selectedAllBarcodes'}
                            fieldType={FormFieldTypes.CHECKBOX}
                            checked={selectAllBarcodes}
                            disabled={isDisabled}
                            onChange={(e: ChangeEvent<HTMLInputElement>) => {
                                setSelectAllBarcodes(e.target.checked);
                                // Update the values of all checkboxes in the form when "Select All" is clicked
                                const values = getValues();
                                const fields = values.barcodes;
                                fields &&
                                    fields.forEach((field, index) => {
                                        setValue(`barcodes.${index}.selected`, e.target.checked);
                                    });
                            }}
                        />
                    </div>

                ),
                dataIndex: 'selected',
                key: 'selected',
                width: '40px',
                render: (text, record, index) => (
                    <Controller
                        name={`barcodes.${index}.selected`}
                        control={control}
                        render={({ field }) => (
                            <div style={{ width: '40px', justifyContent: 'center', alignItems: 'center' }}>
                                <FieldBuilder
                                    name={'barcodes.${index}.selected'}
                                    fieldType={FormFieldTypes.CHECKBOX}
                                    {...field}
                                    disabled={isDisabled}
                                />
                            </div>
                        )}
                    />
                ),
            },
            {
                title: 'Barcode',
                dataIndex: 'barcode',
                width: '100%',
                key: 'barcode',
                render: (text, record, index) => (
                    <Controller
                        name={`barcodes[${index}].barcode`}
                        control={control}
                        render={({ field }) => (
                            <div style={{}}>
                                <FieldBuilder
                                    name={`barcodes.${index}.barcode`}
                                    fieldType={FormFieldTypes.TEXT}
                                    {...field}
                                    disabled={isDisabled}
                                /></div>
                        )}
                    />
                ),
            },
            {
                title: '',
                key: 'action',
                minWidth: 50,
                render: (text, record, index) => (
                    <button disabled={isDisabled} className='action-btn' onClick={() => removeBarcode(index)}>
                        <Icon name='waste-bin' />
                    </button>
                ),
            },
        ];
    }

    const removeBarcodes = () => {
        const newBarcodesArr = barcodes.filter(item => !item.selected);
        setValue('barcodes', newBarcodesArr);
        setSelectAllBarcodes(false);
    }

    //Aliases
    const aliases = watch('aliases');
    const [selectAllAliases, setSelectAllAliases] = useState(false);

    const getAliasesColumns = (control: any) => {
        return [
            {
                title: (
                    <div style={{ width: '40px', justifyContent: 'center', alignItems: 'center' }}>
                        <FieldBuilder
                            name={'selectedAllAliases'}
                            fieldType={FormFieldTypes.CHECKBOX}
                            checked={selectAllAliases}
                            disabled={isDisabled}
                            onChange={(e: ChangeEvent<HTMLInputElement>) => {
                                setSelectAllAliases(e.target.checked);
                                // Update the values of all checkboxes in the form when "Select All" is clicked
                                const values = getValues();
                                const fields = values.aliases;
                                fields &&
                                    fields.forEach((field, index) => {
                                        setValue(`aliases.${index}.selected`, e.target.checked);
                                    });
                            }}
                        />
                    </div>

                ),
                dataIndex: 'selected',
                width: '40px',
                key: 'selected',
                render: (text, record, index) => (
                    <Controller
                        name={`aliases.${index}.selected`}
                        control={control}
                        render={({ field }) => (
                            <div style={{ width: '40px', justifyContent: 'center', alignItems: 'center' }}>
                                <FieldBuilder
                                    name={'aliases.${index}.selected'}
                                    fieldType={FormFieldTypes.CHECKBOX}
                                    {...field}
                                    disabled={isDisabled}
                                />
                            </div>
                        )}
                    />
                ),
            },
            {
                title: 'Alias',
                dataIndex: 'alias',
                width: '100%',
                key: 'alias',
                render: (text, record, index) => (
                    <Controller
                        name={`aliases[${index}].alias`}
                        control={control}
                        render={({ field }) => (
                            <div style={{}}>
                                <FieldBuilder
                                    name={`aliases.${index}.alias`}
                                    fieldType={FormFieldTypes.TEXT}
                                    {...field}
                                    disabled={isDisabled}
                                    onlyAllowedSymbols={false}
                                /></div>
                        )}
                    />
                ),
            },
            {
                title: '',
                key: 'action',
                minWidth: 50,
                render: (text, record, index) => (
                    <button disabled={isDisabled} className='action-btn' onClick={() => removeAlias(index)}>
                        <Icon name='waste-bin' />
                    </button>
                ),
            },
        ];
    }

    const removeAliases = () => {
        setValue('aliases', aliases.filter(item => !item.selected));
        setSelectAllAliases(false);
    }

    //Bundles
    const bundleKit = watch('bundleKit');
    const [selectAllBundles, setSelectAllBundles] = useState(false);

    const getBundlesColumns = (control: any) => {
        return [
            {
                title: (
                    <div style={{ width: '40px', justifyContent: 'center', alignItems: 'center' }}>
                        <FieldBuilder
                            name={'selectedAllBundles'}
                            fieldType={FormFieldTypes.CHECKBOX}
                            checked={selectAllBundles}
                            disabled={isDisabled}
                            onChange={(e: ChangeEvent<HTMLInputElement>) => {
                                setSelectAllBundles(e.target.checked);
                                // Update the values of all checkboxes in the form when "Select All" is clicked
                                const values = getValues();
                                const fields = values.bundleKit;
                                fields &&
                                    fields.forEach((field, index) => {
                                        setValue(`bundleKit.${index}.selected`, e.target.checked);
                                    });
                            }}
                        />
                    </div>

                ),
                dataIndex: 'selected',
                width: '40px',
                key: 'selected',
                render: (text, record, index) => (
                    <Controller
                        name={`bundleKit.${index}.selected`}
                        control={control}
                        render={({ field }) => (
                            <div style={{ width: '40px', justifyContent: 'center', alignItems: 'center' }}>
                                <FieldBuilder
                                    name={'bundleKit.${index}.selected'}
                                    fieldType={FormFieldTypes.CHECKBOX}
                                    {...field}
                                    disabled={isDisabled}
                                />
                            </div>
                        )}
                    />
                ),
            },
            {
                title: 'Product *',
                dataIndex: 'uuid',
                width: '100%',
                key: 'uuid',
                render: (text, record, index) => (
                    <Controller
                        name={`bundleKit[${index}].uuid`}
                        control={control}
                        render={({ field, fieldState: { error } }) => (
                            <div style={{}}>
                                <FieldBuilder
                                    name={`bundleKit.${index}.uuid`}
                                    fieldType={FormFieldTypes.SELECT}
                                    {...field}
                                    errorMessage={error?.message}
                                    errors={errors}
                                    isRequired={true}
                                    disabled={isDisabled}
                                    options={analogueOptions}
                                    isSearchable={true}
                                /></div>
                        )}
                        rules={{ required: 'filed is required' }}
                    />
                ),
            },
            {
                title: 'Quantity *',
                dataIndex: 'quantity',
                key: 'quantity',
                minWidth: 80,
                render: (text, record, index) => (
                    <Controller
                        name={`bundleKit[${index}].quantity`}
                        control={control}
                        render={({ field, fieldState: { error } }) => (
                            <div style={{ maxWidth: '80px' }}>
                                <FieldBuilder
                                    name={`bundleKit.${index}.quantity`}
                                    fieldType={FormFieldTypes.NUMBER}
                                    {...field}
                                    disabled={isDisabled}
                                    errorMessage={error?.message}
                                    errors={errors}
                                    isRequired={true}
                                /></div>
                        )}
                        rules={{ required: 'filed is required' }}
                    />
                ),
            },
            {
                title: '',
                key: 'action',
                minWidth: 50,
                render: (text, record, index) => (
                    <button disabled={isDisabled} className='action-btn' onClick={() => removeBundle(index)}>
                        <Icon name='waste-bin' />
                    </button>
                ),
            },
        ];
    }

    const removeBundles = () => {
        setValue('bundleKit', bundleKit.filter(item => !item.selected));
        setSelectAllBundles(false);
    }


    //Analogues
    const analogues = watch('analogues');
    const [selectAllAnalogues, setSelectAllAnalogues] = useState(false);

    const getAnaloguesColumns = (control: any) => {
        return [
            {
                title: (
                    <div style={{ width: '40px', justifyContent: 'center', alignItems: 'center' }}>
                        <FieldBuilder
                            name={'selectedAllAnalogues'}
                            fieldType={FormFieldTypes.CHECKBOX}
                            checked={selectAllAnalogues}
                            disabled={isDisabled}
                            onChange={(e: ChangeEvent<HTMLInputElement>) => {
                                setSelectAllAnalogues(e.target.checked);
                                // Update the values of all checkboxes in the form when "Select All" is clicked
                                const values = getValues();
                                const fields = values.analogues;
                                fields &&
                                    fields.forEach((field, index) => {
                                        setValue(`analogues.${index}.selected`, e.target.checked);
                                    });
                            }}
                        />
                    </div>

                ),
                dataIndex: 'selected',
                width: '40px',
                key: 'selected',
                render: (text, record, index) => (
                    <Controller
                        name={`analogues.${index}.selected`}
                        control={control}
                        render={({ field }) => (
                            <div style={{ width: '40px', justifyContent: 'center', alignItems: 'center' }}>
                                <FieldBuilder
                                    name={'analogues.${index}.selected'}
                                    fieldType={FormFieldTypes.CHECKBOX}
                                    {...field}
                                    disabled={isDisabled}
                                />
                            </div>
                        )}
                    />
                ),
            },
            {
                title: 'Analogue',
                dataIndex: 'analogue',
                width: '100%',
                key: 'analogue',
                render: (text, record, index) => (
                    <Controller
                        name={`analogues[${index}].analogue`}
                        control={control}
                        render={({ field }) => (
                            <div style={{}}>
                                <FieldBuilder
                                    name={`analogues.${index}.analogue`}
                                    fieldType={FormFieldTypes.SELECT}
                                    {...field}
                                    disabled={isDisabled}
                                    options={analogueOptions}
                                    isSearchable={true}
                                    isClearable={true}
                                /></div>
                        )}
                    />
                ),
            },
            {
                title: '',
                key: 'action',
                minWidth: 50,
                render: (text, record, index) => (
                    <button disabled={isDisabled} className='action-btn' onClick={() => removeAnalogue(index)}>
                        <Icon name='waste-bin' />
                    </button>
                ),
            },
        ];
    }

    const removeAnalogues = () => {
        setValue('analogues', analogues.filter(item => !item.selected));
        setSelectAllAnalogues(false);
    }

    //certificates
    const productType = watch('productType');
    const certificate = watch('certificate');
    const [needCertificate, setNeedCertificate] = useState(false);
    useEffect(() => {
        const needCertCurrent = productType && productParams.productsType.find(item => item.id === productType)?.certificate || false
        setNeedCertificate(needCertCurrent)
        if (!needCertCurrent) setValue('certificate', false);
    }, [productData, productType, certificate, productParams]);

    const originalWarehouseExtraPackingMaterial = useMemo(
        () =>
            productData
                ? productData.warehouseExtraPackingMaterial || []
                : productParams.warehouseExtraPackingMaterial || [],
        [productData, productParams.warehouseExtraPackingMaterial]
    );

    const [selectedFiles, setSelectedFiles] = useState<AttachedFilesType[]>(productData?.attachedFiles || []);
    const [registrationDocuments, setRegistrationDocuments] = useState<RegistrationDocumentType[]>(
        productData?.registrationDocuments || []
    );
    const [warehouseExtraPackingMaterial, setWarehouseExtraPackingMaterial] = useState<WarehouseExtraPackingMaterialType[]>(
        originalWarehouseExtraPackingMaterial
    );

    useEffect(() => {
        if (productData) {
            setSelectedFiles(productData.attachedFiles || []);
            setRegistrationDocuments(productData.registrationDocuments || []);
        }
        setWarehouseExtraPackingMaterial(originalWarehouseExtraPackingMaterial);
    }, [productData, originalWarehouseExtraPackingMaterial]);

    const handleExtraPackingChange = useCallback((rowIndex: number, packingId: string) => {
        setWarehouseExtraPackingMaterial((prevState) =>
            prevState.map((item, idx) =>
                idx === rowIndex ? { ...item, packing: packingId } : item
            )
        );
    }, []);

    const hasExtraPackingChanges = useMemo(
        () =>
            hasExtraPackingMaterialsChanges(
                originalWarehouseExtraPackingMaterial,
                warehouseExtraPackingMaterial
            ),
        [originalWarehouseExtraPackingMaterial, warehouseExtraPackingMaterial]
    );

    const isRegistrationFile = useCallback(
        (file: AttachedFilesType) => {
            const pft = (file.productFileType || '') as string;
            return (
                pft === PRODUCT_FILE_TYPES.CPNP ||
                pft === PRODUCT_FILE_TYPES['Proof of notification'] ||
                pft.toLowerCase() === 'cpnp' ||
                pft.toLowerCase() === 'proof of notification' ||
                registrationDocuments.some(
                    (doc) =>
                        (doc.name && file.name && doc.name.trim() === file.name.trim()) ||
                        (doc.id && file.id && doc.id === file.id)
                )
            );
        },
        [registrationDocuments]
    );

    // Determine if the CPNP / Proof-of-Notification block should be shown
    // based on the selected category group (parentDescription).
    const productTypeGroupWatch = watch('productTypeGroup');
    const cpnpMode: 'cosmetics' | 'nutra' | null = useMemo(() => {
        const group = selectedGroup || productTypeGroupWatch;
        if (group) {
            const lower = group.trim().toLowerCase();
            if (lower === 'cosmetics') return 'cosmetics';
            if (lower.includes('nutra') || lower.includes('supplement')) return 'nutra';
            return null;
        }
        if (registrationDocuments.length > 0) {
            const firstType = (registrationDocuments[0].type || '').toLowerCase();
            if (firstType.includes('cpnp')) return 'cosmetics';
            if (firstType.includes('proof')) return 'nutra';
        }
        return null;
    }, [selectedGroup, productTypeGroupWatch, registrationDocuments]);

    /////////////////////////
    const prepareProductDataForSending = (data) => {
        const preparedAttachedFiles = selectedFiles.map((file) => {
            if (!file.id || (file.isNew && isRegistrationFile(file))) {
                const { id, ...rest } = file;
                return rest;
            }
            return file;
        });

        const preparedRegistrationDocuments = registrationDocuments.map((doc) => {
            if (!doc.id) {
                const { id, ...rest } = doc;
                return rest;
            }
            return doc;
        });

        return {
            ...data,
            aliases: data.aliases.map(item => item.alias).filter(item => item !== ""),
            barcodes: data.barcodes.map(item => item.barcode).filter(item => item !== ""),
            analogues: data.analogues.map(item => item.analogue).filter(item => item !== ""),
            attachedFiles: preparedAttachedFiles,
            registrationDocuments: preparedRegistrationDocuments,
            warehouseExtraPackingMaterial: mergeExtraPackingMaterialsChanges(
                originalWarehouseExtraPackingMaterial,
                warehouseExtraPackingMaterial
            ),
        }
    }

    const handleSaveExtraPackingMaterials = async () => {
        if (!productData?.uuid) return;

        const mergedWarehouseExtraPackingMaterial = mergeExtraPackingMaterialsChanges(
            originalWarehouseExtraPackingMaterial,
            warehouseExtraPackingMaterial
        );

        setIsLoading(true);
        try {
            const requestData = {
                token,
                alias,
                uuid: productData.uuid,
                warehouseExtraPackingMaterial: mergedWarehouseExtraPackingMaterial,
            };

            const payload = superUser && ui ? { ...requestData, ui } : requestData;

            try {
                sendUserBrowserInfo({
                    ...getBrowserInfo(UPDATE_PRODUCT_EXTRA_PACKING_ENDPOINT.replace(/^\//, '')),
                    body: payload,
                });
            } catch { }

            const res = await updateProductExtraPackingMaterial(payload);

            if (res && 'status' in res && res?.status === 200) {
                setModalStatusInfo({
                    statusModalType: STATUS_MODAL_TYPES.SUCCESS,
                    title: 'Success',
                    subtitle: 'Extra packing materials are successfully saved!',
                    onClose: () => setShowStatusModal(false),
                });
                setShowStatusModal(true);
                refetchDoc();
            } else if (res && 'response' in res) {
                const errResponse = res.response;

                if (errResponse && 'data' in errResponse && 'errorMessage' in errResponse.data) {
                    const errorMessages = errResponse?.data.errorMessage;

                    setModalStatusInfo({
                        statusModalType: STATUS_MODAL_TYPES.ERROR,
                        title: 'Error',
                        subtitle: `Please, fix these errors!`,
                        text: errorMessages,
                        onClose: closeErrorModal,
                    });
                    setShowStatusModal(true);
                }
            }
        } catch (error) {
            console.error('Error saving extra packing materials:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleRegistrationFilesChange = (files: AttachedFilesType[], productFileType: PRODUCT_FILE_TYPES) => {
        setSelectedFiles((prevState) => {
            const filteredState = prevState.filter((file) => !isRegistrationFile(file));
            return [...filteredState, ...files.map((file) => ({ productFileType, ...file }))];
        });
    };

    const handleFilesChange = (files: AttachedFilesType[], productFileType: PRODUCT_FILE_TYPES, isImage = false) => {
        setSelectedFiles(prevState => {
            // Remove existing files of the same type
            const filteredState = prevState.filter(file => {
                if (isImage) {
                    return file.type !== 'image' || isRegistrationFile(file);
                }
                if (productFileType === PRODUCT_FILE_TYPES.other) {
                    return (
                        file.type === 'image' ||
                        file.productFileType === PRODUCT_FILE_TYPES.certificate ||
                        file.productFileType === PRODUCT_FILE_TYPES.purchaseInvoice ||
                        isRegistrationFile(file)
                    );
                }
                return file.productFileType !== productFileType;
            });
            return [...filteredState, ...files.map(file => ({ productFileType, ...file }))];
        });
    };

    const handleFileMovedToBlock = (fileId: string, targetBlock: 'certificate' | 'purchaseInvoice' | 'image' | 'other') => {
        setSelectedFiles(prevState => prevState.map(file => {
            if (file.id === fileId) {
                switch (targetBlock) {
                    case 'certificate':
                        return {
                            ...file,
                            productFileType: PRODUCT_FILE_TYPES.certificate,
                            type: file.type === 'image' ? 'moved-image' : file.type
                        };
                    case 'purchaseInvoice':
                        return {
                            ...file,
                            productFileType: PRODUCT_FILE_TYPES.purchaseInvoice,
                            type: file.type === 'image' ? 'moved-image' : file.type
                        };
                    case 'image':
                        return {
                            ...file,
                            productFileType: PRODUCT_FILE_TYPES.other,
                            type: 'image'
                        };
                    case 'other':
                        return {
                            ...file,
                            productFileType: PRODUCT_FILE_TYPES.other,
                            type: file.type === 'image' ? 'moved-image' : file.type
                        };
                }
            }
            return file;
        }));
    };

    //notifications
    let productNotifications: NotificationType[] = [];
    if (productData && productData.uuid && notifications && notifications.length) {
        productNotifications = notifications.filter(item => item.objectUuid === productData.uuid && item.status !== NOTIFICATION_STATUSES.READ)
    }

    const tabTitleArray = TabTitles(!!productData?.uuid, !!(productData?.tickets && productData.tickets.length), forbiddenTabs);
    const { tabTitles, updateTabTitles, clearTabTitles, resetTabTables } = useTabsState(tabTitleArray, TabFields);

    useEffect(() => {
        resetTabTables(tabTitleArray);
    }, [productData]);


    const onSubmitForm = async (data: SingleProductFormType) => {
        const curAction = productData ? AccessActions.EditObject : AccessActions.CreateObject;
        if (!isActionIsAccessible(AccessObjectTypes["Products/ProductsList"], curAction)) {
            try {
                sendUserBrowserInfo({ ...getBrowserInfo('CreateUpdateProduct', AccessObjectTypes["Products/ProductsList"], curAction), body: { uuid: data?.uuid || '' } });
            } catch { }

            return null;
        }


        clearTabTitles();

        setIsLoading(true);

        data.status = sendStatus;

        // return null;

        if (data.additionalService) {
            const pieces = getPieces(data.unitOfMeasures);
            if (pieces.length > 0 && pieces[0].coefficient !== 1) {
                pieces[0].coefficient = 1;
            }
        }

        try {
            const requestData = {
                token,
                alias,
                productData: prepareProductDataForSending(data)
            };

            try {
                sendUserBrowserInfo({ ...getBrowserInfo('CreateUpdateProduct'), body: superUser && ui ? { ...requestData, ui } : requestData })
            } catch { }

            const res = await sendProductInfo(superUser && ui ? { ...requestData, ui } : requestData);

            if (res && "status" in res && res?.status === 200) {
                //success
                setModalStatusInfo({ statusModalType: STATUS_MODAL_TYPES.SUCCESS, title: "Success", subtitle: `Product is successfully ${productData?.uuid ? 'edited' : 'created'}!`, onClose: closeSuccessModal })
                setShowStatusModal(true);
            } else if (res && 'response' in res) {
                const errResponse = res.response;

                if (errResponse && 'data' in errResponse && 'errorMessage' in errResponse.data) {
                    const errorMessages = errResponse?.data.errorMessage;

                    setModalStatusInfo({ statusModalType: STATUS_MODAL_TYPES.ERROR, title: "Error", subtitle: `Please, fix these errors!`, text: errorMessages, onClose: closeErrorModal })
                    setShowStatusModal(true);
                }
            }

        } catch (error) {
            console.error("Error fetching data:", error);
        } finally {
            setIsLoading(false);
        }
    }

    const onError = (props: any) => {
        const curAction = productData ? AccessActions.EditObject : AccessActions.CreateObject;
        if (!isActionIsAccessible(AccessObjectTypes["Products/ProductsList"], curAction)) {
            try {
                sendUserBrowserInfo({ ...getBrowserInfo('CreateUpdateProduct', AccessObjectTypes["Products/ProductsList"], curAction), body: { uuid: productData?.uuid || '' } });
            } catch { }

            return null;
        }

        let fieldNames = Object.keys(props);

        if (sendStatus === SendStatusType.DRAFT) {
            clearErrors();
            clearTabTitles();

            if (needSeller() && props.seller) {
                setError('seller', {
                    type: 'manual',
                    message: 'Seller is required!',
                });

                toast.warn(`Seller is required for draft orders!`, {
                    position: "top-right",
                    autoClose: 3000,
                });

                updateTabTitles(['seller']);

            } else {
                const formData = getValues();
                return onSubmitForm(formData as SingleProductFormType);
            }
        } else {
            if (fieldNames.length > 0) {
                toast.warn(`Validation error. Fields: ${fieldNames.join(', ')}`, {
                    position: "top-right",
                    autoClose: 3000,
                });
            }

            updateTabTitles(fieldNames);
        }
    };

    const generalFields = useMemo(() => FormFieldsGeneral({ countries: countryArr, isNew: !productData?.uuid, productTypeOptions:getProductTypeOptions(selectedGroup), handleAdditionalServiceChange, productTypeGroupOptions, onProductTypeGroupChange: (val)=>{setSelectedGroup(val); setValue('productType', ''); console.log('111: ', val)} }), [COUNTRIES, isAdditionalService, needCertificate, selectedGroup])
    const skuFields = useMemo(() => FormFieldsSKU(), []);
    const warehouseFields = useMemo(() => FormFieldsWarehouse({ typeOfStorage: createOptions(productParams.typeOfStorage), salesPackingMaterial: createOptions(productParams.salesPackingMaterial), specialDeliveryOrStorageRequirements: createOptions(productParams.specialDeliveryOrStorageRequirements), isAdditionalService }), [productParams, isAdditionalService])
    const additionalFields = useMemo(() => FormFieldsAdditional1({ whoProvidesPackagingMaterial: createOptions(productParams.whoProvideExtraPacking) }), [])
    const additionalCheckboxes = useMemo(() => FormFieldsAdditional2(), []);


    const handleClickEdit = () => {
        // ()=>setIsDisabled(!(productData.canEdit || !productData?.uuid ))} variant={ButtonVariant.PRIMARY

        if (!isActionIsAccessible(AccessObjectTypes["Products/ProductsList"], AccessActions.EditObject)) {
            try {
                sendUserBrowserInfo({ ...getBrowserInfo('EditProduct', AccessObjectTypes["Products/ProductsList"], AccessActions.EditObject), body: { uuid: productData?.uuid || '' } });
            } catch { }

            return null;
        }
        setIsDisabled(!(productData.canEdit || !productData?.uuid));
    }

    return <div className={styles['product-info']}>
        {isLoading && <Loader />}
        <ToastContainer />
        <form onSubmit={handleSubmit(onSubmitForm, onError)}>
            <Tabs id='tabs-iddd' tabTitles={tabTitles} classNames='inside-modal' notifications={productNotifications}>
                {isTabAllowed('Primary', forbiddenTabs) ? <div className='primary-tab'>
                    <>
                        {needSeller() ? (
                            <div className='form-wrapper--seller card'>
                                <div className='grid-row'>
                                    <Controller
                                        key='seller'
                                        name='seller'
                                        control={control}
                                        render={(
                                            {
                                                field: { ...props },
                                                fieldState: { error }
                                            }) => (
                                            <FieldBuilder
                                                // disabled={!!isDisabled}
                                                {...props}
                                                name='seller'
                                                label='Seller* : '
                                                fieldType={FormFieldTypes.SELECT}
                                                options={(productData?.status !== 'Draft' && !!productData) ? sellersList : sellersListActive}
                                                placeholder={''}
                                                errorMessage={error?.message}
                                                errors={errors}
                                                disabled={isDisabled || (productData?.status !== 'Draft' && !!productData)}
                                                width={WidthType.w50}
                                                classNames={'seller-filter'}
                                                isClearable={false}
                                            />
                                        )}
                                        rules={{ required: "Required field" }}
                                    />
                                </div>
                            </div>
                        ) : null}
                        <CardWithHelpIcon classNames={`card ${styles['product-info--general']}`}>
                            <h3 className={styles['product-info__block-title']}>
                                <Icon name='general' />
                                General
                            </h3>
                            <div className='grid-row'>
                                <FormFieldsBlock control={control} fieldsArray={generalFields} errors={errors} isDisabled={isDisabled} />
                            </div>
                        </CardWithHelpIcon>
                        <CardWithHelpIcon classNames='card product-info--sku'>
                            <h3 className={styles['product-info__block-title']}>
                                <Icon name='sku' />
                                SKU
                            </h3>
                            <div className='grid-row'>
                                <FormFieldsBlock control={control} fieldsArray={skuFields} errors={errors} isDisabled={isDisabled} />
                            </div>
                        </CardWithHelpIcon>
                        {!isAdditionalService ? <CardWithHelpIcon classNames='card product-info--warehouse'>
                            <h3 className={styles['product-info__block-title']}>
                                <Icon name='warehouse' />
                                Warehouse
                            </h3>
                            <div className='grid-row'>
                                <FormFieldsBlock control={control} fieldsArray={warehouseFields} errors={errors} isDisabled={isDisabled} />
                            </div>
                            <ExtraPackingMaterialsTable
                                originalRows={originalWarehouseExtraPackingMaterial}
                                rows={warehouseExtraPackingMaterial}
                                warehouses={productParams.warehouses || []}
                                extraPackingMaterialsOptions={productParams.extraPackingMaterials || []}
                                isProductEditable={!isDisabled}
                                onPackingChange={handleExtraPackingChange}
                            />
                        </CardWithHelpIcon> : null}
                        {!isAdditionalService ? <CardWithHelpIcon classNames='card product-info--additional'>
                            <h3 className={styles['product-info__block-title']}>
                                <Icon name='additional' />
                                Additional
                            </h3>

                            <div className='additional-selects grid-row'>
                                <FormFieldsBlock control={control} fieldsArray={additionalFields} errors={errors} isDisabled={isDisabled} />
                            </div>

                            <div className={`${styles['product-info__checkboxes']} grid-row`}>
                                <FormFieldsBlock control={control} fieldsArray={additionalCheckboxes} errors={errors} isDisabled={isDisabled} />
                            </div>
                        </CardWithHelpIcon> : null}
                    </>
                </div> : null}
                {isTabAllowed('Dimensions', forbiddenTabs) ? <div className="dimensions-tab">
                    <CardWithHelpIcon classNames="card min-height-600 product-info--unitOfMeasures">
                        <h3 className={styles['product-info__block-title']}>
                            <Icon name='dimensions' />
                            Dimensions
                        </h3>
                        <div className={styles['product-info--unitOfMeasures-select']}>
                            <div className='grid-row'>
                                {/*    <div className='width-67 grid-row'>*/}
                                <Controller
                                    name="unitOfMeasure"
                                    control={control}
                                    render={({ field, fieldState: { error } }) => (
                                        <FieldBuilder
                                            fieldType={FormFieldTypes.SELECT}
                                            name='unitOfMeasure'
                                            label='Default unit'
                                            {...field}
                                            options={getOptions() || []}
                                            placeholder="Select Name"
                                            width={WidthType.w33}
                                            errorMessage={error?.message}
                                            errors={errors}
                                            isRequired={true}
                                            hint={ProductDimensionsHints['unitOfMeasure'] || ''}
                                            disabled={isDisabled || isAdditionalService}
                                        />
                                    )}
                                    rules={{ required: 'Field is required' }}
                                />
                            </div>
                        </div>
                        <div className={`${styles['product-info--table']} table-form-fields ${styles['form-table']} form-table ${styles['product-info--dimensions']} has-scroll`} aria-disabled={productIsApproved || isAdditionalService}>
                            <Table
                                columns={getUnitsColumns(control)}
                                dataSource={getValues('unitOfMeasures')?.map((field) => ({ key: field.name, ...field })) || []}
                                pagination={false}
                                rowKey="key"
                            />

                        </div>
                        {productIsApproved || productData && productData.unitOfMeasures.length > 1 ? null : <Controller
                            name="withoutMasterCartonData"
                            control={control}
                            render={({ field, fieldState: { error } }) => (
                                <FieldBuilder
                                    fieldType={FormFieldTypes.TOGGLE}
                                    name='withoutMasterCartonData'
                                    label="Product doesn't have master carton data"
                                    {...field}
                                    width={WidthType.w100}
                                    errorMessage={error?.message}
                                    errors={errors}
                                    isRequired={true}
                                    disabled={isDisabled || isAdditionalService}
                                    onChange={(val: React.ChangeEvent<HTMLInputElement>) => { handleMasterCartonDataChange(val, field.onChange); }}
                                //hint={ProductDimensionsHints['unitOfMeasure'] || ''}
                                />
                            )}
                        //rules={{ required: 'Field is required' }}
                        />}
                    </CardWithHelpIcon>
                </div> : null}
                {isTabAllowed('Barcodes', forbiddenTabs) ? <div className="barcodes-tab">
                    <CardWithHelpIcon classNames="card min-height-600 product-info--barcodes">
                        <h3 className={`${styles['product-info__block-title']} ${styles['title-small']}`}>
                            <Icon name='barcodes' />
                            Barcodes
                        </h3>
                        <div className='product-info--barcodes-btns'>
                            <div className='grid-row'>
                                <div className={`${styles['product-info--table-btns']} ${styles['small-paddings']} width-100`}>
                                    <TutorialHintTooltip hint={CommonHints['addLine'] || ''} forBtn >
                                        <Button classNames='add-barcode-btn' type="button" icon='add-table-row' iconOnTheRight size={ButtonSize.SMALL}
                                            disabled={isDisabled} variant={ButtonVariant.SECONDARY}
                                            onClick={() => appendBarcode({
                                                key: `barcode-${Date.now().toString()}`,
                                                selected: false,
                                                barcode: ''
                                            })}>
                                            Add
                                        </Button>
                                    </TutorialHintTooltip>
                                    <TutorialHintTooltip hint={CommonHints['removeSelected'] || ''} forBtn >
                                        <Button classNames='remove-barcode-btn' type="button" icon='remove-table-row' iconOnTheRight size={ButtonSize.SMALL}
                                            disabled={isDisabled} variant={ButtonVariant.SECONDARY} onClick={removeBarcodes}>
                                            Remove selected
                                        </Button>
                                    </TutorialHintTooltip>

                                </div>
                            </div>
                        </div>
                        <div className={`${styles['product-info--table']} table-form-fields form-table`}>
                            <Table
                                columns={getBarcodesColumns(control)}
                                dataSource={getValues('barcodes')?.map((field) => ({ key: field.barcode, ...field })) || []}
                                pagination={false}
                                rowKey="key"
                            />

                        </div>
                    </CardWithHelpIcon>
                </div> : null}
                {isTabAllowed('Aliases', forbiddenTabs) ? <div className="aliases-tab">
                    <CardWithHelpIcon classNames="card min-height-600 product-info--aliases">
                        <TutorialHintTooltip hint={ProductOtherHints['aliases'] || ''} position='left' >
                            <h3 className={`${styles['product-info__block-title']} ${styles['title-small']}`}>
                                <Icon name='aliases' />
                                Aliases
                            </h3>
                        </TutorialHintTooltip>
                        <div className='product-info--aliases-btns'>
                            <div className='grid-row'>
                                <div className={`${styles['product-info--table-btns']} ${styles['small-paddings']} width-100`}>
                                    <TutorialHintTooltip hint={CommonHints['addLine'] || ''} forBtn >
                                        <Button classNames='add-alias-btn' type="button" icon='add-table-row' iconOnTheRight size={ButtonSize.SMALL} disabled={isDisabled} variant={ButtonVariant.SECONDARY} onClick={() => appendAlias({ key: `alias-${Date.now().toString()}`, selected: false, alias: '' })}>
                                            Add
                                        </Button>
                                    </TutorialHintTooltip>
                                    <TutorialHintTooltip hint={CommonHints['removeSelected'] || ''} forBtn >
                                        <Button classNames='remove-alias-btn' type="button" icon='remove-table-row' iconOnTheRight size={ButtonSize.SMALL} disabled={isDisabled} variant={ButtonVariant.SECONDARY} onClick={removeAliases}>
                                            Remove selected
                                        </Button>
                                    </TutorialHintTooltip>
                                </div>
                            </div>
                        </div>
                        <div className={`${styles['product-info--table']} table-form-fields form-table`}>
                            <Table
                                columns={getAliasesColumns(control)}
                                dataSource={getValues('aliases')?.map((field) => ({ key: field.alias, ...field })) || []}
                                pagination={false}
                                rowKey="key"
                            />

                        </div>
                    </CardWithHelpIcon>
                </div> : null}
                {isTabAllowed('Virtual bundle kit', forbiddenTabs) ? <div className="bundles-tab">
                    <CardWithHelpIcon classNames="card min-height-600 product-info--bundleKit">
                        <TutorialHintTooltip hint={ProductOtherHints['virtualBundleKit'] || ''} position='left' >
                            <h3 className={`${styles['product-info__block-title']} ${styles['title-small']}`}>
                                <Icon name='bundle' />
                                Bundle kit
                            </h3>
                        </TutorialHintTooltip>
                        <div className='product-info--bundles-btns'>
                            <div className='grid-row'>
                                <div className={`${styles['product-info--table-btns']} ${styles['small-paddings']} width-100`}>
                                    <TutorialHintTooltip hint={CommonHints['addLine'] || ''} forBtn >
                                        <Button classNames='add-bundle-btn' type="button" icon='add-table-row' iconOnTheRight size={ButtonSize.SMALL} disabled={isDisabled} variant={ButtonVariant.SECONDARY} onClick={() => appendBundle({ key: `bundle-${Date.now().toString()}`, selected: false, uuid: '', quantity: 0 })}>
                                            Add
                                        </Button>
                                    </TutorialHintTooltip>
                                    <TutorialHintTooltip hint={CommonHints['removeSelected'] || ''} forBtn >
                                        <Button classNames='remove-bundle-btn' type="button" icon='remove-table-row' iconOnTheRight size={ButtonSize.SMALL} disabled={isDisabled} variant={ButtonVariant.SECONDARY} onClick={removeBundles}>
                                            Remove selected
                                        </Button>
                                    </TutorialHintTooltip>
                                </div>
                            </div>
                        </div>
                        <div className={`${styles['product-info--table']} table-form-fields form-table`}>
                            <Table
                                columns={getBundlesColumns(control)}
                                dataSource={getValues('bundleKit')?.map((field) => ({ key: `field.uuid-${Date.now().toString()}`, ...field })) || []}
                                pagination={false}
                                rowKey="key"
                            />

                        </div>
                    </CardWithHelpIcon>
                </div> : null}
                {isTabAllowed('Analogues', forbiddenTabs) ? <div className="analogues-tab">
                    <CardWithHelpIcon classNames="card min-height-600 product-info--analogues">
                        <TutorialHintTooltip hint={ProductOtherHints['analogues'] || ''} position='left' >
                            <h3 className={`${styles['product-info__block-title']} ${styles['title-small']}`}>
                                <Icon name='analogues' />
                                Analogues
                            </h3>
                        </TutorialHintTooltip>
                        <div className='product-info--analogues-btns'>
                            <div className='grid-row'>
                                <div className={`${styles['product-info--table-btns']} ${styles['small-paddings']} width-100`}>
                                    <TutorialHintTooltip hint={CommonHints['addLine'] || ''} forBtn >
                                        <Button classNames='add-analogue-btn' type="button" icon='add-table-row' iconOnTheRight size={ButtonSize.SMALL} disabled={isDisabled} variant={ButtonVariant.SECONDARY} onClick={() => appendAnalogue({ key: `analogues-${Date.now().toString()}`, selected: false, analogue: '' })}>
                                            Add
                                        </Button>
                                    </TutorialHintTooltip>
                                    <TutorialHintTooltip hint={CommonHints['removeSelected'] || ''} forBtn >
                                        <Button classNames='remove-analogue-btn' type="button" icon='remove-table-row' iconOnTheRight size={ButtonSize.SMALL} disabled={isDisabled} variant={ButtonVariant.SECONDARY} onClick={removeAnalogues}>
                                            Remove selected
                                        </Button>
                                    </TutorialHintTooltip>
                                </div>
                            </div>
                        </div>
                        <div className={`${styles['product-info--table']} table-form-fields form-table`}>
                            <Table
                                columns={getAnaloguesColumns(control)}
                                dataSource={getValues('analogues')?.map((field) => ({ key: field.analogue, ...field })) || []}
                                pagination={false}
                                rowKey="key"
                            />
                        </div>
                    </CardWithHelpIcon>
                </div> : null}
                {productData?.statusHistory && isTabAllowed('Status history', forbiddenTabs) ? <div className="status-history-tab">
                    <div className="card min-height-600 product-info--status-history">
                        <h3 className={styles['product-info__block-title']}>
                            <Icon name='history' />
                            Status history
                        </h3>
                        <StatusHistory statusHistory={productData?.statusHistory} />
                    </div>
                </div> : null}
                {productData?.uuid && productData.tickets.length && isTabAllowed('Tickets', forbiddenTabs) ? <div key='tickets-tab' className='tickets-tab'>
                    <div className="card min-height-600 product-info--tickets">
                        <h3 className={styles['product-info__block-title']}>
                            <Icon name='ticket' />
                            Tickets
                        </h3>
                        <DocumentTickets tickets={productData.tickets} />
                    </div>
                </div> : null}
                {isTabAllowed('Files', forbiddenTabs) ? <div className='files-tab'>
                    <CardWithHelpIcon classNames="card min-height-600 product-info--files">
                        <TutorialHintTooltip hint={ProductOtherHints['files'] || ''} position='left' classNames='mb-md' >
                            <h3 className={`${styles['product-info__block-title']} ${styles['title-small']}`}>
                                <Icon name='files' />
                                Files
                            </h3>
                        </TutorialHintTooltip>
                        {/* CPNP / Proof-of-Notification block – shown only for Cosmetics or Nutra/Supplements */}
                        {cpnpMode ? (
                            <CpnpBlock
                                label={cpnpMode === 'cosmetics' ? 'CPNP (Cosmetics)' : 'Proof of Notification'}
                                documentTypeLabel={cpnpMode === 'cosmetics' ? 'CPNP' : 'Proof of Notification'}
                                categoryLabel={cpnpMode === 'cosmetics' ? 'Cosmetics' : 'Nutra/Supplements'}
                                registrationDocuments={registrationDocuments}
                                onRegistrationDocumentsChange={setRegistrationDocuments}
                                files={selectedFiles.filter((file) => isRegistrationFile(file))}
                                onFilesChange={(files) =>
                                    handleRegistrationFilesChange(
                                        files,
                                        cpnpMode === 'cosmetics'
                                            ? PRODUCT_FILE_TYPES.CPNP
                                            : PRODUCT_FILE_TYPES['Proof of notification']
                                    )
                                }
                                readOnly={false}
                                countriesRegistrationDocument={productParams.countriesRegistrationDocument}
                                docUuid={productData?.uuid || ''}
                                showSyncSend={!!isDisabled && !!productData?.uuid}
                                onSyncSuccess={refetchDoc}
                            />
                        ) : null}
                        {/* certificates */}
                        {cpnpMode && selectedFiles.filter((file) => file.productFileType === 'certificate').length || !cpnpMode ? (
                            <div className={`${styles['dropzoneBlock-list-item']} certificate`}>
                                <DropZone
                                    readOnly={!!isDisabled}
                                    files={selectedFiles.filter((file) => file.productFileType === 'certificate')}
                                    onFilesChange={(files) => handleFilesChange(files, PRODUCT_FILE_TYPES.certificate)}
                                    docUuid={productData?.canEdit ? productData?.uuid : ''}
                                    allowOnlyFormats={['pdf']}
                                    hint={'The supported file formats: PDF'}
                                    listType={true}
                                    title={'Certificate'}
                                    onFileMoved={(fileId) => handleFileMovedToBlock(fileId, 'certificate')}
                                    needSendBtn={false}
                                />
                            </div>
                        ) : null}

                        <div className={`dropzoneBlock ${styles['dropzoneBlock-list']}`}>
                            <div className={`${styles['dropzoneBlock-list-item']} purchase-invoice`}>
                                <DropZone
                                    readOnly={!!isDisabled}
                                    files={selectedFiles.filter((file) => file.productFileType === 'purchaseInvoice')}
                                    onFilesChange={(files) => handleFilesChange(files, PRODUCT_FILE_TYPES.purchaseInvoice)}
                                    docUuid={productData?.canEdit ? productData?.uuid : ''}
                                    allowOnlyFormats={['pdf']}
                                    hint={'The supported file formats: PDF'}
                                    listType={true}
                                    title={'Purchase invoice'}
                                    onFileMoved={(fileId) => handleFileMovedToBlock(fileId, 'purchaseInvoice')}
                                    needSendBtn={false}
                                />
                            </div>
                            <div className={`${styles['dropzoneBlock-list-item']} image`}>
                                <DropZone
                                    readOnly={!!isDisabled}
                                    files={selectedFiles.filter((file) => file.type === 'image' && !isRegistrationFile(file))}
                                    onFilesChange={(files) => handleFilesChange(files, PRODUCT_FILE_TYPES.other, true)}
                                    docUuid={productData?.canEdit ? productData?.uuid : ''}
                                    allowOnlyFormats={['png', 'jpg', 'jpeg']}
                                    hint={'The supported file formats: PNG, JPEG'}
                                    listType={true}
                                    title={'Images'}
                                    onFileMoved={(fileId) => handleFileMovedToBlock(fileId, 'image')} // Images conceptually just go as other, mapped logically
                                    needSendBtn={false}
                                />
                            </div>
                            <div className={`${styles['dropzoneBlock-list-item']} other`}>
                                <DropZone
                                    readOnly={!!isDisabled}
                                    files={selectedFiles.filter((file) => file.type !== 'image' && !['certificate', 'purchaseInvoice', 'CPNP', 'Proof of notification'].includes(file.productFileType) && !isRegistrationFile(file))}
                                    onFilesChange={(files) => handleFilesChange(files, PRODUCT_FILE_TYPES.other)}
                                    docUuid={productData?.canEdit ? productData?.uuid : ''}
                                    allowOnlyFormats={['png', 'jpg', 'jpeg', 'pdf']}
                                    hint={'The supported file formats: PNG, JPEG, PDF'}
                                    listType={true}
                                    title={'Other'}
                                    onFileMoved={(fileId) => handleFileMovedToBlock(fileId, 'other')}
                                    needSendBtn={false}
                                />
                            </div>
                        </div>
                        {/*{isDisabled && productData?.uuid && selectedFiles.some(file => file.isNew && !isRegistrationFile(file)) ? (*/}
                        {/*    <div className='dropzone__btns'>*/}
                        {/*        <Button onClick={handleSendDocFiles}>Send files</Button>*/}
                        {/*    </div>*/}
                        {/*) : null}*/}
                    </CardWithHelpIcon>
                </div> : null}
            </Tabs>
            <div className='form-submit-btn'>
                {isDisabled && productData?.uuid && selectedFiles.some(file => file.isNew && !isRegistrationFile(file)) ? (
                    <div className='dropzone__btns'>
                        <Button onClick={handleSendDocFiles}>Send files</Button>
                    </div>
                ) : null}
                {productData && productData.uuid && isTabAllowed('Tickets', forbiddenTabs) ? <Button type='button' variant={ButtonVariant.PRIMARY} icon='add' iconOnTheRight onClick={handleCreateTicket}>Create ticket</Button> : null}
                {isDisabled && productData?.uuid && hasExtraPackingChanges ? <Button type="button" disabled={isLoading} onClick={handleSaveExtraPackingMaterials} variant={ButtonVariant.PRIMARY}>Save</Button> : null}
                {isDisabled && !productIsApproved && <Button type="button" disabled={false} onClick={handleClickEdit} variant={ButtonVariant.PRIMARY}>Edit</Button>}
                {!isDisabled && !productIsApproved && <Button type="submit" disabled={isDisabled || productIsApproved} onClick={() => setSendStatus(SendStatusType.DRAFT)} variant={ButtonVariant.PRIMARY}>Save as draft</Button>}
                {(!isDisabled && !productIsApproved || productIsInDraft) && <Button type="submit" onClick={() => setSendStatus(SendStatusType.PENDING)} variant={ButtonVariant.PRIMARY}>Send to approve</Button>}
                {!isDisabled && productIsApproved && <Button type="submit" disabled={isDisabled} onClick={() => setSendStatus(SendStatusType.APPROVED)} variant={ButtonVariant.PRIMARY}>Send</Button>}
            </div>
        </form>
        {showConfirmModal && <ConfirmModal
            actionText={`Are you sure you want to remove data about master carton? It's data will be cleared and row will be removed.`}
            onOk={handleConfirmToRemoveMasterCarton}
            onCancel={() => setShowConfirmModal(false)}
        />}
        {showConfirmModalAdditionalService && <ConfirmModal
            actionText={`You have a master carton data for this product, which will be cleared. Do you want to mark this product as Additional virtual product and clear master carton data?`}
            onOk={handleConfirmAdditionalService}
            onCancel={handleCancelAdditionalService}
        />}
        {showStatusModal && <ModalStatus {...modalStatusInfo} />}
        {showTicketForm && <SingleDocument type={NOTIFICATION_OBJECT_TYPES.Ticket} subjectType={TICKET_OBJECT_TYPES.Product} subjectUuid={uuid} subject={productData?.name} onClose={() => { setShowTicketForm(false); refetchDoc(); }} seller={needSeller() ? productData.seller : ''} />}

    </div>
}

export default ProductFormComponent;