import {ComponentMeta} from "../ComponentsMeta";
import {iconWithClassName} from "../IconWithClassName";
import {CardRenderer} from "../CardRenderers";
import {__, CouponsPlus} from "../../globals";
import {usingOfferOptions, withPrefix} from "./CardHelpers";
import {FieldType} from "../fields";
import {TabsProps} from "../fields/tabs";
import {CustomProductOptionValue, CustomProductsFieldLabel} from "./Products";
import {merge} from "lodash";
import {SelectOption} from "../fields/MultiSelectSearch";
import {fieldsCacheContainer} from "../FieldsCache";
import {AdvancedGetYItemsMapField} from "./AdvancedGetYItemsMapField";
import {ProductDiscountOptions} from "./BuyXGetX";
import {DiscountValue} from "./DiscountValue";
import {CardItemSecondaryValue} from "../CardItemSecondaryValue";
import {DiscountOptions} from "./Discount";
import {Testables} from "../testables";
import {useNodesStore} from "../store";
import {colors} from "../Colors";
import {BuyXGetYProductsFields} from "./BuyXGetYProductsFields";
import {ComponentCategory} from "../components";
import {WhenNotInCartCustomFields} from "./WhenNotInCartCustomFields";
import {NonImplementedMessage} from "../actions/NonImplementedMessage";
import {TestableComposite} from "../TestableComposite";
import React from "react";
import {hover} from "../Color";
import {BaseOfferOptions} from "./OfferTypes";
import {RepeatingLabel} from "./Recusrive";

export type ProductData = (ProductDiscountOptions & {
    id: string,
    isVariable: boolean,
})[];
export type AdvancedData = {
    source: string[], // ids of contexts at runtime, should be fully nested data while saving and while importing...
    discountOptions: ProductDiscountOptions
};

export type NotInCartNotification = {
    message: string,
    button: {
        text: string,
        url: {
            type: string, // smart, page, etc.
            value: string,
        }
    }
};
export type BuyXGetYOptions<Data extends ProductData | AdvancedData = ProductData> = BaseOfferOptions & {
    mode: 'products' | 'advanced',
    data: ProductData | AdvancedData,
    whenNotInCart: {
        notification: NotInCartNotification
    }
}

