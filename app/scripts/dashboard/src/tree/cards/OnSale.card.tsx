import { CardRenderer } from "../CardRenderers";
import { ComponentMeta } from "../ComponentsMeta";
import { IncompatibleWithAnyProducts } from "../IncompatibleWithAnyProducts";
import { __, CouponsPlus } from "../../globals";
import { usingTestable } from "./CardHelpers";
import { iconWithClassName } from "../IconWithClassName";
import { FieldType } from "../fields";
import { ComponentCategory } from "../components";
import { TabsProps } from "../fields/tabs";
import { productInIncludeModeOnlyWithVariableProducts } from "./InclusionValueValidator";

export type OnSaleOptions = {
    type: 'include' | 'exclude',
}
export const type = CouponsPlus?.components?.filters?.OnSale.type;
export const OnSaleMeta: ComponentMeta = IncompatibleWithAnyProducts({
    id: type,
    type: 'filters',
    fieldsTitlePrefix: false,
    category: ComponentCategory.Filter_Price,
    priority: 10,
    supportsCustomTitleForSuggestedScopes: (suggestedScope) => ['bogo'].includes(suggestedScope),
    icon: iconWithClassName(({className, context}) => {
        if (context === 'card') {
            // solid
            return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                <path fillRule="evenodd"
                      d="M11.99 2.243a4.49 4.49 0 0 0-3.398 1.55 4.49 4.49 0 0 0-3.497 1.306 4.491 4.491 0 0 0-1.307 3.498 4.491 4.491 0 0 0-1.548 3.397c0 1.357.6 2.573 1.548 3.397a4.491 4.491 0 0 0 1.307 3.498 4.49 4.49 0 0 0 3.498 1.307 4.49 4.49 0 0 0 3.397 1.549 4.49 4.49 0 0 0 3.397-1.549 4.49 4.49 0 0 0 3.497-1.307 4.491 4.491 0 0 0 1.306-3.497 4.491 4.491 0 0 0 1.55-3.398c0-1.357-.601-2.573-1.549-3.397a4.491 4.491 0 0 0-1.307-3.498 4.49 4.49 0 0 0-3.498-1.307 4.49 4.49 0 0 0-3.396-1.549Zm3.53 7.28a.75.75 0 0 0-1.06-1.06l-6 6a.75.75 0 1 0 1.06 1.06l6-6Zm-5.78-.905a1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25Zm4.5 4.5a1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25Z"
                      clipRule="evenodd"/>
            </svg>

        }
        // outline
        return <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5}
                    stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round"
                  d="m8.99 14.993 6-6m6 3.001c0 1.268-.63 2.39-1.593 3.069a3.746 3.746 0 0 1-1.043 3.296 3.745 3.745 0 0 1-3.296 1.043 3.745 3.745 0 0 1-3.068 1.593c-1.268 0-2.39-.63-3.068-1.593a3.745 3.745 0 0 1-3.296-1.043 3.746 3.746 0 0 1-1.043-3.297 3.746 3.746 0 0 1-1.593-3.068c0-1.268.63-2.39 1.593-3.068a3.746 3.746 0 0 1 1.043-3.297 3.745 3.745 0 0 1 3.296-1.042 3.745 3.745 0 0 1 3.068-1.594c1.268 0 2.39.63 3.068 1.593a3.745 3.745 0 0 1 3.296 1.043 3.746 3.746 0 0 1 1.043 3.297 3.746 3.746 0 0 1 1.593 3.068ZM9.74 9.743h.008v.007H9.74v-.007Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm4.125 4.5h.008v.008h-.008v-.008Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"/>
        </svg>
    }),
    canBeCombined: productInIncludeModeOnlyWithVariableProducts,
    fieldsMap: [
        [
            {id: 'type', renderType: FieldType.Tab, fieldProps: {direction: 'vertical'} as TabsProps},
        ]
    ]
})

export const OnSaleRenderer: CardRenderer<OnSaleOptions> = {
    type: OnSaleMeta.id,
    icon: OnSaleMeta.icon!,
    prefix: false,
    example: __('Regular price or Discounted only'),
    ComputedValue: usingTestable<OnSaleOptions>((testable, {context}) => {
        const {options: {type}} = testable.getData()!

        if (type === 'include') {
            return <div className="text-base">{__('On Sale Only')}</div>
        }

        return <div className="text-base">{__('Not On Sale')}</div>
    }),
    AboveComputedValue: () => false,
}
