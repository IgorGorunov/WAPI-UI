import { ValidateOrderResponseType, ValidationErrorItemType } from "@/types/orders";
import { TabFields } from "./OrderFormTabs";

export const orderFieldLabels = {
    'MX': {
        state_region: 'State/region (Estado)',
        county_district: 'District (Municipio)',
        city_subdivision: 'City subdivision (Colonia)',
        street: 'Street (Calle)',
        street_number: 'House number (Numero exterior)',
        house_number: 'House number (Numero exterior)',
        building: 'Building (Edificio)',
        unit: 'Unit (Departamento)',
        details: 'Details (Referencias)',
        receiverAddress: 'Address',
    },
    default: {
        state_region: 'State/region',
        county_district: 'District',
        city_subdivision: 'City subdivision',
        street: 'Street',
        street_number: 'House number',
        house_number: 'House number',
        building: 'Building',
        unit: 'Unit',
        details: 'Details',
        receiverAddress: 'Full address (incl. street & building)',
    }
};

export const getOrderFieldLabel = (country: string, field: keyof typeof orderFieldLabels.default) => {
    const labels = orderFieldLabels[country as keyof typeof orderFieldLabels] || orderFieldLabels.default;
    return labels[field] || orderFieldLabels.default[field];
};

const requiredFields: Record<string, string[]> = {
    'MX': ['street', 'house_number', 'state_region'],
    'BGWH4': ['street', 'house_number'],

}

export const isFieldRequired = (country: string, warehouse: string, field: string) => {
    return (requiredFields[country] || []).includes(field) || (requiredFields[warehouse] || []).includes(field) || false;
};

const KNOWN_FORM_FIELD_MAP: Record<string, string> = TabFields.reduce<Record<string, string>>((acc, item) => {
    acc[item.fieldName.toLowerCase()] = item.fieldName;
    return acc;
}, {});

const VALIDATION_FIELD_ALIASES: Record<string, string> = {
    orderid: 'clientOrderID',
    zipcode: 'receiverZip',
    zip: 'receiverZip',
    postalcode: 'receiverZip',
    postcode: 'receiverZip',
    country: 'receiverCountry',
    city: 'receiverCity',
    county: 'receiverCounty',
    address: 'receiverAddress',
    phone: 'receiverPhone',
    phonenumber: 'receiverPhone',
    email: 'receiverEMail',
    receiveremail: 'receiverEMail',
    fullname: 'receiverFullName',
    receivername: 'receiverFullName',
    comment: 'receiverComment',
    pickupid: 'receiverPickUpID',
    pickupcity: 'receiverPickUpCity',
    pickupname: 'receiverPickUpName',
    pickupaddress: 'receiverPickUpAddress',
    street: 'addressFull.street',
    house_number: 'addressFull.house_number',
    housenumber: 'addressFull.house_number',
    street_number: 'addressFull.house_number',
    streetnumber: 'addressFull.house_number',
    building: 'addressFull.building',
    unit: 'addressFull.unit',
    state_region: 'addressFull.state_region',
    stateregion: 'addressFull.state_region',
    county_district: 'addressFull.county_district',
    countydistrict: 'addressFull.county_district',
    city_subdivision: 'addressFull.city_subdivision',
    citysubdivision: 'addressFull.city_subdivision',
};

const PICKUP_FIELDS = new Set([
    'receiverPickUpID',
    'receiverPickUpCity',
    'receiverPickUpName',
    'receiverPickUpAddress',
]);

export const resolveValidationFieldName = (
    rawField?: string,
    options?: { isMexico?: boolean }
): string | null => {
    if (!rawField) return null;
    const trimmed = rawField.trim();
    if (!trimmed || trimmed === '$') return null;

    // Normalize bracket notation like products[0].quantity -> products.0.quantity
    const normalizedPath = trimmed.replace(/\[(\d+)\]/g, '.$1');
    if (/^products\.\d+\.[a-zA-Z0-9_]+$/i.test(normalizedPath)) {
        const [, index, subField] = normalizedPath.split('.');
        return `products.${index}.${subField.charAt(0).toLowerCase()}${subField.slice(1)}`;
    }

    const lower = normalizedPath.toLowerCase();
    let resolved = KNOWN_FORM_FIELD_MAP[lower] || VALIDATION_FIELD_ALIASES[lower] || null;

    if (options?.isMexico && resolved === 'receiverCounty') {
        resolved = 'addressFull.state_region';
    } else if (!options?.isMexico && resolved === 'addressFull.state_region') {
        resolved = 'receiverCounty';
    }

    return resolved;
};

export type ValidationSeverity = 'error' | 'warning';

export type ParsedFieldValidationError = {
    message: string;
    severity: ValidationSeverity;
};

export type ParsedGeneralValidationError = {
    message: string;
    severity: ValidationSeverity;
};

export type ParsedOrderValidationErrors = {
    fieldErrors: Record<string, ParsedFieldValidationError>;
    generalErrors: ParsedGeneralValidationError[];
    errorTabFields: string[];
    warningTabFields: string[];
    hasErrors: boolean;
};