export const type = 'BuyXGetY'
export const BuyXGetYMeta: ComponentMeta = {
    id: type,
    type: 'offers',
    fieldsTitlePrefix: false,
    category: ComponentCategory.BOGO,
    listTitle: withPrefix(__('BOGO:')),
    titlePrefix: <span className={'text-gray-450'}>{__('BOGO:')}</span>,
    icon: iconWithClassName(({className, context}) => {
        if (context === 'card') {
            // solid
            return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="size-6">
                <path
                    d="M9.375 3a1.875 1.875 0 0 0 0 3.75h1.875v4.5H3.375A1.875 1.875 0 0 1 1.5 9.375v-.75c0-1.036.84-1.875 1.875-1.875h3.193A3.375 3.375 0 0 1 12 2.753a3.375 3.375 0 0 1 5.432 3.997h3.943c1.035 0 1.875.84 1.875 1.875v.75c0 1.036-.84 1.875-1.875 1.875H12.75v-4.5h1.875a1.875 1.875 0 1 0-1.875-1.875V6.75h-1.5V4.875C11.25 3.839 10.41 3 9.375 3ZM11.25 12.75H3v6.75a2.25 2.25 0 0 0 2.25 2.25h6v-9ZM12.75 12.75v9h6.75a2.25 2.25 0 0 0 2.25-2.25v-6.75h-9Z"/>
            </svg>
        }
        // outline
        return <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5}
                    stroke="currentColor" className="size-6">
            <path strokeLinecap="round" strokeLinejoin="round"
                  d="M21 11.25v8.25a1.5 1.5 0 0 1-1.5 1.5H5.25a1.5 1.5 0 0 1-1.5-1.5v-8.25M12 4.875A2.625 2.625 0 1 0 9.375 7.5H12m0-2.625V7.5m0-2.625A2.625 2.625 0 1 1 14.625 7.5H12m0 0V21m-8.625-9.75h18c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125h-18c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z"/>
        </svg>

    }),
    fieldHooks: {
        data: {
            add: (id: string, value: SelectOption<CustomProductOptionValue>): ProductData[number] => {
                return {
                    id,
                    isVariable: value.value.option.isVariable,
                    quantity: 1,
                    discount: {
                        type: 'free',
                        amount: 0
                    }
                }
            }
        }
    },
    canShowBottomNavigation: ({options}) => {
        const {mode, data} = options as BuyXGetYOptions
        // can only show when we have actually selected products.
        return mode === 'products'? (data as ProductData)?.length : (data as AdvancedData)?.source?.length
    },
    fieldsMap: ({options}) => {
        let hasSelectedProducts = true && options.mode === 'products' ? (options.data as ProductData)?.length : (options.data as AdvancedData)?.source?.length;
        return [
            [
                {
                    id: 'mode',
                    renderType: FieldType.Tab,
                    fieldProps: {dimUnselected: true} as Partial<TabsProps>,
                    fieldOptions: (options, onUpdate, {componentRuntimeData, field}) => ({
                        onUpdate: (value: BuyXGetYOptions['mode']) => {
                            // here we'll convert the options.data to the correct type:
                            // if saved as mode 'products', then options.data should be an array of ProductData
                            // if saved as mode 'advanced', then options.data should be an object of AdvancedData (we usually have an array here so we should convert it to an object)
                            let valueToUpdate: ProductData | AdvancedData | undefined;

                            if (value === 'advanced' && Array.isArray(options.data)) {
                                // convert valuetoUpdate to AdvancedData
                                valueToUpdate = {
                                    source: valueToUpdate ?? [] as string[],
                                    // @ts-ignore
                                    discountOptions: valueToUpdate?.discountOptions ?? {
                                        quantity: 1,
                                        discount: {
                                            amount: 0,
                                            type: 'free'
                                        }
                                    } as DiscountOptions, // here we should get the defaults from the meta data, dont forget to clone it to avoid mutating the original object
                                } as AdvancedData
                            } else if (value === 'products' && !Array.isArray(options.data)) {
                                valueToUpdate = []
                            }

                            // i need to check the 'field' because we want to edit the field.data not field.mode
                            if (valueToUpdate) {
                                onUpdate(
                                    componentRuntimeData,
                                    {
                                        ...field,
                                        id: 'data', // we want to update the data field, not the mode field
                                    }, // this represents the whole options.data prop
                                    valueToUpdate,
                                    {action: 'update'},
                                )
                            }
                        }
                    })
                },
            ],
            options.mode === 'products' && [
                {
                    id: 'data',
                    renderType: FieldType.Custom,
                    fieldProps: (options: BuyXGetYOptions, onUpdate, {componentRuntimeData, field}) => {
                        return {
                            component: <BuyXGetYProductsFields options={options} onUpdate={(data) => {
                                onUpdate(
                                    componentRuntimeData,
                                    field,
                                    data,
                                    // @ts-ignore
                                    {action: 'update'} // cannot import the enum because of a circular dependency
                                )
                            }}/>
                        }
                    }
                }
            ],
            options.mode === 'advanced' && (CouponsPlus.implementations.offers.GetY.advanced? [
                {
                    id: 'data',
                    renderType: FieldType.Custom,
                    fieldProps: (options, onUpdate, {componentRuntimeData, field}) => ({
                            component: <AdvancedGetYItemsMapField id={componentRuntimeData.id}
                                                                  source={options.data?.source || []}
                                                                  onGroupAdd={id => {
                                                                      onUpdate(
                                                                          componentRuntimeData,
                                                                          field, // this field is already for options.data
                                                                          id,
                                                                          {action: 'add'},
                                                                          'source' // so we only need .source here
                                                                      )
                                                                  }}
                                                                  discountOptions={merge(
                                                                      {
                                                                          quantity: 1,
                                                                          discount: {
                                                                              amount: 0,
                                                                              type: 'free'
                                                                          }
                                                                      },
                                                                      options.data?.discountOptions ?? {},
                                                                  )}
                                                                  onQuantityChange={newValue => {
                                                                      typeof newValue === 'number' && onUpdate(
                                                                          componentRuntimeData,
                                                                          field, // this represents the whole options.data prop
                                                                          newValue,
                                                                          {action: 'update'},
                                                                          `discountOptions.quantity`
                                                                      )
                                                                  }}
                                                                  onDiscountTypeChange={type => onUpdate(
                                                                      componentRuntimeData,
                                                                      field, // this represents the whole options.data prop
                                                                      type,
                                                                      {action: 'update'},
                                                                      `discountOptions.discount.type`
                                                                  )}
                                                                  onDiscountAmountChange={value => onUpdate(
                                                                      componentRuntimeData,
                                                                      field, // this represents the whole options.data prop
                                                                      value,
                                                                      {action: 'update'},
                                                                      `discountOptions.discount.amount`
                                                                  )}
                            />
                        }
                    )
                }
            ] : [
                {
                    id: 'data',
                    renderType: FieldType.Custom,
                    fieldProps: () => ({
                        component: <NonImplementedMessage />
                    })
                }
            ]),
            hasSelectedProducts && [
                {
                    id: 'whenNotInCart.notification',
                    title: __("Notification"),
                    description: __('Notification to show when the items can\'t be added to the cart automatically'),
                    renderType: FieldType.Custom,
                    fieldProps: (options: BuyXGetYOptions, onUpdate, {componentRuntimeData, field}) => {
                        return {
                            component: <WhenNotInCartCustomFields
                                            notification={(componentRuntimeData.options as BuyXGetYOptions).whenNotInCart.notification}
                                            onUpdate={(notification) => {
                                                onUpdate(
                                                    componentRuntimeData,
                                                    field,
                                                    notification,
                                                    // @ts-ignore
                                                    {action: 'update'} // cannot import the enum because of a circular dependency
                                                )
                                            }}
                            />
                        }
                    }
                }
            ],
        ]
    },
}

