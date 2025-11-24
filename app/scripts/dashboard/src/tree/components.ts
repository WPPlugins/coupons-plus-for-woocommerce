import {ComponentMeta, ComponentType} from "./ComponentsMeta";
import {__, CouponsPlus} from "../globals";
import {cloneDeep} from "lodash";


export type ComponentRuntimeData = {
    type: string,
    options: {
        [key: string]: any
    }
}

export enum ComponentCategory {
    Default = 'default',
    Common = 'common',
    Other = 'other',
    Account = 'account',
    PurchaseHistory = 'purchaseHistory',
    Cart = 'cart',
    Checkout = 'checkout',
    Time = 'time',
    BOGO = 'bogo',
    Pro = 'pro',
}

export const componentCategories: Record<ComponentCategory, { label: string }> = {
    [ComponentCategory.Default]: {
        label: __('Default'),
    },
    [ComponentCategory.Common]: {
        label: __('Common'),
    },
    [ComponentCategory.Other]: {
        label: __('Other'),
    },
    [ComponentCategory.Account]: {
        label: __('User Account'),
    },
    [ComponentCategory.PurchaseHistory]: {
        label: __('Customer Purchase History'),
    },
    [ComponentCategory.Cart]: {
        label: __('Cart'),
    },
    [ComponentCategory.Checkout]: {
        label: __('Checkout'),
    },
    [ComponentCategory.Time]: {
        label: __('Date & Time'),
    },
    [ComponentCategory.BOGO]: {
        label: __('Buy One, Get One (BOGO)'),
    },
    [ComponentCategory.Pro]: {
        label: __('Pro'),
    },
}

export enum ComponentAction {
    Select,
    Specify,
    Add,
    Exclude,
}

export type ParentType = {
    parentType: ComponentType,
};

export type ComponentRuntimeDataWithParentType = ParentType & ComponentRuntimeData

export const getDefaultRuntimeComponentData = (componentMeta: ComponentMeta): ComponentRuntimeData => {
    return cloneDeep({
        type: componentMeta.id,
        options: CouponsPlus.components?.[componentMeta.type]?.[componentMeta.id]?.defaultOptions
    })
}

export const getDefaultRuntimeComponentDataWithParentType = (componentMeta: ComponentMeta): ComponentRuntimeDataWithParentType => {
    return {
        parentType: componentMeta.type,
        ...getDefaultRuntimeComponentData(componentMeta)
    }
}
