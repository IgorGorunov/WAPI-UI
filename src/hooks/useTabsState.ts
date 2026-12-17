import { useState, useCallback, useMemo } from 'react';

import {TabFieldType, TabTitleType} from "@/types/tabs";

export const useTabsState = (tabTitleArray: string[], tabFields: TabFieldType[]) => {

    const noErrors = useMemo(() => {
        return tabTitleArray.map((item: string)=>({title: item, hasError: false, hasWarning: false} as TabTitleType));
    }, [tabTitleArray]);

    const [initialState, setInitialState] = useState(noErrors);
    //const initialState = tabTitleArray.map((item: string)=>({title: item, hasError: false} as TabTitleType));

    const [tabTitles, setTabTitles] = useState(initialState);

    const updateTabTitles = useCallback((errorFields: string[], warningFields: string[] = []) => {
        const updatedState = noErrors.map(item => ({...item}));
        errorFields.forEach((errorField) => {
            const field = tabFields.find(field => field.fieldName === errorField);
            if (field && field.tabName) {
                const state = updatedState.find(tab=>tab.title === field.tabName);
                if (state) {
                    state.hasError = true;
                }
            }
        });
        warningFields.forEach((warningField) => {
            const field = tabFields.find(field => field.fieldName === warningField);
            if (field && field.tabName) {
                const state = updatedState.find(tab=>tab.title === field.tabName);
                if (state && !state.hasError) {
                    state.hasWarning = true;
                }
            }
        });

        setTabTitles(updatedState);
    }, [noErrors, tabFields]);

    const clearTabTitles = useCallback(() => {
        setInitialState(noErrors);
        setTabTitles(noErrors)
    }, [noErrors]);

    const resetTabTables = useCallback((newTabTitleArray: string[]) => {
        const newInitState = newTabTitleArray.map((item: string)=>({title: item, hasError: false, hasWarning: false} as TabTitleType));
        setInitialState(newInitState);
        setTabTitles(newInitState);
    }, []);

    return {tabTitles, updateTabTitles, clearTabTitles, resetTabTables};
}
