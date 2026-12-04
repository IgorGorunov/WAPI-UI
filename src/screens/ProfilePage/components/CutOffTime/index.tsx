import React, {memo} from "react";
import styles from "./styles.module.scss";
import WarehouseCutOffBlock from "./WarehouseCutOffBlock";
import {CutOffDataType} from "@/types/profile";


type WarehouseInfoPropsType = {
    cutoffTimes: CutOffDataType[] | null;
    hasError?: boolean;
}
const WarehouseInfo: React.FC<WarehouseInfoPropsType> = ({cutoffTimes, hasError = false}) => {
    const isErrorState = hasError || (cutoffTimes !== null && !Array.isArray(cutoffTimes));
    const safeCutoffTimes = Array.isArray(cutoffTimes)
        ? cutoffTimes.filter((item) => Boolean(item?.warehouse?.name))
        : [];
    const warehouses = Array.from(
        new Set(safeCutoffTimes.map(item => item.warehouse.name).sort((a, b) => a < b ? -1 : 1))
    );

    if (isErrorState) {
        return (
            <div className={styles['cutoff-times']}>
                <p className={styles['cutoff-times__error']}>
                    Sorry, we couldn&apos;t load warehouse schedule data due to a technical issue. Please try again later or contact our IT support for assistance.
                </p>
            </div>
        );
    }

    return (
        <div className={styles['cutoff-times']}>
            {warehouses && warehouses.length ?
                <ul className={styles['cutoff-times__list']}>
                    {warehouses.map((warehouse, index)=> (
                        <li key={warehouse + '_' + index} className={styles['cutoff-times__list-item']}>
                            {/*<div className={`${styles['cutoff-times__warehouse']} card`}>*/}
                            {/*    <p className={styles['cutoff-times__warehouse-title']}>*/}
                            {/*        <span className={`fi fi-${warehouse.country.toLowerCase()} flag-icon ${styles['cutoff-times__warehouse-flag']}`}></span>*/}
                            {/*        <span className={styles['cutoff-times__warehouse-name']}>{warehouse.name}</span>*/}
                            {/*        <span className={`${styles['cutoff-times__warehouse-open-from']}`}>(opens at {warehouse.openFrom})</span>*/}
                            {/*    </p>*/}
                                <WarehouseCutOffBlock warehouseCutoffs={safeCutoffTimes.filter(item => item.warehouse.name === warehouse)} />
                            {/*</div>*/}
                        </li>
                    ))}
                </ul>
                : <p className={styles['no-info']}>There is no available cutoff info.</p>}
        </div>
    );
};

export default memo(WarehouseInfo);
