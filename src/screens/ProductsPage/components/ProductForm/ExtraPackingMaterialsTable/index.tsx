import React, { useMemo } from 'react';
import { Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import FieldBuilder from '@/components/FormBuilder/FieldBuilder';
import { FormFieldTypes, OptionType } from '@/types/forms';
import {
    ProductExtraPackingMaterialType,
    ProductWarehouseType,
    WarehouseExtraPackingMaterialType,
} from '@/types/products';
import styles from './styles.module.scss';

export const isEmptyParamId = (value?: string | null): boolean =>
    !value || !value.trim() || /^0+-0+-0+-0+-0+$/.test(value.trim());

export const normalizeParamId = (value?: string | null): string =>
    isEmptyParamId(value) ? '' : value!.trim();

export const hasExtraPackingMaterialsChanges = (
    originalRows: WarehouseExtraPackingMaterialType[],
    editedRows: WarehouseExtraPackingMaterialType[]
): boolean => {
    if (editedRows.length !== originalRows.length) {
        return true;
    }
    return editedRows.some((row, index) => {
        const orig = originalRows[index];
        return normalizeParamId(row?.packing) !== normalizeParamId(orig?.packing);
    });
};

export const mergeExtraPackingMaterialsChanges = (
    originalRows: WarehouseExtraPackingMaterialType[],
    editedRows: WarehouseExtraPackingMaterialType[]
): WarehouseExtraPackingMaterialType[] =>
    originalRows.map((origRow, index) => {
        const editedRow = editedRows[index];
        if (
            editedRow &&
            normalizeParamId(editedRow.packing) !== normalizeParamId(origRow.packing)
        ) {
            return {
                warehouse: origRow.warehouse,
                recommendedPacking: origRow.recommendedPacking,
                packing: editedRow.packing,
            };
        }
        return origRow;
    });

type ExtraPackingRow = WarehouseExtraPackingMaterialType & {
    key: string;
    rowIndex: number;
};

type ExtraPackingMaterialsTableProps = {
    originalRows: WarehouseExtraPackingMaterialType[];
    rows: WarehouseExtraPackingMaterialType[];
    warehouses: ProductWarehouseType[];
    extraPackingMaterialsOptions: ProductExtraPackingMaterialType[];
    isProductEditable: boolean;
    onPackingChange: (index: number, value: string) => void;
};

const ExtraPackingMaterialsTable: React.FC<ExtraPackingMaterialsTableProps> = ({
    originalRows,
    rows,
    warehouses,
    extraPackingMaterialsOptions,
    isProductEditable,
    onPackingChange,
}) => {
    const warehousesMap = useMemo(() => {
        const map = new Map<string, string>();
        (warehouses || []).forEach((item) => {
            if (item?.id) {
                map.set(item.id, item.name);
            }
        });
        return map;
    }, [warehouses]);

    const materialsMap = useMemo(() => {
        const map = new Map<string, string>();
        (extraPackingMaterialsOptions || []).forEach((item) => {
            if (item?.id) {
                map.set(item.id, item.name);
            }
        });
        return map;
    }, [extraPackingMaterialsOptions]);

    const packingSelectOptions: OptionType[] = useMemo(
        () =>
            (extraPackingMaterialsOptions || []).map((item) => ({
                value: item.id,
                label: item.name,
            })),
        [extraPackingMaterialsOptions]
    );

    const dataSource: ExtraPackingRow[] = useMemo(
        () =>
            rows.map((row, index) => ({
                ...row,
                key: `${row.warehouse || 'warehouse'}_${index}`,
                rowIndex: index,
            })),
        [rows]
    );

    const columns: ColumnsType<ExtraPackingRow> = useMemo(
        () => [
            {
                title: 'Warehouse',
                dataIndex: 'warehouse',
                key: 'warehouse',
                width: '30%',
                render: (warehouseId: string) => {
                    if (isEmptyParamId(warehouseId)) return '-';
                    return warehousesMap.get(warehouseId) || warehouseId;
                },
            },
            {
                title: 'Recommended packing',
                dataIndex: 'recommendedPacking',
                key: 'recommendedPacking',
                width: '35%',
                render: (recommendedId: string) => {
                    if (isEmptyParamId(recommendedId)) return '-';
                    return materialsMap.get(recommendedId) || recommendedId;
                },
            },
            {
                title: 'Packing',
                dataIndex: 'packing',
                key: 'packing',
                width: '35%',
                render: (packingId: string, record: ExtraPackingRow) => {
                    const originalPacking = originalRows[record.rowIndex]?.packing;
                    const isOriginallyEmpty = isEmptyParamId(originalPacking);
                    const isCellDisabled = !isProductEditable && !isOriginallyEmpty;
                    const currentVal = normalizeParamId(packingId);

                    const rowOptions =
                        currentVal && !materialsMap.has(currentVal)
                            ? [...packingSelectOptions, { value: currentVal, label: currentVal }]
                            : packingSelectOptions;

                    return (
                        <div className={styles['extra-packing__select']}>
                            <FieldBuilder
                                name={`warehouseExtraPackingMaterial.${record.rowIndex}.packing`}
                                fieldType={FormFieldTypes.SELECT}
                                value={currentVal}
                                options={rowOptions}
                                placeholder=""
                                disabled={isCellDisabled}
                                isSearchable={true}
                                isClearable={true}
                                onChange={(newValue: string) => {
                                    onPackingChange(record.rowIndex, newValue || '');
                                }}
                            />
                        </div>
                    );
                },
            },
        ],
        [
            warehousesMap,
            materialsMap,
            originalRows,
            isProductEditable,
            packingSelectOptions,
            onPackingChange,
        ]
    );

    if (!rows.length) {
        return null;
    }

    return (
        <div className={styles['extra-packing']}>
            <h4 className={styles['extra-packing__title']}>Extra packing materials by warehouses</h4>
            <div className={`${styles['extra-packing__table']} table-form-fields form-table`}>
                <Table<ExtraPackingRow>
                    columns={columns}
                    dataSource={dataSource}
                    pagination={false}
                    rowKey="key"
                />
            </div>
        </div>
    );
};

export default ExtraPackingMaterialsTable;
