import React, {createRef, FC, ReactNode, useEffect, useRef, useState} from "react";
import classNames from "classnames";
import {debounce} from 'lodash'
import {lastChanged, NumberFieldType} from "./LastChanged";
import getSymbolFromCurrency from "currency-symbol-map";
import {__, CouponsPlus} from "../../globals";
import input from "../../fields/Input";
import {renderCurrencyValue} from "./helpers";

export type NumberInputProps = {
    id?: string,
    numberId: string,
    fieldType: NumberFieldType,
    value: number | string,
    onChange: (value: any) => void,
    type?: 'currency' | 'percentage' | 'free' | 'custom',
    customRenderer?: ReactNode,
    labels?: {
        inputRightOutside: string | ReactNode;
        inputLeftOutside: string | ReactNode;
        top?: string,
        bottom?: string,
        beforeSymbol?: string,
        afterSymbol?: string,
        inputLeft?: string | ReactNode,
        inputRight?: string | ReactNode,
        lineHeight?: {
            top?: string,
            bottom?: string,
        }
    },
    input?: {
        top?: FC
    },
    size?: 'normal' | 'small',
}

type ButtonAction = 'increase' | 'decrease';

function convert(value: string | number) {
    if (value === '' || value === null || typeof value === 'undefined') {
        return '';
    }
    if (typeof value === 'string') {
        // Strip leading zeros (e.g. "05" -> "5", "050" -> "50")
        const clean = value.replace(/^0+(?=\d)/, '');
        return clean.includes('.') ? parseFloat(clean) : parseInt(clean, 10);
    }
    return value;
}

export const NumberInput: FC<NumberInputProps> = ({
                                                      id,
                                                      numberId,
                                                      fieldType,
                                                      value,
                                                      onChange,
                                                      type,
                                                      labels,
                                                      input,
                                                      size = 'normal',
                                                      customRenderer
                                                  }) => {
    const [pressed, setPressed] = useState<ButtonAction | null>(null);
    const [focused, setFocused] = useState<boolean>(false);
    const inputRef = useRef<HTMLInputElement | null>(null)

    const increaseOrDecrease = (action: ButtonAction) => () => {
        const current = typeof value === 'number' ? value : (parseFloat(value) || 0);
        onChange(action === 'increase' ? current + 1 : current - 1);
    };

    if (pressed !== null) {
        debounce(increaseOrDecrease(pressed), 80)()
    }

    useEffect(() => {
        if (lastChanged.fieldType === 'text') {
            return
        }
        if (lastChanged.numberId === numberId && lastChanged.fieldType === fieldType) {
            inputRef.current?.focus()
        }
    }, [value, pressed])

    const fontSizes = {
        normal: 'text-5x',
        small: 'text-3x',
    }

    const isCustomRender = type === 'custom' || type === 'free';

    return <>
        {labels?.beforeSymbol}
        {input?.top && <input.top/>}
        <div
            className={classNames('flex flex-col items-center bg-white/[.40] rounded-1 text-5x text-gray-750 font-semibold', {
                [`py-2 px-4 ${fontSizes[size]}`]: size === 'normal',
                [`py-0 px-1 ${fontSizes[size]}`]: size === 'small',
            })}>
            {labels?.top && <p className={`text-gray-500 ${labels?.lineHeight?.top}`}>{labels.top}</p>}
            <div className="flex items-center space-x-3">
                {labels?.inputLeftOutside}
                {!isCustomRender && <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"
                                         className={classNames('p-[2px] bg-gray-200 bg-opacity-40 rounded-full active:scale-[.80] transition-all duration-75 hover:cursor-pointer', {
                                             'min-w-4 min-h-4 max-w-4 max-h-4': size === 'normal',
                                             'min-w-[14px] min-h-[14px] max-w-[14px] max-h-[14px]': size === 'small',
                                         })}
                    onMouseDownCapture={() => {
                                             increaseOrDecrease('decrease')()
                                         }}
                                         onMouseUpCapture={() => setPressed(null)}>
                    <path fillRule="evenodd"
                          d="M4.25 12a.75.75 0 0 1 .75-.75h14a.75.75 0 0 1 0 1.5H5a.75.75 0 0 1-.75-.75Z"
                          clipRule="evenodd"/>
                </svg>}
                <div className="flex items-center space-x-0">
                    {labels?.inputLeft}
                    {(type === 'currency' ? renderCurrencyValue : v => v)(<>
                        {type === 'free' && <span className={'--text-greenb-90'}>{__('FREE')}</span>}
                        {type === 'custom' && customRenderer}
                        {!isCustomRender && <input key={numberId} ref={inputRef}
                                                   type="number"
                            step="any"
                                                   className={classNames("px-0 h-8 !min-h-[auto] border-none text-gray-750 font-bold bg-transparent focus:border-transparent focus:shadow-none no-spin-button", {
                                                       [`${fontSizes[size]}`]: size === 'normal',
                                                       [`${fontSizes[size]}`]: size === 'small',
                                                   })}
                            value={value ?? ''}
                            onChange={({ target: { value: rawValue } }) => {
                                onChange(convert(rawValue))
                                                   }}
                                                   onClick={() => {
                                                       inputRef.current?.select()
                                                   }}
                            onFocus={() => {
                                                       setFocused(true)
                                                   }}
                            onBlur={() => {
                                                       setFocused(false)
                                                   }}
                                                   style={{
                                                       width: 16 * (value === 0 || value === '0' || value === '' ? 1 : (`${value}`.trim().length || 1))
                                                   }}
                        />}
                    </>)}
                    {type === 'percentage' && <span>%</span>}
                    {labels?.inputRight}
                </div>
                {!isCustomRender &&
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"
                         className={classNames('p-[2px] bg-gray-200 bg-opacity-40 rounded-full active:scale-[.80] transition-all duration-75 hover:cursor-pointer', {
                             'min-w-4 min-h-4 max-w-4 max-h-4': size === 'normal',
                             'min-w-[14px] min-h-[14px] max-w-[14px] max-h-[14px]': size === 'small',
                         })}
                        onMouseDownCapture={() => {
                             increaseOrDecrease('increase')()
                         }}
                         onMouseUpCapture={() => setPressed(null)}>
                        <path fillRule="evenodd"
                              d="M12 3.75a.75.75 0 0 1 .75.75v6.75h6.75a.75.75 0 0 1 0 1.5h-6.75v6.75a.75.75 0 0 1-1.5 0v-6.75H4.5a.75.75 0 0 1 0-1.5h6.75V4.5a.75.75 0 0 1 .75-.75Z"
                              clipRule="evenodd"/>
                    </svg>}
                {labels?.inputRightOutside}
            </div>
            {labels?.bottom && <p className="text-gray-500">{labels.bottom}</p>}
        </div>
        {labels?.afterSymbol}
    </>;
}
