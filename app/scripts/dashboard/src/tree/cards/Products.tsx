import React, {useState} from 'react';
import {__, CouponsPlus} from '../../globals';
import {CardRenderer, CardRendererContext} from "../CardRenderers";
import {ComponentMeta} from "../ComponentsMeta";
import {QuantityMeta} from "./Quantity";
import {ComponentAction, ComponentRuntimeData} from "../components";
import {findTestable, TestableData, useNodesStore} from "../store";
import {useTestableData} from "../hooks";
import {IncompatibleWithAnyProducts} from "../IncompatibleWithAnyProducts";
import {inclusionValueValidatorFieldsMap, InclusionValueValidatorOptions} from "./InclusionValueValidator";
import {ToolTip} from "../../ToolTip";
import {MultiSelectSearchProps, SelectOption} from "../fields/MultiSelectSearch";
import {usingTestableOptions} from "./CardHelpers";
import {CartItemSecondaryValueProps} from "../CardItemSecondaryValue";
import {CategoriesOptions} from "./Categories";
import {iconWithClassName} from "../IconWithClassName";
import {fieldsCache, fieldsCacheContainer} from "../FieldsCache";
import classNames from "classnames";
import {ColorOptionWithCustomTint, request} from "../Color";
import {colors} from "../Colors";
import {merge} from "lodash";

const type = CouponsPlus?.components?.filters?.Products?.type;
export type ProductsOptions = Pick<InclusionValueValidatorOptions, 'inclusionType'> & {
    mode: 'short', // this dashboard currently only supports short (there's also 'classic' but it's not supported by this component)
    ids: string[]
}

export type ProductMetaData = {
    id: number,
    parent_id?: number, // for variations this is the base product id
    name: string,
    parent_name?: string, // for variations this is the base product name
    price: number
    regular_price: number,
    sale_price: number,
    type: 'simple' | 'grouped' | 'external' | 'variable' | 'variation',
    isVariable: boolean,
    isVariation: boolean,
    typeLabel: string,
    sku: string,
    image_url?: string,
    attributes?: { name: string, value: string }[],
}

export type CustomProductOptionValue = {
    type: 'product',
    option: ProductMetaData
}