export const BuyXGetYRenderer: CardRenderer = {
    type: type,
    prefix: "*",
    example: __('Buy 1 hoodie, get 1 t-shirt free, Buy 1 hoodie, get 1 t-shirt or sweatshirt at 50% off'),
    icon: BuyXGetYMeta.icon!,
    AboveComputedValue: () => false,
    ComputedValue: usingOfferOptions<BuyXGetYOptions>((opts, {color}) => {
        const {mode, data} = opts
        if (mode === 'products') {
            return <div className={'flex space-x-1 text-3x  text-white'}>
                <div className={'text-opacity-90 text-white'}>{__('Get')}</div>
            </div>
        }

        const advancedData: AdvancedData = data as AdvancedData

        /**
         * This copies a lot from buy x get x, should be refactored to remove duplication
         */
        return <div className="space-y-1">
            <div>
                <div className={`${color.text(10)} flex items-center`}>
                    {false && <span className="max-w-[6px] overflow-hidden text-4x font-black translate-y-1/4">-</span>}
                    <div className="--flex --items-center space-y-1">
                        <div className={'flex space-x-1 text-3x  text-white'}>
                            <div className={'text-opacity-60 text-white'}>{__('Get')}</div>
                            <div className={'font-semibold'}>{advancedData.discountOptions.quantity}</div>
                        </div>
                        {false && <span className={'opacity-60 px-1'}>-</span>}
                        {false && <CardItemSecondaryValue color={{
                            color,
                            tint: (color) => color.text(20)
                        }}>{__('Get')}</CardItemSecondaryValue>}
                        {<div className={'flex items-center space-x-1'}>
                            <DiscountValue productDiscountOptions={advancedData.discountOptions}/>
                            {/*
                        {interpolateElements(__(' {1} for {2} '), {
                            1: renderOfferMainValue(quantity),
                            2: renderDiscountValue(),
                        })}
*/}
                        </div>}
                    </div>
                </div>
            </div>
        </div>;

    }),
    OutsideComputedValue: usingOfferOptions<BuyXGetYOptions>(({mode, data, __BASE__: {isRecursive} }, {color},) => {
        const contextsWithChildrenIDs = useNodesStore(store => {
            if (mode !== 'advanced') {
                return []
            }

            const testables = new Testables(store)

            return ((data as AdvancedData)?.source || []).filter(contextID => {
                return testables.getNode(contextID)
            })
        })

        if (mode === 'products') {
            let productsList = ((data as ProductData) ?? [])?.map(({id, quantity, discount, missingItemsInCart}, index, itemsArray) => {
                const productDiscountOptions = {
                    quantity,
                    discount
                }

                return <div className={'flex flex-col gap-1'}>
                    <div className="w-[max-content] flex items-center space-x-2">
                        <span
                            className="leading-5 px-1 rounded-6 bg-gray-250 bg-opacity-30 text-gray-700 font-medium">{quantity}</span>
                        <span className="font-medium text-gray-500">{' x '}</span>
                        <CustomProductsFieldLabel id={id} label={''} size={'small'} value={{
                            type: 'product',
                            // @ts-ignore
                            option: fieldsCacheContainer.get('products').get<SelectOption<CustomProductOptionValue>>(id)?.value?.option ?? {}
                        }}/>
                        <span
                            className="flex leading-5 px-1 rounded-6 bg-blue-normal bg-opacity-10 text-blue-shade-100">
                        <DiscountValue productDiscountOptions={productDiscountOptions} size={'small'}/>
                    </span>
                        <span className="flex leading-5 px-1 rounded-6 bg-gray-250 bg-opacity-40 text-gray-350">
                        {missingItemsInCart.mode === 'auto-add' ? __('Auto') : __('Manual')}
                    </span>
                    </div>
                    {index + 1 !== itemsArray.length && <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="text-gray-650 ml-1 min-w-3 min-h-3 max-w-3 max-h-3">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                    </svg>}
                </div>
            });

            return <div className="space-y-2">
                <div className="px-[10px] py-2">
                    {productsList?.length ? <div className="space-y-1">{productsList}</div> :
                        <div className={`flex items-center gap-1 ${colors.gray.text(40)}`}>
                            <div
                                className="min-w-3 min-h-3 max-w-3 max-h-3 rounded-full bg-gray-300 flex items-center justify-center">
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor"
                                     className="min-w-2 min-h-2 max-w-2 max-h-2 text-white">
                                    <path fillRule="evenodd"
                                          d="M14 13.25a.75.75 0 0 0-.75-.75h-6.5V4.56l.97.97a.75.75 0 0 0 1.06-1.06L6.53 2.22a.75.75 0 0 0-1.06 0L3.22 4.47a.75.75 0 0 0 1.06 1.06l.97-.97v8.69c0 .414.336.75.75.75h7.25a.75.75 0 0 0 .75-.75Z"
                                          clipRule="evenodd"/>
                                </svg>
                            </div>
                            <span
                                className={`text-smaller-1`}>{__('Click card to select products')}</span>
                        </div>}
                </div>
                {isRecursive && <div className={"pl-2 text-gray-550"}><RepeatingLabel/></div> }
            </div>
        } else if (mode === 'advanced') {
            return <div className="space-y-1 py-1">
                <p className="px-2 text-gray-500 text-smaller-1 ---whitespace-nowrap w-[max-content] min-w-36 max-w-45">{__('On the cheapest item from any of these groups')}</p>
                <div className="relative space-y-1">
                    {contextsWithChildrenIDs.map((context) => {
                        return <>
                            <TestableComposite id={context} isRoot={false} removable={false}  buttonsAreEnabled={false} color={{
                                color: colors.gray,
                                tint: (color, type, context, path) => {

                                    if (context === 'icon-color') {
                                        return color.text(10)
                                    }

                                    if (path?.startsWith('background')) {
                                        if (context === 'card-background') {
                                            return `${color.background((10))} ${color.background(hover(20))}`
                                        } else {
                                            return color.background(50)
                                        }
                                    } else if (path?.startsWith('border.light.secondary')) {
                                        return colors.gray.border(20)
                                    }

                                    return color.text(70)
                                }
                            }}/>
                            <p className="last:hidden w-full px-3 text-gray-500 font-semibold">{__('OR')}</p></>
                    })}
                </div>
            </div>
        }
    }),

}