import React, {FC, useState, useRef, useMemo, useEffect} from "react";
import Select, {components, Props} from "react-select";
import classNames from "classnames";
import {__, CouponsPlus} from "../../globals";
import {
    MultiSelectSearchItem,
    MultiSelectSearchItemContext,
    MultiSelectSearchItemOptions, MultiSelectSearchItemProps
} from "./MultiSelectSearchItem";
import AsyncSelect, {AsyncProps} from "react-select/async";
import {get, merge} from "lodash";
import {fieldsCache, fieldsCacheContainer} from "../FieldsCache";
import {Button} from "../cards/Button";

export type RemoteOptions = {
    type: 'remote',
    category: string, // the category of the data to fetch, e.g. 'products', 'categories', 'tags', 'users'
    where: string, //
    path: string,
    searchArgumentName?: string | 'search',
    labelProperty?: string, // the property to use as the name of the option, default is 'name'
    idProperty?: string, // the property to use as the id, default is 'id'
    excludeIdsArgumentName?: string,
    arguments?: Record<string, any>,
}

export type MultiSelectSearchProps<Option extends SelectOption> = {
    options: Option[] | RemoteOptions,
    onSelectedValue: (value: Option) => void,
    selectedValues?: Option[],
    selectedValue?: MultiSelectSearchProps<Option>['options'] extends RemoteOptions ? Option : Option['id'] /*only when options is an array, currently not supported for async options*/,
    placeholder?: () => string,
    isSearchable?: boolean,
    openMenuOnClick?: boolean, // only for isSearchable = true,
    size?: 'large' | 'small',
    width?: 'full' | 'auto',
    style?: 'normal' | 'transparent-gray' | 'gray',
    showMode?: 'always' | 'focus-only',
    MultiSelectSearchItemProps?: Partial<MultiSelectSearchItemProps>,
    requiredLengthToSearch?: number,
    customOptionValueResolver?: (option: Option) => unknown,
}

export type SelectOption<T extends any = string> = {
    id: string,
    value: T,
    label: string,
}