const onlyHasQuantityFilter = (filters: ComponentRuntimeData[]) => {
    return filters.length === 1 && filters[0].type === QuantityMeta.id;
}
export const CustomProductsFieldLabel = ({
                                             label,
                                             id,
                                             value,
                                             size = 'normal',
                                             color,
                                             showType = true
                                         }: SelectOption<CustomProductOptionValue> & {
    size?: 'normal' | 'small',
    showType?: boolean | 'variation'
} & Partial<ColorOptionWithCustomTint>) => {
    const {option: {name, type, parent_name, image_url, attributes, typeLabel}} = value;

    const nameToUse = type === 'variation' ? parent_name || name : name;
    label = label || nameToUse || id;
    //alright here lets first check if this type is a variable product, add an extra label containing "any variations"
    let topExtraLabel = '';
    const isVariation = type === 'variation';

    if (showType) {
        if (type === 'variable') {
            topExtraLabel = showType !== 'variation' && __('Any Variations')
        } else {
            if (isVariation) {
            } else if (showType !== 'variation') {
                topExtraLabel = typeLabel
            }
        }
    }

    return <div className="space-y-1">
        <div className="flex items-center space-x-2">
            {image_url && <img src={image_url} alt={label} className={classNames('rounded-5 border-none', {
                'w-6 h-6': size === 'normal',
                'w-5 h-5': size === 'small',
            })}/>}
            <span>{label}</span>
            {topExtraLabel && <span className="text-smaller-1 text-gray-250 font-medium">{topExtraLabel}</span>}
            {attributes?.length && <div className="flex items-center space-x-1">
                {attributes.map((({name, value}) => (value && <div className="flex flex-col">
                    {false && <span className="text-smaller-3 text-gray-350">{name}:</span>}<span
                    className={classNames('inline-flex px-1 h-5  rounded-5 items-center', {
                        'text-smaller-1': size === 'normal',
                        'text-smaller-2': size === 'small',
                        'text-gray-450 bg-gray-150': !color,
                        [color ? `${request(color).background(20)} ${request(color)?.get('text.light.primary')}` : 'no-custom-color']: !!color,
                    })}>{value}
                        </span>
                </div>)))}
            </div>}
        </div>
    </div>
};
export const ProductsFieldProps = (extraProps: Record<any, any> | undefined) => {
    const ogProps = {
        SelectStateProps: {
            defaultItemOptions: {
                Label: CustomProductsFieldLabel
            }
        },
        SelectSearchProps: {
            MultiSelectSearchItemProps: {
                options: {
                    Label: CustomProductsFieldLabel
                }
            },
            customOptionValueResolver: (option) => ({
                type: 'product',
                option
            }),
        }
    };
    if (extraProps === undefined) {
        // let's avoid an extra unnecessary merge (may prevent re-renders)
        return ogProps
    }
    return merge(ogProps, extraProps);
}
export const ProductsMeta: ComponentMeta = IncompatibleWithAnyProducts({
    id: type,
    type: 'filters',
    category: 'common',
    prename: (filters) => onlyHasQuantityFilter(filters) ? 'No Specific' : 'No Excluded',
    action: (filters) => onlyHasQuantityFilter(filters) ? ComponentAction.Select : ComponentAction.Exclude,
    icon: iconWithClassName(({className, context}) => {
        if (context === 'card') {
            // solid
            return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                <path
                    d="M3.375 3C2.339 3 1.5 3.84 1.5 4.875v.75c0 1.036.84 1.875 1.875 1.875h17.25c1.035 0 1.875-.84 1.875-1.875v-.75C22.5 3.839 21.66 3 20.625 3H3.375Z"/>
                <path fillRule="evenodd"
                      d="m3.087 9 .54 9.176A3 3 0 0 0 6.62 21h10.757a3 3 0 0 0 2.995-2.824L20.913 9H3.087Zm6.163 3.75A.75.75 0 0 1 10 12h4a.75.75 0 0 1 0 1.5h-4a.75.75 0 0 1-.75-.75Z"
                      clipRule="evenodd"/>
            </svg>
        }
        // outline
        return <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5}
                    stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round"
                  d="m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z"/>
        </svg>
    }),
    fieldsMap: inclusionValueValidatorFieldsMap(
        'filters',
        type,
        options => ProductsFieldProps(),
        'ids'
    ),
})

type ProductsTestableData = { inclusionType: 'allowed' | 'forbidden' }
export const ProductsRenderer: CardRenderer = {
    type: type,
    prefix: "[Specific] *",
    example: __('Organic Cotton Crew Neck T-Shirt (any size, or only large, etc.)'),
    icon: ProductsMeta.icon!,
    AboveComputedValue: usingTestableOptions<CategoriesOptions>(({inclusionType, expectedValues}, {id, context}) => {
        // @ts-ignore
        return {
            classNames: '---pl-[10px] --min-w-20',
            label: inclusionType === 'forbidden' ? __('Excluding') : undefined,
        } as CartItemSecondaryValueProps

    }),
    ComputedValue: usingTestableOptions<ProductsOptions>(({inclusionType, ids}, {color}) => {
        color = color || colors.purple
        return <div className="space-y-1">
            {ids.map((id) => {
                const selectedProductOption: SelectOption<CustomProductOptionValue> | undefined = fieldsCacheContainer.get('products').get(id) as SelectOption<CustomProductOptionValue> | undefined

                if (!selectedProductOption) {
                    return '?'
                }

                // will change ts in the future
                let color = colors.purple

                return <CustomProductsFieldLabel size={'small'} {...selectedProductOption} color={color}
                                                 showType={'variation'}/>
            })}
            {ids.length === 0 &&
                <span
                    className={`text-base ${request(color)?.text?.(60) ?? colors.purple.text(60)}`}>{__('Select Products')}</span>}
        </div>
    }),
}