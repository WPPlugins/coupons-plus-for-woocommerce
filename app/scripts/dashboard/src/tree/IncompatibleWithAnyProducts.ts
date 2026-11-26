import { AnyProductsMeta } from "./cards/AnyProducts.card";
import { ComponentMeta } from "./ComponentsMeta";

export const IncompatibleWithAnyProducts = <T extends ComponentMeta>(componentMeta: T): T => {
    return {
        ...componentMeta,
        incompatibleWith: [
            ...componentMeta.incompatibleWith || [],
            AnyProductsMeta.id
        ]
    }
}