export const MultiSelectSearch = <Option extends SelectOption>({
                                                                   options,
                                                                   onSelectedValue,
                                                                   selectedValues,
                                                                   selectedValue,
                                                                   placeholder,
                                                                   isSearchable,
                                                                   size = 'large',
                                                                   width = 'full',
                                                                   style = 'normal',
                                                                   MultiSelectSearchItemProps,
                                                                   requiredLengthToSearch = 3,
                                                                   customOptionValueResolver,
                                                                   openMenuOnClick,
                                                                   showMode = 'always'
                                                               }: MultiSelectSearchProps<Option>) => {
    const [focused, setFocused] = useState(false);
    const [query, setQuery] = useState('');
    const selectRef = useRef<any>(null);
    if (Array.isArray(options) && ['string', 'number'].includes(typeof selectedValue)) {
        selectedValue = options.find(({id}) => id === selectedValue) as unknown as SelectOption['id']
    }

    const localOptions: Option[] = useMemo(() => {
        return Array.isArray(options) ? options : []
    }, [options])

    const isMulti = Array.isArray(selectedValues)
    const searchable = typeof isSearchable === 'undefined' ? (isMulti ? true : false) : isSearchable
    const excludeSelected = ({id}) => Array.isArray(selectedValues) ? !(selectedValues.find(option => option.id.toString() === id.toString())) : (selectedValue as SelectOption | undefined)?.id !== id

    const optionsWithoutSelected = useMemo(
        () => localOptions.filter(excludeSelected),
        [options, selectedValues]
    )

    const type: 'local' | 'remote' = Array.isArray(options) ? 'local' : 'remote'
    const isRemote = type === 'remote';

    openMenuOnClick = typeof openMenuOnClick === 'undefined' ? !isRemote : openMenuOnClick;

    const SelectOrAsyncSelect = type === 'remote' ? AsyncSelect : Select

    let optionsToPass: Props<Option, false> | AsyncProps<Option, true, any>;

    if (isRemote) {
        optionsToPass = {
            loadOptions: (inputValue: string, resolve: (options: Option[]) => void) => {
                // Minimum characters to trigger search
                if (inputValue.length < requiredLengthToSearch) {
                    resolve([]);
                    return;
                }

                const remoteOptions = options as RemoteOptions;
                const category = remoteOptions.category
                const where = remoteOptions.where
                const labelProperty = remoteOptions.labelProperty || 'name'
                const idProperty = remoteOptions.idProperty || 'id'
                const isAdminAjax = where === 'admin-ajax.php'
                const needsNonce = isAdminAjax || remoteOptions.needsNonce

                const base = isAdminAjax ? where : get(CouponsPlus.urls, where || '')
                const endpoint = options.path || ''
                const uri = base + endpoint //`https://dummyjson.com/products/search?q=${encodeURIComponent(inputValue)}`; // Replace with your
                const parameters = {
                    [remoteOptions.searchArgumentName || 'search']: inputValue,
                    ...(remoteOptions.arguments || {})
                };

                if (isAdminAjax) {
                    parameters.action = 'woocommerce_json_search_products_and_variations'
                    parameters.couponsPlusMode = 'tree'
                }

                if (needsNonce) {
                    parameters.security = CouponsPlus.security.nonces.search
                    parameters.couponsPlusDashboardNonce = CouponsPlus.security.nonces.dashboard
                }

                if (typeof remoteOptions.excludeIdsArgumentName !== 'undefined') {
                    parameters[remoteOptions.excludeIdsArgumentName!] = selectedValues.map(option => option.id)
                }

                // Build query string from parameters
                const queryParams = new URLSearchParams();
                Object.entries(parameters).forEach(([key, value]) => {
                    queryParams.append(key, value);
                });

                // Check if URI already has query parameters
                const finalUrl = uri.includes('?')
                    ? `${uri}&${queryParams.toString()}`
                    : `${uri}?${queryParams.toString()}`;

                fetch(finalUrl, {
                    method: 'GET',
                    headers: {
                        'X-WP-Nonce': CouponsPlus.security.nonces.rest
                    },
                })
                    .then(response => {
                        if (!response.ok) {
                            throw new Error('Network response was not ok');
                        }
                        return response.json();
                    })
                    .then(data => {
                        const mappedOptions: Option[] = data.filter(excludeSelected).map((item: any) => {

                            const customOption = customOptionValueResolver?.(item);

                            const option = ({
                                id: item[idProperty].toString(),
                                // pass a custom options value resolver
                                value: typeof customOption !== 'undefined' ? customOption : (item.ancestors?.length ? {
                                    type: 'hierarchy',
                                    value: [
                                        ...item.ancestors,
                                        item[labelProperty]
                                    ],
                                } : item[labelProperty]),
                                label: item[labelProperty]
                            }) as SelectOption

                            fieldsCacheContainer.get(category).set(option);

                            return option;
                        });

                        resolve(mappedOptions);
                    }).catch(error => {
                    console.error('Error fetching options:', error);
                    resolve([]);
                });
            }
        };
    } else {
        optionsToPass = {
            options: optionsWithoutSelected
        };
    }

    // for single selects only, when true this iwll show the full selected option even if its large, if false, this will show an ellipsis
    const selectedOptionNoHiddenOverflow = !isMulti;

    // this is useful for places where we have the structure to select multiple options but a particular feature only supports one option,
    // we still want to show the label of the "selected" option (which is the only one supported)
    const onlyASingleOption = Array.isArray(options) && options.length === 1;

    const isHidden = showMode === 'focus-only' && !focused;
    const menuIsOpen = searchable && !openMenuOnClick ? (query?.length || 0) !== 0 : undefined;

    return <><SelectOrAsyncSelect
        ref={selectRef}
        {...optionsToPass}
        blurInputOnSelect={false}
        isMulti={isMulti}
        autoFocus={isMulti}
        onFocus={() => setFocused(true)}
        onBlur={() => {
            setFocused(false)
        }}
        onChange={value => {
            onSelectedValue(Array.isArray(value) ? value[0] : value);
        }}
        isDisabled={onlyASingleOption}
        isSearchable={searchable}
        value={!isMulti ? selectedValue : null} // always null when multi, we are going to show the selected values elsewhere
        placeholder={placeholder?.() || (isMulti ? __('Type to search...') : undefined)}
        components={{
            IndicatorSeparator: () => null,
            DropdownIndicator: onlyASingleOption ? null : DropdownIndicator(isMulti),
            Option: (props) => <Option {...{...props, ...(MultiSelectSearchItemProps || {})}}
                                       itemOptions={{context: MultiSelectSearchItemContext.Menu} as MultiSelectSearchItemOptions}
                                       isMulti={isMulti}/>
        }}

        onInputChange={value => {
            setQuery(value);
        }}
        menuIsOpen={menuIsOpen}
        noOptionsMessage={({inputValue}) => inputValue.length < requiredLengthToSearch ? __('Type at least 3 characters to search') : __('Nothing found.')}
        menuPortalTarget={document.body}
        styles={{
            menu: (base) => ({
                ...base,
                animation: 'fadeInDown 0.15s ease-in-out',
            }),
            menuList: (base) => ({
                ...base,
            }),
            menuPortal: (base) => ({
                ...base,
                zIndex: 10000000000,
            }),
        }}
        classNames={{
            container: () => classNames({
                'inline-flex': width === 'auto',
                'hidden': isHidden,
            }),
            control: ({isFocused, menuIsOpen}) => classNames('rounded-[24px] text-base caret-gray-400 transition --bg-transparent', {
                'inline-flex': width === 'auto',
                '--bg-white bg-gray-100 bg-opacity-60 border-[1px]': style === 'normal',
                'border-none bg-transparent hover:bg-gray-200 hover:bg-opacity-60 hover:border-none': !menuIsOpen && style === 'transparent-gray',
                '!bg-gray-200 !bg-opacity-60 border-none': menuIsOpen && style === 'transparent-gray',
                'border-none bg-gray-200 bg-opacity-60': !menuIsOpen && style === 'transparent-gray',
                '!bg-gray-200 !bg-opacity-60 border-none --gray': style === 'gray',
                'px-3 h-14': size === 'large',
                'px-1 h-8 min-h-[auto]': size === 'small',
                'border-gray-150': !isFocused,
                'border-blue-50 --border-gray-300 --ring --ring-[3px] --ring-blue-normal ring-gray-200 ring-opacity-30 ring-offset-1': isFocused && style === 'normal',
                'border-none '/*border-none bg-opacity-60 ring ring-[2px] ring-gray-150 ring-offset-1'*/: isFocused && style === 'transparent-gray',
                'shadow-none': isFocused,
                'rounded-b-none': isMulti && menuIsOpen,
                '!flex-wrap-initial': selectedOptionNoHiddenOverflow,
            }),
            placeholder: () => 'text-gray-300 text-base',
            menu: () => classNames('shadow-none rounded-2 border-px border-gray-150 bg-white px-2 py-2 max-w-auto', {
                'rounded-t-0 -mt-px border-t-0': isMulti,
                'w-[max-content]': !isMulti,
            }),
            option: ({
                         isSelected,
                         isFocused
                     }) => classNames('px-4 rounded-3 hover:!bg-gray-100 text-base text-gray-650', {
                '!bg-gray-100': isFocused,
                '!bg-transparent': !isFocused,
                'bg-none': isSelected,
            }),
            singleValue: (props) => classNames('text-base text-semibold text-gray-700', {
                '!overflow-initial': selectedOptionNoHiddenOverflow,
            }),
            valueContainer: (props) => classNames({
                'pr-0': !isMulti && !onlyASingleOption
            })
        }}
    />
        {isHidden && <Button size={'extra-small'} onClick={() => {
            setFocused(true)
            setTimeout(() => {
                selectRef.current?.focus()
            }, 100)
        }}>{__('Select items')}</Button>}
    </>;
}

