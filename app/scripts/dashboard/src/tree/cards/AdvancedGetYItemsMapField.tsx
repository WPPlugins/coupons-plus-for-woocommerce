import React, {FC} from "react";
import {convertTestableData, TestableCompositeData, TestableCompositeDataWithChildren, useNodesStore} from "../store";
import {NoAdvancedGetYItemsSelected} from "./NoAdvancedGetYItemsSelected";
import {useOpenTestablesPopupWindow} from "../useOpenTestablesPopupWindow";
import {__, CouponsPlus} from "../../globals";
import {PopupWindowStateContext, TestablesPopupWindowsAtom, TreeContextData} from "../atoms";
import {useAtomValue} from "jotai";
import {wrapTestablesInContext} from "../NodeHelpers";
import store from "../../data/store";
import {getLazyTestables, useOpenPopupsCount} from "../hooks";
import {TestableFormat, Testables} from "../testables";
import {TestableComposite} from "../TestableComposite";
import {Button} from "./Button";
import {Number} from "../fields/Number";
import {MultiSelectSearch} from "../fields/MultiSelectSearch";
import {convertDictToArrayOfOptions} from "./FieldHelpers";
import field from "../../Field";
import {DiscountOptions} from "./BuyXGetY";
import {getPopupStackDimensionCalculators} from "../ulitilies";
import {merge} from "lodash";

export type AdvancedGetYItemsMapFieldProps = {
    id: string;
    source?: string[], // context ids...
    onGroupAdd: (groupId: string) => void,
    discountOptions: DiscountOptions,
    onQuantityChange: (quantity: number) => void,
    onDiscountTypeChange: (discountType: DiscountOptions['discount']['type']) => void,
    onDiscountAmountChange: (discountAmount: number) => void,
}

export const AdvancedGetYItemsMapField: FC<AdvancedGetYItemsMapFieldProps> = ({
                                                                                  id,
                                                                                  source = [],
                                                                                  onGroupAdd,
                                                                                  discountOptions,
                                                                                  onQuantityChange,
                                                                                  onDiscountTypeChange,
                                                                                  onDiscountAmountChange,
                                                                              },) => {
    const openTestablePopupWindow = useOpenTestablesPopupWindow()
    const popupsCount = useOpenPopupsCount()
    const stackDimensions = getPopupStackDimensionCalculators( popupsCount)

    /*
        const addTestable = useNodesStore(store => store.addTestable)
    */
    const addTestables = useNodesStore(store => store.addTestables)
    const [contextIDs] = useNodesStore(store => {
        const testables = new Testables(store)
        const validIDs: string[] = []
        const invalidIDs: string[] = []

        for (let sourceId of source) {
            if (testables.getNode(sourceId)) {
                validIDs.push(sourceId)
            } else {
                invalidIDs.push(sourceId)
            }
        }
        /**
         * For the "zombie" ids, let's just remove then when we export the source
         */
        return [validIDs, invalidIDs]
    })
    const openTestablesPopup = () => {
        // here we'll open an instance of the custom filtered items map modal with only filters supported
        const context = {
            id: 'custom-get-y-group',
            scope: 'custom-filtered-items-map',
            data: {
                supportedComponentTypes: ['filter'],
                supportsMultipleComponents: true,
                unsupportedComponents: [
                    CouponsPlus?.components?.filters?.NumberOfItems.type,
                    CouponsPlus?.components?.filters?.MinimumCombinedCostOfItems.type,
                ],
                /*
                                supportedComponents: [],
                */
                componentType: 'filter',
                targetType: 'ghost',
                mode: 'create',
                mainWindow: {
                    title: __('Select products to discount'),
                    description: __('These are the products that will be eligible for discount after the customer has added them to the cart. You can add several groups that will be eligible. For example, in one group you can select categories and in another group you can select specific products and any of these will be eligible for the discount.'),
                }

            }
        } as PopupWindowStateContext<TreeContextData>

        openTestablePopupWindow({
            // @ts-ignore
            context: merge(
                {
                    data: getPopupStackDimensionCalculators( popupsCount + 1)
                },
                context
            ),
            onClose: (data) => {
                /**
                 * This might be the source of a leak because if the user cancels this popup, these filters would have been added to memory
                 * we have no reliable way to remove them on cancel because what if the user has added other filters prior to
                 * opening the offers popup and then decides to cancel? if we remove the id on cancel, we might remove the filters that were added before
                 *
                 */
                const selectedFilters = convertTestableData(data.components).map(filter => ({
                    ...filter,
                    testableType: data.componentType,
                }));

                let newContext = wrapTestablesInContext(selectedFilters);

                addTestables([[newContext], TestableFormat.Nested, false], (newTestables, testables) => {
                    if (newTestables.length) {
                        onGroupAdd(newTestables[0])
                    }
                })
            }
        })
    }
    if (!contextIDs.length) {
        return <NoAdvancedGetYItemsSelected onTestablesOpen={openTestablesPopup}/>
    }

    return <div className="flex flex-col items-center space-y-3">
        <div
            className="relative flex flex-row justify-center space-y-3 p-5 border-px border-gray-200 rounded-1 w-full max-w-full whitespace-nowrap flex-nowrap overflow-x-auto">
            <div className="relative space-y-2">
                {contextIDs.map(contextID => {
                    return <div className="grid grid-cols-1 items-center justify-center gap-1">
                        <TestableComposite id={contextID} isRoot={false} buttonsAreEnabled={false}/>
                        <div className="text-smaller-2 text-gray-350 text-center">{__('OR')}</div>
                    </div>
                })}
                <Button preset="gray" size={'extra-small'} onClick={openTestablesPopup}>
                    {__('Add group')} +
                </Button>
            </div>
        </div>
        <div className="flex flex-row space-x-2">
            {/*quantity*/}
            <Number
                id={`${id}+quantity`}
                fieldMeta={{}}
                value={discountOptions.quantity}
                hasAmountStructure={false}
                labels={{
                    input: {
                        top: __('Qty'),
                        lineHeight: {
                            top: 'leading-8'
                        }
                    }
                }}
                onChange={
                    (thisfieldisemptyshouldbeignored, newValue) => onQuantityChange(newValue)
                }
                size={"small"}
                border={true}
            />
            {/*discount*/}
            <Number
                id={`${id}+discount`}
                fieldMeta={{}}
                /*
                                                            fieldMeta={CouponsPlus.components.offers.BuyXGetX.fields.discount}
                */
                input={{
                    top: () => <MultiSelectSearch
                        // @ts-ignore
                        options={
                            convertDictToArrayOfOptions(
                                CouponsPlus.components.offers.BuyXGetX.fields.discount.type.meta._allowed
                            )
                        }
                        isSearchable={false}
                        selectedValue={discountOptions.discount.type}
                        onSelectedValue={
                            ({id}) => onDiscountTypeChange(id as DiscountOptions['discount']['type'])
                        }
                        size={'small'}
                        width={'auto'}
                        style={'transparent-gray'}
                    />
                }}
                value={discountOptions.discount.amount}
                hasAmountStructure={false}
                onChange={
                    (thisfieldisemptyshouldbeignored, newValue) => {
                        return typeof newValue === 'number' && onDiscountAmountChange(newValue);
                    }
                }
                /* @ts-ignore */
                type={({
                    free: 'free',
                    percentage: 'percentage',
                    amount: 'currency',
                    'fixed-price': 'currency',
                }[discountOptions.discount.type])}
                size={"small"}
                border={true}
            />
        </div>
    </div>
}