export const parseValidateOrderErrors = (
    responseData?: ValidateOrderResponseType | null,
    options?: { isMexico?: boolean; isSelfCollect?: boolean }
): ParsedOrderValidationErrors => {
    const fieldErrorMap: Record<string, { messages: string[]; severity: ValidationSeverity }> = {};
    const generalErrors: ParsedGeneralValidationError[] = [];

    if (!responseData || typeof responseData !== 'object') {
        return {
            fieldErrors: {},
            generalErrors: [],
            errorTabFields: [],
            warningTabFields: [],
            hasErrors: false,
        };
    }

    const addGeneralError = (msg: string, severity: ValidationSeverity) => {
        const existing = generalErrors.find(
            item => item.message.toLowerCase() === msg.toLowerCase()
        );
        if (existing) {
            if (severity === 'error') {
                existing.severity = 'error';
            }
            return;
        }
        generalErrors.push({ message: msg, severity });
    };

    const addFieldError = (fieldName: string, msg: string, severity: ValidationSeverity) => {
        if (!fieldErrorMap[fieldName]) {
            fieldErrorMap[fieldName] = { messages: [], severity };
        }
        if (severity === 'error') {
            fieldErrorMap[fieldName].severity = 'error';
        }
        if (!fieldErrorMap[fieldName].messages.some(existing => existing.toLowerCase() === msg.toLowerCase())) {
            fieldErrorMap[fieldName].messages.push(msg);
        }
    };

    // Track fields present in errorsArray so they take precedence over criticalErrorsBeforeCreationOrder
    const errorsArrayFields = new Set<string>();
    if (Array.isArray(responseData.errorsArray)) {
        responseData.errorsArray.forEach((item) => {
            if (!item || typeof item !== 'object') return;
            const errorText = typeof item.error === 'string' ? item.error.trim() : '';
            if (!errorText) return;
            const rawField = typeof item.field === 'string' ? item.field.trim() : '';
            if (!rawField || rawField === '$') return;
            const resolvedField = resolveValidationFieldName(rawField, options);
            if (resolvedField) {
                errorsArrayFields.add(resolvedField);
            }
        });
    }

    const processList = (
        list: ValidationErrorItemType[] | undefined,
        severity: ValidationSeverity,
        skipFields?: Set<string>
    ) => {
        if (!Array.isArray(list)) return;

        list.forEach((item) => {
            if (!item || typeof item !== 'object') return;
            const errorText = typeof item.error === 'string' ? item.error.trim() : '';
            if (!errorText) return;

            const rawField = typeof item.field === 'string' ? item.field.trim() : '';
            if (!rawField || rawField === '$') {
                addGeneralError(errorText, severity);
                return;
            }

            const resolvedField = resolveValidationFieldName(rawField, options);
            if (!resolvedField) {
                addGeneralError(errorText, severity);
                return;
            }

            if (skipFields?.has(resolvedField)) {
                return;
            }

            if (PICKUP_FIELDS.has(resolvedField) && options?.isSelfCollect === false) {
                addGeneralError(errorText, severity);
            }

            addFieldError(resolvedField, errorText, severity);
        });
    };

    processList(responseData.errorsArray, 'error');
    processList(responseData.criticalErrorsBeforeCreationOrder, 'error', errorsArrayFields);
    processList(responseData.aICriticalErrors, 'error');
    processList(responseData.softErrorsInOrder, 'warning');

    const fieldErrors: Record<string, ParsedFieldValidationError> = {};
    const errorTabFieldsSet = new Set<string>();
    const warningTabFieldsSet = new Set<string>();

    Object.entries(fieldErrorMap).forEach(([fieldName, entry]) => {
        fieldErrors[fieldName] = {
            message: entry.messages.join('; '),
            severity: entry.severity,
        };

        const targetSet = entry.severity === 'warning' ? warningTabFieldsSet : errorTabFieldsSet;
        targetSet.add(fieldName);
        if (fieldName.startsWith('products.')) {
            targetSet.add('products');
        }
    });

    const errorTabFields = Array.from(errorTabFieldsSet);
    const warningTabFields = Array.from(warningTabFieldsSet);
    const hasErrors = errorTabFields.length > 0 || warningTabFields.length > 0 || generalErrors.length > 0;

    return {
        fieldErrors,
        generalErrors,
        errorTabFields,
        warningTabFields,
        hasErrors,
    };
};

export const extractTabFieldsFromErrors = (
    formErrors: Record<string, any>,
    prefix = ''
): { errorFields: string[]; warningFields: string[] } => {
    const errorFields: string[] = [];
    const warningFields: string[] = [];

    if (!formErrors || typeof formErrors !== 'object') {
        return { errorFields, warningFields };
    }

    Object.entries(formErrors).forEach(([key, value]) => {
        if (!value || typeof value !== 'object') return;
        const path = prefix ? `${prefix}.${key}` : key;

        if (typeof value.type === 'string' || typeof value.message === 'string') {
            const target = value.type === 'warning' ? warningFields : errorFields;
            target.push(path);
            if (path.startsWith('products.')) {
                target.push('products');
            }
        } else {
            const nested = extractTabFieldsFromErrors(value, path);
            errorFields.push(...nested.errorFields);
            warningFields.push(...nested.warningFields);
        }
    });

    return { errorFields, warningFields };
};
