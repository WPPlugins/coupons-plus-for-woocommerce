import {CardRenderer} from "./CardRenderers";
import {ComponentAction, ComponentCategory, ComponentRuntimeData} from "./components";
import {CardType} from "./cards";
import {CouponsPlus, getRegisteredComponentsMeta} from "../globals";
import {FieldsMap} from "./fields";
import {FieldUpdateAction} from "../Fields";
import {SelectOption} from "./fields/MultiSelectSearch";
import {TierType} from "./tiers";
import {PopupWindowStateContext} from "./atoms";
import {ExportImportTarget} from "./export/Exporters";

// Dynamic import of all meta components from the cards directory using Vite
// @ts-ignore
const modules = import.meta.glob(['./cards/*.tsx', './cards/conditions/*.tsx', "./cards/stubs/*.tsx"], {eager: true});

// Initialize ComponentsMeta structure
export const ComponentsMeta: Record<ComponentType, ComponentMeta[]> = {
    filters: [],
    conditions: [],
    offers: []
};

// Process all modules and add meta components to appropriate arrays
const addComponentsMeta = (meta: ComponentMeta) => {
    if (meta.type && ComponentsMeta[meta.type]) {
        ComponentsMeta[meta.type].push(meta);
    }
}

Object.values(modules).forEach((module: any) => {
    // Find meta objects in the module (assuming they end with "Meta")
    Object.entries(module).forEach(([key, value]) => {
        if (key.endsWith('Meta') && typeof value === 'object' && value !== null) {
            addComponentsMeta(value as ComponentMeta);
        }
    });
});
/**
 * Add the external components
 */
for (const externalComponentType in getRegisteredComponentsMeta()) {
    const externalComponentsMeta = getRegisteredComponentsMeta()[externalComponentType as ComponentType] || [];

    externalComponentsMeta.forEach((componentMeta: ComponentMeta) => {
        addComponentsMeta(componentMeta);
    });
}

export type CategorizedComponents = Partial<Record<ComponentCategory, ComponentMeta[]>>;

export const getComponentsOrderedByCategory = (type: ComponentType, supported: string[], unsupported: string[], context?: 'tier-base', withImplementation: boolean = true): CategorizedComponents => {
    const components = ComponentsMeta[type]
    const orderedComponents: CategorizedComponents = {}

    const otherComponents: ComponentMeta[] = []
    components.forEach((componentMeta) => {
        const isImplemented = hasImplementation(componentMeta)

        // if we only want implemented components
        if (withImplementation) {
            if (!isImplemented) {
                // skip unimplemented components
                return;
            }
        } else {
            // if we only want unimplemented components
            if (hasImplementation(componentMeta)) {
                // skip implemented components
                return;
            }
        }

        let {id, category} = componentMeta;
        let isSupported = true;

        if (supported.length) {
            isSupported = supported.includes(id)
        } else if (unsupported.length) {
            isSupported = !unsupported.includes(id)
        }


        if (!isSupported) {
            // skip unsupported components
            return;
        }
        if (context?.startsWith('tier-base') && componentMeta.supportsTiers !== true) {
            return
        }

        if (!isImplemented) {
            category = ComponentCategory.Pro
        }

        if (!category || category === ComponentCategory.Other) {
            // let's ad them here so that 'other' is always at the end
            otherComponents.push(componentMeta)
        } else {
            if (!orderedComponents[category]) {
                orderedComponents[category] = [];
            }

            orderedComponents[category]!.push(componentMeta)
        }

    })

    if (otherComponents.length > 0) {
        orderedComponents[ComponentCategory.Other] = otherComponents;
    }

    return orderedComponents
}

export type ComponentType = 'filters' | 'conditions' | 'offers';

export const getComponentMetaData = (componentMeta: ComponentMeta | [ComponentType, string]): CardType => {
    if (Array.isArray(componentMeta)) {
        const [parentType, type] = componentMeta;
        componentMeta = ComponentsMeta[parentType].find(meta => meta.id === type)! as ComponentMeta
    }

    return CouponsPlus.components[componentMeta.type][componentMeta.id] ?? CouponsPlus.stubs[componentMeta.type][componentMeta.id];
}

export type ComponentMeta = {
    id: string,
    type: ComponentType,
    icon?: CardRenderer['icon'],
    fieldsTitlePrefix?: false | undefined, // false to disable the prefix, undefined to use the default prefix
    fieldHooks?: Record<
        // the id of the field
        string,
        Partial<{
            [FieldUpdateAction.Add]: <ReturnType>(id: string, value: SelectOption<any>) => any;
        }>
    >,
    fieldsMap?: FieldsMap | ((componentRuntimeData: ComponentRuntimeData, scope: PopupWindowStateContext<any>['scope']) => FieldsMap),
    fieldsNotes?: string[] | ((componentRuntimeData: ComponentRuntimeData, scope: PopupWindowStateContext<any>['scope']) => string[]), // for extra notes at the bottom that depend on runtime data
    canShowBottomNavigation?: (componentRuntimeData: ComponentRuntimeData) => boolean
    prename?: (componentData: ComponentRuntimeData[]) => string,
    action?: (componentData: ComponentRuntimeData[]) => ComponentAction,
    category?: string,
    supportsTiers?: boolean, // whether this component can be used inside a tier or not. Default is false
    tierType?: TierType,
    tierFields?: string[], // (REQUIRED IF supportsTiers) IMPORTANT: these are the fields that are ONLY supported by testable partials, in dot notation, eg: ['amount', 'product.categories', etc.] IT IS VERY IMPORTANT THAT THESE FIELDS ARE DEFINED OTHERWISE USING THE WHOLE FIELDS WHEN THE BASE TESTABLE CAN BE CONFIGURED SEPARATELY WILL LEAD TO BUGS.
    tierDefaultOptions?: {
        first: () => Record<string, any>,
        // probbaly here on new tier
    }
    configurable?: undefined | false | ((context: string | 'tier-base') => boolean), // if undefined, it means the component is configurable. Default is undefined (configurable)
    incompatibleWith?: string[], // these components cannot be used together with this one
    export?: (cardData: any, exportTarget: ExportImportTarget) => any, // used when exporting the rules to a specific format (eg: coupon conditions to woocommerce format)
}

export const getComponentMeta = (type: ComponentType, id: string): ComponentMeta | undefined => {
    return ComponentsMeta[type].find(meta => meta.id === id);
}

/**
 * 'type' here refers to the individual component type, eg: UserRole, Categories, etc
 */
export const getComponentMetaFromType = (type: string): typeof ComponentsMeta[ComponentType][number] | undefined => {
    for (const category in ComponentsMeta) {
        const metas = ComponentsMeta[category];

        const meta = metas?.find(m => m.id === type);

        if (meta) {
            return meta;
        }
    }

    return undefined;
}

export const hasImplementation = (componentMeta: ComponentMeta | undefined): boolean => {
    if (!componentMeta) {
        return false
    }
    return CouponsPlus.components[componentMeta.type][componentMeta.id] !== undefined
}