function DropdownIndicator(isMulti: boolean) {
    return (props: any) => {
        return (
            <components.DropdownIndicator {...props} className={`${props.className} ${!isMulti ? 'pl-0' : ''}`}>
                {isMulti ? <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5"
                                stroke="currentColor" className="h-5 w-5 text-gray-400">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15"/>
                </svg> : <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"
                              className="h-5 w-5 text-gray-400">
                    <path fillRule="evenodd"
                          d="M11.47 4.72a.75.75 0 0 1 1.06 0l3.75 3.75a.75.75 0 0 1-1.06 1.06L12 6.31 8.78 9.53a.75.75 0 0 1-1.06-1.06l3.75-3.75Zm-3.75 9.75a.75.75 0 0 1 1.06 0L12 17.69l3.22-3.22a.75.75 0 1 1 1.06 1.06l-3.75 3.75a.75.75 0 0 1-1.06 0l-3.75-3.75a.75.75 0 0 1 0-1.06Z"
                          clipRule="evenodd"/>
                </svg>}
            </components.DropdownIndicator>
        );
    }
        ;
}

function Option(props: any) {
    return (
        <components.Option {...props}>
            <MultiSelectSearchItem data={props.data}
                                   options={props.options ? merge(props.itemOptions, props.options) : props.itemOptions}
                                   isMulti={props.isMulti}
                                   showID={typeof props.showID !== 'undefined' ? props.showID : props.isMulti}/>
        </components.Option>
    );
}
