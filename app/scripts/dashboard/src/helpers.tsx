import {__} from "./globals";

export const render = (value: string | Function) : string => {
    if (typeof value === 'function') {
        let Value = value

        return <Value />
    }
    return value;
}

export const getLabelForComponentType = (componentType: string): string => {
    if (componentType.startsWith('filter')) {
        return __('Filters')
    } else if (componentType.startsWith('condition')) {
        return __('Conditions')
    } else if (componentType.startsWith('offer')) {
        return __('Offers')
    }

    return __('Components')
}