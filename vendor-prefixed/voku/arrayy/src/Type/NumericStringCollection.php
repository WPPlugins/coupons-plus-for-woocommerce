<?php

declare (strict_types=1);
namespace CouponsPlusDependencies\Arrayy\Type;

use CouponsPlusDependencies\Arrayy\Arrayy;
use CouponsPlusDependencies\Arrayy\Collection\Collection;
use CouponsPlusDependencies\Arrayy\TypeCheck\TypeCheckArray;
use CouponsPlusDependencies\Arrayy\TypeCheck\TypeCheckCallback;
use CouponsPlusDependencies\Arrayy\TypeCheck\TypeCheckInterface;
/**
 * @extends Collection<array-key,numeric-string>
 */
final class NumericStringCollection extends Collection implements TypeInterface
{
    /**
     * @return TypeCheckArray<array-key, TypeCheckInterface>
     */
    public function getType()
    {
        /** @phpstan-var TypeCheckArray<array-key, TypeCheckInterface> $return */
        $return = TypeCheckArray::create([Arrayy::ARRAYY_HELPER_TYPES_FOR_ALL_PROPERTIES => new TypeCheckCallback(static function ($value) {
            return \is_string($value) && \is_numeric($value);
        })]);
        return $return;
    }
}
